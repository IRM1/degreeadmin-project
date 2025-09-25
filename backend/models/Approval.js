const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = require("../models/User");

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
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [["program_change", "coop_request", "schedule_amendment"]],
      },
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending",
      validate: {
        isIn: [["pending", "approved", "denied"]],
      },
    },
    requestData: {
      type: DataTypes.JSON, // Store specific request details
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
  },
  {
    tableName: "approvals",
    timestamps: true,
  }
);

Approval.belongsTo(User, {
    foreignKey: 'studentId',
    as: 'Student'
});

Approval.belongsTo(User, {
    foreignKey: 'facultyId',
    as: 'Faculty'
});

module.exports = Approval;
