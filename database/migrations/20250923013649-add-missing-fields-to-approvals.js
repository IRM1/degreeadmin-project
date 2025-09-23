"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // First, add the new ENUM types
    await queryInterface.sequelize.query(`
      DO $$ BEGIN
        CREATE TYPE enum_approvals_status_new AS ENUM('pending', 'approved', 'denied', 'processed', 'cancelled');
        CREATE TYPE enum_approvals_priority AS ENUM('low', 'medium', 'high', 'urgent');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Update the existing status enum to include new values
    await queryInterface.sequelize.query(`
      ALTER TYPE enum_approvals_status ADD VALUE IF NOT EXISTS 'processed';
      ALTER TYPE enum_approvals_status ADD VALUE IF NOT EXISTS 'cancelled';
    `);

    // Add the new columns
    await queryInterface.addColumn("approvals", "processedAt", {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn("approvals", "reviewedBy", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    });

    await queryInterface.addColumn("approvals", "processedBy", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    });

    await queryInterface.addColumn("approvals", "priority", {
      type: Sequelize.ENUM("low", "medium", "high", "urgent"),
      allowNull: false,
      defaultValue: "medium",
    });

    await queryInterface.addColumn("approvals", "metadata", {
      type: Sequelize.JSONB,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove the added columns
    await queryInterface.removeColumn("approvals", "metadata");
    await queryInterface.removeColumn("approvals", "priority");
    await queryInterface.removeColumn("approvals", "processedBy");
    await queryInterface.removeColumn("approvals", "reviewedBy");
    await queryInterface.removeColumn("approvals", "processedAt");

    // Drop the priority enum
    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS enum_approvals_priority;"
    );
  },
};
