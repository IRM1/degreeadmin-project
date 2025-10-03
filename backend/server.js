require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { testConnection } = require("./utils/database");
const studentRoutes = require("./routes/student");
const courseRoutes = require("./routes/courses");
const programRoutes = require("./routes/programs");
const facultyRoutes = require("./routes/faculty");
const adminRoutes = require("./routes/admin");
const approvalsRoutes = require("./routes/approvals");
const notificationRoutes = require('./routes/notifications');

// Import models to ensure associations are set up
try {
  console.log("Loading models...");
  require("./models");
  console.log("Models loaded successfully");
} catch (error) {
  console.error("Error loading models:", error);
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Enhanced security middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  })
);

// Enhanced CORS configuration
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? [process.env.FRONTEND_URL, "http://localhost:3002"]
        : ["http://localhost:3000", "http://localhost:3002"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Body parsing middleware with limits
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// app.get("/api/admin-direct-test", (req, res) => {
//   res.json({
//     success: true,
//     message: "Direct admin test working - no middleware",
//     timestamp: new Date().toISOString(),
//   });
// });

// Auth routes
app.use("/api/auth", require("./routes/auth"));

// User routes
app.use("/api/users", require("./routes/users"));

// Test routes (can be removed in production)
app.use("/api/test", require("./routes/test"));

// Student routes
app.use("/api/student", studentRoutes);

// Faculty routes
app.use("/api/faculty", facultyRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Approvals routes
app.use("/api/approvals", approvalsRoutes);

// Course routes
app.use("/api/courses", courseRoutes);

// Program routes
app.use("/api/programs", programRoutes);

// Notification routes
app.use('/api/notifications', notificationRoutes);

// Health check route
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "API is healthy",
    timestamp: new Date().toISOString(),
    status: "OK",
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);

  const status = err.status || 500;
  const message =
    process.env.NODE_ENV === "production"
      ? "Internal Server Error"
      : err.message;

  res.status(status).json({
    error: true,
    message: message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
});

// 404 handler - FIXED
app.use((req, res) => {
  res.status(404).json({
    error: true,
    message: `Route ${req.originalUrl} not found`,
  });
});

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`Health check: http://localhost:${PORT}/health`);

  // Test database connection on startup
  console.log("Testing database connection...");
  const dbConnected = await testConnection();
  if (dbConnected) {
    console.log("Database: Connected and ready");
  } else {
    console.log("Database: Connection failed - check configuration");
  }
});

module.exports = app;
