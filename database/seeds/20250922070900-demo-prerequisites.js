"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    // Basic prerequisite relationships from Wright State data
    await queryInterface.bulkInsert(
      "prerequisites",
      [
        // CS sequence prerequisites
        {
          courseId: 3,
          prerequisiteId: 1,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CS1181 requires CS1180
        {
          courseId: 7,
          prerequisiteId: 3,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CS3100 requires CS1181
        {
          courseId: 8,
          prerequisiteId: 7,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CS3180 requires CS3100
        {
          courseId: 9,
          prerequisiteId: 7,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CS3200 requires CS3100
          {
              courseId: 29,
              prerequisiteId: 10,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // CS3170 requires CEG2350
          {
              courseId: 30,
              prerequisiteId: 3,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // CS3700 requires CS1181

        // Math sequence prerequisites
        {
          courseId: 50,
          prerequisiteId: 49,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MTH2310 requires MTH2300
        {
          courseId: 52,
          prerequisiteId: 50,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MTH2320 requires MTH2310
        {
          courseId: 53,
          prerequisiteId: 50,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MTH2330 requires MTH2310
        {
          courseId: 51,
          prerequisiteId: 49,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MTH2530 requires MTH2300
          {
              courseId: 56,
              prerequisiteId: 50,
              minimumGrade: "D",
              createdAt: now,
              updatedAt: now,
          }, // MTH2800 requires MTH2310

        // Business prerequisites
        {
          courseId: 32,
          prerequisiteId: 31,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // MIS3810 requires MIS3000
        {
          courseId: 33,
          prerequisiteId: 31,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MIS3820 requires MIS3000
        {
          courseId: 40,
          prerequisiteId: 31,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MIS4300 requires MIS3000
          {
              courseId: 41,
              prerequisiteId: 31,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // MIS4600 requires MIS3000
          {
              courseId: 42,
              prerequisiteId: 31,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // MIS4700 requires MIS3000

        // CEG prerequisites
          {
              courseId: 11,
              prerequisiteId: 3,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // CEG3310 requires CS1181
          {
              courseId: 10,
              prerequisiteId: 1,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // CEG2350 requires CS1180
        {
          courseId: 18,
          prerequisiteId: 17,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // CEG2410 requires CEG2400
        {
          courseId: 19,
          prerequisiteId: 10,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CEG3400 requires CEG2350
          {
              courseId: 20,
              prerequisiteId: 17,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // CEG3410 requires CS1181
          {
              courseId: 20,
              prerequisiteId: 1,
              minimumGrade: "D",
              createdAt: now,
              updatedAt: now,
          }, // CEG3410 requires CS1180
        {
          courseId: 21,
          prerequisiteId: 19,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // CEG4424 requires CEG3400
          {
              courseId: 22,
              prerequisiteId: 7,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // CEG4430 requires CS3100
          {
              courseId: 13,
              prerequisiteId: 3,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // CEG4980 requires CS1181
          {
              courseId: 14,
              prerequisiteId: 13,
              minimumGrade: "C",
              createdAt: now,
              updatedAt: now,
          }, // CEG4981 requires CEG4980
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("prerequisites", null, {});
  },
};
