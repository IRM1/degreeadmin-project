const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/api/auth", authRoutes);
// Student Route
app.use('/api/student', require('./routes/student'));
// Faculty Route
app.use('/api/faculty', require('./routes/faculty'));
// Admin Route
app.use('/api/admin', require('./routes/admin'));
// Co-op Routes
app.use('/api/coop', require('./routes/coopRoutes'));
// Course Route TODO: Get this working later, finish Student first, move onto other two next
// app.use('/api/courses', require('./routes/courses'));

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "DegreeAdmin API is running",
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

app.listen(PORT, () => {
  console.log(`DegreeAdmin API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
