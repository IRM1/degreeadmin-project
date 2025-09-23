"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Create the approval_history table
    await queryInterface.createTable("approval_history", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      approvalId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "approvals",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      action: {
        type: Sequelize.ENUM(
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
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      previousStatus: {
        type: Sequelize.ENUM(
          "pending",
          "approved",
          "denied",
          "processed",
          "cancelled"
        ),
        allowNull: true,
      },
      newStatus: {
        type: Sequelize.ENUM(
          "pending",
          "approved",
          "denied",
          "processed",
          "cancelled"
        ),
        allowNull: true,
      },
      comments: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      metadata: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      ipAddress: {
        type: Sequelize.INET,
        allowNull: true,
      },
      userAgent: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      processingTime: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    // Add indexes for performance
    await queryInterface.addIndex("approval_history", ["approvalId"]);
    await queryInterface.addIndex("approval_history", ["performedBy"]);
    await queryInterface.addIndex("approval_history", ["createdAt"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("approval_history");
  },
};
