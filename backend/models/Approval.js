const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

const Approval = sequelize.define(
  "Approval",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    facultyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    type: {
      type: DataTypes.ENUM("program_change", "schedule_change", "coop_request"),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "approved", "denied", "processed", "cancelled"),
      allowNull: false,
      defaultValue: "pending",
    },
    requestData: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    comments: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    processedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    },
    processedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    },
    priority: {
      type: DataTypes.ENUM("low", "medium", "high", "urgent"),
      allowNull: false,
      defaultValue: "medium",
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      comment: "Additional workflow metadata like approval timeline, affected resources, etc."
    },
  },
  {
    tableName: "approvals",
    timestamps: true,
  }
);

// Instance methods for workflow state management
Approval.prototype.canTransitionTo = function(newStatus) {
  const validTransitions = {
    'pending': ['approved', 'denied', 'cancelled'],
    'approved': ['processed', 'cancelled'],
    'denied': ['pending', 'cancelled'], // Allow re-submission with modifications
    'processed': [], // Terminal state
    'cancelled': [] // Terminal state
  };

  return validTransitions[this.status]?.includes(newStatus) || false;
};

Approval.prototype.approve = async function(reviewerId, comments = null) {
  if (!this.canTransitionTo('approved')) {
    throw new Error(`Cannot approve approval with status: ${this.status}`);
  }

  this.status = 'approved';
  this.reviewedBy = reviewerId;
  this.reviewedAt = new Date();
  this.comments = comments;

  return await this.save();
};

Approval.prototype.deny = async function(reviewerId, comments) {
  if (!this.canTransitionTo('denied')) {
    throw new Error(`Cannot deny approval with status: ${this.status}`);
  }

  this.status = 'denied';
  this.reviewedBy = reviewerId;
  this.reviewedAt = new Date();
  this.comments = comments;

  return await this.save();
};

Approval.prototype.process = async function(processedById, metadata = null) {
  if (!this.canTransitionTo('processed')) {
    throw new Error(`Cannot process approval with status: ${this.status}`);
  }

  this.status = 'processed';
  this.processedBy = processedById;
  this.processedAt = new Date();
  if (metadata) {
    this.metadata = { ...this.metadata, ...metadata };
  }

  return await this.save();
};

Approval.prototype.cancel = async function(userId, reason) {
  if (!this.canTransitionTo('cancelled')) {
    throw new Error(`Cannot cancel approval with status: ${this.status}`);
  }

  this.status = 'cancelled';
  this.processedBy = userId;
  this.processedAt = new Date();
  this.comments = reason;

  return await this.save();
};

Approval.prototype.getWorkflowHistory = function() {
  const history = [];

  // Initial creation
  history.push({
    status: 'pending',
    timestamp: this.createdAt,
    actor: this.studentId,
    action: 'submitted',
    details: 'Request submitted for review'
  });

  // Review action
  if (this.reviewedAt && this.reviewedBy) {
    history.push({
      status: this.status === 'processed' ? 'approved' : this.status,
      timestamp: this.reviewedAt,
      actor: this.reviewedBy,
      action: this.status === 'denied' ? 'denied' : 'approved',
      details: this.comments || 'No comments provided'
    });
  }

  // Processing action
  if (this.processedAt && this.processedBy && this.status === 'processed') {
    history.push({
      status: 'processed',
      timestamp: this.processedAt,
      actor: this.processedBy,
      action: 'processed',
      details: 'Request changes applied to system'
    });
  }

  return history;
};

module.exports = Approval;
