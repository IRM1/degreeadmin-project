require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { testConnection } = require("./utils/database");
const studentRoutes = require("./routes/student");
const courseRoutes = require("./routes/courses");
const programRoutes = require("./routes/programs");

// Import models to ensure associations are set up
require("./models");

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
        ? process.env.FRONTEND_URL
        : "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parsing middleware with limits
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Auth routes
app.use("/api/auth", require("./routes/auth"));

// User routes
app.use("/api/users", require("./routes/users"));

// Test routes (can be removed in production)
app.use("/api/test", require("./routes/test"));

// Student routes
app.use("/api/student", studentRoutes);

// Course routes
app.use("/api/courses", courseRoutes);

// Program routes
app.use("/api/programs", programRoutes);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check route
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// Enhanced test route
app.get("/api/test", async (req, res) => {
  const dbStatus = await testConnection();
  res.json({
    message: "DegreeAdmin Backend API is running!",
    version: "1.0.0",
    database: dbStatus ? "Connected" : "Disconnected",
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
