"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // First, create the new ENUM types
    await queryInterface.sequelize.query(`
      DO $$ BEGIN
        CREATE TYPE enum_notifications_priority AS ENUM('low', 'medium', 'high', 'urgent');
        CREATE TYPE enum_notifications_category AS ENUM('academic', 'administrative', 'approval', 'system', 'deadline', 'personal', 'emergency');
        CREATE TYPE enum_notifications_related_type AS ENUM('approval', 'schedule', 'program', 'course', 'user');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Update the existing type enum to include new notification types
    await queryInterface.sequelize.query(`
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'approval_request';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'approval_approved';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'approval_denied';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'approval_processed';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'schedule_change';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'program_change';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'coop_update';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'system_announcement';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'deadline_reminder';
      ALTER TYPE enum_notifications_type ADD VALUE IF NOT EXISTS 'urgent';
    `);

    // Add the new columns
    await queryInterface.addColumn("notifications", "priority", {
      type: Sequelize.ENUM("low", "medium", "high", "urgent"),
      allowNull: false,
      defaultValue: "medium",
    });

    await queryInterface.addColumn("notifications", "category", {
      type: Sequelize.ENUM(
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
    });

    await queryInterface.addColumn("notifications", "metadata", {
      type: Sequelize.JSONB,
      allowNull: true,
    });

    await queryInterface.addColumn("notifications", "expiresAt", {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn("notifications", "actionUrl", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("notifications", "relatedId", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn("notifications", "relatedType", {
      type: Sequelize.ENUM("approval", "schedule", "program", "course", "user"),
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove the added columns
    await queryInterface.removeColumn("notifications", "relatedType");
    await queryInterface.removeColumn("notifications", "relatedId");
    await queryInterface.removeColumn("notifications", "actionUrl");
    await queryInterface.removeColumn("notifications", "expiresAt");
    await queryInterface.removeColumn("notifications", "metadata");
    await queryInterface.removeColumn("notifications", "category");
    await queryInterface.removeColumn("notifications", "priority");

    // Drop the new enum types
    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS enum_notifications_related_type;"
    );
    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS enum_notifications_category;"
    );
    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS enum_notifications_priority;"
    );
  },
};
