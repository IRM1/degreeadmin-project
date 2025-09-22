const express = require("express");
const User = require("../models/User");
const { validateLogin } = require("../utils/validation");
const { generateToken } = require("../utils/jwt");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// Login endpoint
router.post("/login", async (req, res) => {
  try {
    // Validate input
    const { error, value } = validateLogin(req.body);
    if (error) {
      return res.status(400).json({
        error: true,
        message: "Validation failed",
        details: error.details.map((detail) => detail.message),
      });
    }

    const { username, password } = value;

    // Find user by username
    const user = await User.findByUsername(username);
    if (!user) {
      return res.status(401).json({
        error: true,
        message: "Invalid credentials",
      });
    }

    // Check password (plain text comparison as per requirements)
    if (user.password !== password) {
      return res.status(401).json({
        error: true,
        message: "Invalid credentials",
      });
    }

    // Generate JWT token
    const tokenPayload = {
      id: user.id,
      username: user.username,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    const token = generateToken(tokenPayload);

    // Return success response (password excluded by toJSON)
    res.json({
      success: true,
      message: "Login successful",
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      error: true,
      message: "Login failed",
    });
  }
});

// Logout endpoint
router.post("/logout", authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: "Logout successful",
  });
});

// Verify token endpoint
router.get("/verify", authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      username: req.user.username,
      role: req.user.role,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
    },
  });
});

// Get current user profile
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [
        {
          model: User,
          as: "advisor",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
    });

    if (!user) {
      return res.status(404).json({
        error: true,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch profile",
    });
  }
});

module.exports = router;
