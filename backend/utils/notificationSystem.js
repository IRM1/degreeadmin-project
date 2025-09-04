const { Notification, User } = require("../models");

/**
 * Notification System for DegreeAdmin
 * Handles notification creation, delivery, and management
 */
class NotificationSystem {
  /**
   * Create and send notification
   * @param {number} userId - Recipient user ID
   * @param {string} type - Notification type
   * @param {string} title - Notification title
   * @param {string} message - Notification message
   * @param {Object} options - Additional options
   */
  static async createNotification(userId, type, title, message, options = {}) {
    try {
      const notification = await Notification.create({
        userId,
        title,
        message,
        type,
        isRead: false,
        relatedId: options.relatedId || null,
        relatedType: options.relatedType || null,
      });

      console.log(`Notification created for user ${userId}: ${title}`);
      return notification;
    } catch (error) {
      console.error("Error creating notification:", error);
      throw error;
    }
  }

  /**
   * Get unread notifications for user
   */
  static async getUnreadNotifications(userId) {
    try {
      return await Notification.findAll({
        where: {
          userId,
          isRead: false,
        },
        order: [["createdAt", "DESC"]],
      });
    } catch (error) {
      console.error("Error getting unread notifications:", error);
      throw error;
    }
  }

  /**
   * Send notification to faculty advisor when student modifies schedule
   */
  static async notifyFacultyOfScheduleChange(studentId, semester, year) {
    try {
      const student = await User.findByPk(studentId, {
        attributes: ["id", "firstName", "lastName", "advisorId"],
      });

      if (!student || !student.advisorId) {
        console.log("No advisor found for student");
        return null;
      }

      const title = "Student Schedule Modified";
      const message = `Student ${student.firstName} ${student.lastName} has modified their ${semester} ${year} schedule`;

      return await this.createNotification(
        student.advisorId,
        "system", // Using valid type
        title,
        message,
        {
          relatedId: studentId,
          relatedType: "schedule_change",
        }
      );
    } catch (error) {
      console.error("Error notifying faculty of schedule change:", error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId, userId) {
    try {
      const result = await Notification.update(
        { isRead: true },
        {
          where: {
            id: notificationId,
            userId, // Ensure user can only mark their own notifications
          },
        }
      );

      return result[0] > 0; // Returns true if notification was updated
    } catch (error) {
      console.error("Error marking notification as read:", error);
      throw error;
    }
  }

  /**
   * Notification type constants aligned with database validation
   */
  static NOTIFICATION_TYPES = {
    APPROVAL: "approval", // Faculty approval/denial notifications
    CONFLICT: "conflict", // Schedule conflicts, prerequisite issues
    REMINDER: "reminder", // Upcoming deadlines, co-op applications
    SYSTEM: "system", // System messages, maintenance
  };

  /**
   * Send approval decision notification to student
   */
  static async notifyStudentOfApprovalDecision(
    studentId,
    facultyName,
    requestType,
    status
  ) {
    try {
      const title = `Request ${
        status.charAt(0).toUpperCase() + status.slice(1)
      }`;
      const message = `Your ${requestType} request has been ${status} by ${facultyName}`;

      return await this.createNotification(
        studentId,
        this.NOTIFICATION_TYPES.APPROVAL,
        title,
        message,
        {
          relatedType: "approval_decision",
        }
      );
    } catch (error) {
      console.error("Error notifying student of approval decision:", error);
      throw error;
    }
  }

  /**
   * Send conflict notification (prerequisite issues, scheduling conflicts)
   */
  static async notifyStudentOfConflict(studentId, conflictType, details) {
    try {
      const title = `Schedule Conflict Detected`;
      const message = `${conflictType}: ${details}`;

      return await this.createNotification(
        studentId,
        this.NOTIFICATION_TYPES.CONFLICT,
        title,
        message,
        {
          relatedType: "schedule_conflict",
        }
      );
    } catch (error) {
      console.error("Error notifying student of conflict:", error);
      throw error;
    }
  }
}

module.exports = NotificationSystem;
