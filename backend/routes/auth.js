const express = require("express");
const {
  validatePassword,
  validateUsername,
  generateToken,
  authenticateToken,
} = require("../middleware/auth");
const sequelize = require("../config/database");

const router = express.Router();

// POST /api/auth/login - User login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    // Validate username format
    const usernameValidation = validateUsername(username);
    if (!usernameValidation.valid) {
      return res.status(400).json({
        success: false,
        message: usernameValidation.message,
      });
    }

    // Validate password format
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        success: false,
        message: passwordValidation.message,
      });
    }

    // Find user in database
    const [users] = await sequelize.query(
      `
      SELECT id, username, password, role, "firstName", "lastName", email, "advisorId"
      FROM users 
      WHERE username = :username
    `,
      {
        replacements: { username },
      }
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const user = users[0];

    // Verify password (plaintext comparison per project requirements)
    if (password !== user.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    // Generate JWT token
    const token = generateToken(user);

    // Return success response
    res.json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          advisorId: user.advisorId,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error during login",
    });
  }
});

// POST /api/auth/logout - User logout
router.post("/logout", authenticateToken, (req, res) => {
  // Note: With JWT, logout is handled client-side by removing the token
  // In production, you might maintain a blacklist of revoked tokens
  res.json({
    success: true,
    message: "Logout successful",
  });
});

// GET /api/auth/verify - Verify token validity
router.get("/verify", authenticateToken, (req, res) => {
  // If middleware passes, token is valid
  res.json({
    success: true,
    message: "Token is valid",
    data: {
      user: {
        id: req.user.id,
        username: req.user.username,
        role: req.user.role,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        advisorId: req.user.advisorId,
      },
    },
  });
});

// GET /api/auth/me - Get current user profile
router.get("/me", authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        id: req.user.id,
        username: req.user.username,
        role: req.user.role,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        advisorId: req.user.advisorId,
      },
    },
  });
});

module.exports = router;
