"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn("courses", "programId");
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn("courses", "programId", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "programs",
        key: "id",
      },
    });
  },
};
