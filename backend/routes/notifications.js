const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { Notification, User } = require("../models");
const { Op } = require("sequelize");

const router = express.Router();

// Apply authentication to all notification routes
router.use(authenticateToken);

// GET /api/notifications - Get user's notifications with filtering and pagination
router.get("/", async (req, res) => {
  try {
    const {
      unreadOnly = "false",
      limit = "50",
      offset = "0",
      category,
      priority,
      type,
    } = req.query;

    // Build where conditions
    const whereConditions = {
      userId: req.user.id,
    };

    // Filter by read status
    if (unreadOnly === "true") {
      whereConditions.isRead = false;
    }

    // Optional filters
    if (category) {
      whereConditions.category = category;
    }
    if (priority) {
      whereConditions.priority = priority;
    }
    if (type) {
      whereConditions.type = type;
    }

    // Query notifications with pagination
    const notifications = await Notification.findAndCountAll({
      where: whereConditions,
      order: [["createdAt", "DESC"]],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    // Count unread notifications for badge
    const unreadCount = await Notification.count({
      where: {
        userId: req.user.id,
        isRead: false,
      },
    });

    res.json({
      success: true,
      notifications: notifications.rows,
      pagination: {
        total: notifications.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore:
          parseInt(offset) + notifications.rows.length < notifications.count,
      },
      unreadCount,
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch notifications",
    });
  }
});

// PUT /api/notifications/:id/read - Mark single notification as read
router.put("/:id/read", async (req, res) => {
  try {
    const { id } = req.params;

    // Find notification and verify ownership
    const notification = await Notification.findOne({
      where: {
        id: parseInt(id),
        userId: req.user.id,
      },
    });

    if (!notification) {
      return res.status(404).json({
        error: true,
        message: "Notification not found or unauthorized",
      });
    }

    // Mark as read
    await notification.update({ isRead: true });

    res.json({
      success: true,
      message: "Notification marked as read",
      notification: {
        id: notification.id,
        isRead: notification.isRead,
      },
    });
  } catch (error) {
    console.error("Mark notification read error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to mark notification as read",
    });
  }
});

// PUT /api/notifications/read-all - Mark all user's notifications as read
router.put("/read-all", async (req, res) => {
  try {
    // Update all unread notifications for this user
    const [updatedCount] = await Notification.update(
      { isRead: true },
      {
        where: {
          userId: req.user.id,
          isRead: false,
        },
      }
    );

    res.json({
      success: true,
      message: `Marked ${updatedCount} notification(s) as read`,
      updatedCount,
    });
  } catch (error) {
    console.error("Mark all read error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to mark all notifications as read",
    });
  }
});

module.exports = router;
