const express = require("express");
const User = require("../models/User");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Get all users (admin only)
router.get("/", authenticateToken, requireRole(["admin"]), async (req, res) => {
  try {
    const users = await User.findAll({
      include: [
        {
          model: User,
          as: "advisor",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
      order: [
        ["role", "ASC"],
        ["lastName", "ASC"],
      ],
    });

    res.json({
      success: true,
      users: users.map((user) => user.toJSON()),
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch users",
    });
  }
});

// Get users by role
router.get("/role/:role", authenticateToken, async (req, res) => {
  try {
    const { role } = req.params;

    // Validate role
    if (!["student", "faculty", "admin"].includes(role)) {
      return res.status(400).json({
        error: true,
        message: "Invalid role specified",
      });
    }

    // Students can only see their own data, faculty can see their advisees + students, admins see all
    if (req.user.role === "student" && role !== "student") {
      return res.status(403).json({
        error: true,
        message: "Insufficient permissions",
      });
    }

    const users = await User.findByRole(role);

    res.json({
      success: true,
      users: users.map((user) => user.toJSON()),
    });
  } catch (error) {
    console.error("Get users by role error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch users by role",
    });
  }
});

// Get user by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Students can only view their own profile
    if (req.user.role === "student" && parseInt(id) !== req.user.id) {
      return res.status(403).json({
        error: true,
        message: "You can only view your own profile",
      });
    }

    const user = await User.findByPk(id, {
      include: [
        {
          model: User,
          as: "advisor",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: User,
          as: "advisees",
          attributes: ["id", "firstName", "lastName", "email", "username"],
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
    console.error("Get user error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch user",
    });
  }
});

// Get current user's advisees (faculty only)
router.get(
  "/faculty/advisees",
  authenticateToken,
  requireRole(["faculty"]),
  async (req, res) => {
    try {
      const advisees = await User.findAll({
        where: { advisorId: req.user.id },
        order: [["lastName", "ASC"]],
      });

      res.json({
        success: true,
        advisees: advisees.map((user) => user.toJSON()),
      });
    } catch (error) {
      console.error("Get advisees error:", error);
      res.status(500).json({
        error: true,
        message: "Failed to fetch advisees",
      });
    }
  }
);

module.exports = router;
