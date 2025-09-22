"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    await queryInterface.bulkDelete("programs", null, {});

    await queryInterface.bulkInsert(
      "programs",
      [
        // Majors (using actual Wright State data)
        {
          id: 1,
          code: "BSCS",
          name: "Computer Science",
          type: "major",
          totalCredits: 120,
          description: "Bachelor of Science in Computer Science program",
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 2,
          code: "BSITC",
          name: "Information Technology and Cybersecurity",
          type: "major",
          totalCredits: 120,
          description:
            "Bachelor of Science in Information Technology and Cybersecurity program",
          createdAt: now,
          updatedAt: now,
        },
        // Minors (using actual Wright State data)
        {
          id: 3,
          code: "MTH",
          name: "Mathematics",
          type: "minor",
          totalCredits: 18,
          description: "Mathematics minor program",
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 4,
          code: "BA",
          name: "Business Analytics",
          type: "minor",
          totalCredits: 18,
          description: "Business Analytics minor program",
          createdAt: now,
          updatedAt: now,
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("programs", null, {});
  },
};
