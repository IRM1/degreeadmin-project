const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

const ApprovalHistory = sequelize.define(
  "ApprovalHistory",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    approvalId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "approvals",
        key: "id",
      },
    },
    action: {
      type: DataTypes.ENUM(
        "created",
        "submitted",
        "reviewed",
        "approved",
        "denied",
        "processed",
        "cancelled",
        "modified",
        "reassigned"
      ),
      allowNull: false,
    },
    performedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    previousStatus: {
      type: DataTypes.ENUM("pending", "approved", "denied", "processed", "cancelled"),
      allowNull: true,
    },
    newStatus: {
      type: DataTypes.ENUM("pending", "approved", "denied", "processed", "cancelled"),
      allowNull: true,
    },
    comments: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      comment: "Additional action-specific data like old/new values, system info, etc."
    },
    ipAddress: {
      type: DataTypes.INET,
      allowNull: true,
      comment: "IP address of the user performing the action"
    },
    userAgent: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: "Browser/client information"
    },
    processingTime: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: "Time taken to process the action in milliseconds"
    },
  },
  {
    tableName: "approval_history",
    timestamps: true,
  }
);

// Instance methods
ApprovalHistory.prototype.getActionDescription = function() {
  const descriptions = {
    'created': 'Approval request created',
    'submitted': 'Request submitted for review',
    'reviewed': 'Request reviewed by faculty',
    'approved': 'Request approved',
    'denied': 'Request denied',
    'processed': 'Approved changes applied to system',
    'cancelled': 'Request cancelled',
    'modified': 'Request details modified',
    'reassigned': 'Request reassigned to different faculty'
  };

  return descriptions[this.action] || this.action;
};

ApprovalHistory.prototype.getStatusChange = function() {
  if (!this.previousStatus || !this.newStatus) {
    return null;
  }
  return `${this.previousStatus} → ${this.newStatus}`;
};

// Class methods
ApprovalHistory.logAction = async function(approvalId, action, performedBy, options = {}) {
  const {
    previousStatus = null,
    newStatus = null,
    comments = null,
    metadata = null,
    ipAddress = null,
    userAgent = null,
    processingTime = null
  } = options;

  return await ApprovalHistory.create({
    approvalId,
    action,
    performedBy,
    previousStatus,
    newStatus,
    comments,
    metadata,
    ipAddress,
    userAgent,
    processingTime
  });
};

ApprovalHistory.getApprovalTimeline = async function(approvalId) {
  const history = await ApprovalHistory.findAll({
    where: { approvalId },
    include: [{
      model: sequelize.models.User,
      as: 'actor',
      attributes: ['id', 'firstName', 'lastName', 'username', 'role']
    }],
    order: [['createdAt', 'ASC']]
  });

  return history.map(entry => ({
    id: entry.id,
    action: entry.action,
    actionDescription: entry.getActionDescription(),
    statusChange: entry.getStatusChange(),
    performedBy: entry.actor,
    comments: entry.comments,
    timestamp: entry.createdAt,
    metadata: entry.metadata,
    processingTime: entry.processingTime
  }));
};

ApprovalHistory.getProcessingMetrics = async function(approvalId) {
  const history = await ApprovalHistory.findAll({
    where: { approvalId },
    order: [['createdAt', 'ASC']]
  });

  if (history.length === 0) return null;

  const startTime = history[0].createdAt;
  const endTime = history[history.length - 1].createdAt;
  const totalTime = endTime - startTime;

  // Calculate time spent in each status
  const statusTimes = {};
  let currentStatus = 'pending';
  let statusStartTime = startTime;

  for (const entry of history) {
    if (entry.newStatus && entry.newStatus !== currentStatus) {
      const timeInStatus = entry.createdAt - statusStartTime;
      statusTimes[currentStatus] = (statusTimes[currentStatus] || 0) + timeInStatus;

      currentStatus = entry.newStatus;
      statusStartTime = entry.createdAt;
    }
  }

  // Add final status time if approval is not terminal
  const finalEntry = history[history.length - 1];
  if (finalEntry.newStatus && !['processed', 'cancelled'].includes(finalEntry.newStatus)) {
    const timeInFinalStatus = new Date() - statusStartTime;
    statusTimes[finalEntry.newStatus] = (statusTimes[finalEntry.newStatus] || 0) + timeInFinalStatus;
  }

  return {
    totalProcessingTime: totalTime,
    statusDurations: statusTimes,
    actionCount: history.length,
    averageActionTime: totalTime / history.length,
    timeline: {
      submitted: startTime,
      completed: endTime,
      currentStatus: finalEntry.newStatus || 'pending'
    }
  };
};

module.exports = ApprovalHistory;