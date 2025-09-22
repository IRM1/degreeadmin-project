"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("prerequisites", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      courseId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "courses",
          key: "id",
        },
      },
      prerequisiteId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "courses",
          key: "id",
        },
      },
      minimumGrade: {
        type: Sequelize.STRING(2),
        allowNull: true,
        defaultValue: "D",
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    // Add unique constraint to prevent duplicate prerequisites
    await queryInterface.addConstraint("prerequisites", {
      fields: ["courseId", "prerequisiteId"],
      type: "unique",
      name: "unique_course_prerequisite",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("prerequisites");
  },
};
