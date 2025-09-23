const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

const Notification = sequelize.define(
  "Notification",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(
        "info",
        "warning",
        "success",
        "error",
        "approval_request",
        "approval_approved",
        "approval_denied",
        "approval_processed",
        "schedule_change",
        "program_change",
        "coop_update",
        "system_announcement",
        "deadline_reminder",
        "urgent"
      ),
      allowNull: false,
      defaultValue: "info",
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    priority: {
      type: DataTypes.ENUM("low", "medium", "high", "urgent"),
      allowNull: false,
      defaultValue: "medium",
    },
    category: {
      type: DataTypes.ENUM(
        "academic",
        "administrative",
        "approval",
        "system",
        "deadline",
        "personal",
        "emergency"
      ),
      allowNull: false,
      defaultValue: "academic",
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      comment: "Additional notification data like approval ID, affected resources, etc."
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: "Optional expiration date for time-sensitive notifications"
    },
    actionUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: "URL for actionable notifications (e.g., approval review page)"
    },
    relatedId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: "ID of related entity (approval, schedule, etc.)"
    },
    relatedType: {
      type: DataTypes.ENUM("approval", "schedule", "program", "course", "user"),
      allowNull: true,
      comment: "Type of related entity"
    },
  },
  {
    tableName: "notifications",
    timestamps: true,
  }
);

// Instance methods
Notification.prototype.markAsRead = async function() {
  this.isRead = true;
  return await this.save();
};

Notification.prototype.isExpired = function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

Notification.prototype.isActionable = function() {
  return !!(this.actionUrl || (this.relatedType === 'approval' && this.type.includes('approval')));
};

Notification.prototype.getPriorityLevel = function() {
  const priorities = { low: 1, medium: 2, high: 3, urgent: 4 };
  return priorities[this.priority] || 2;
};

// Class methods
Notification.getNotificationTemplate = function(type) {
  const templates = {
    'approval_request': {
      category: 'approval',
      priority: 'high',
      titleTemplate: 'New Approval Request',
      messageTemplate: 'You have a new {requestType} approval request from {studentName}.'
    },
    'approval_approved': {
      category: 'approval',
      priority: 'medium',
      titleTemplate: 'Request Approved',
      messageTemplate: 'Your {requestType} request has been approved by {facultyName}.'
    },
    'approval_denied': {
      category: 'approval',
      priority: 'medium',
      titleTemplate: 'Request Denied',
      messageTemplate: 'Your {requestType} request has been denied by {facultyName}.'
    },
    'approval_processed': {
      category: 'approval',
      priority: 'medium',
      titleTemplate: 'Changes Applied',
      messageTemplate: 'Your approved {requestType} changes have been processed and applied to your account.'
    },
    'schedule_change': {
      category: 'academic',
      priority: 'medium',
      titleTemplate: 'Schedule Updated',
      messageTemplate: 'Your course schedule has been updated. Please review your changes.'
    },
    'program_change': {
      category: 'academic',
      priority: 'high',
      titleTemplate: 'Program Updated',
      messageTemplate: 'Your academic program enrollment has been modified.'
    },
    'coop_update': {
      category: 'academic',
      priority: 'high',
      titleTemplate: 'Co-op Status Update',
      messageTemplate: 'Your co-op placement status has been updated.'
    },
    'system_announcement': {
      category: 'system',
      priority: 'low',
      titleTemplate: 'System Announcement',
      messageTemplate: 'Important system announcement: {announcement}'
    },
    'deadline_reminder': {
      category: 'deadline',
      priority: 'high',
      titleTemplate: 'Upcoming Deadline',
      messageTemplate: 'Reminder: {deadline} is approaching on {date}.'
    },
    'urgent': {
      category: 'emergency',
      priority: 'urgent',
      titleTemplate: 'Urgent Notice',
      messageTemplate: 'Urgent: {message}'
    }
  };

  return templates[type] || {
    category: 'academic',
    priority: 'medium',
    titleTemplate: 'Notification',
    messageTemplate: '{message}'
  };
};

module.exports = Notification;
