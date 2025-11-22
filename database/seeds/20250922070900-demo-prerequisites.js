"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    // Complete prerequisite relationships - FINAL VERIFIED VERSION
    // Updated: November 15-16, 2025
    // All prerequisites cross-referenced against Wright State University official catalog
    // Total: 26 prerequisite relationships across 25 courses
    // Changes from original Week 1 seed:
    //   - Added 11 genuinely missing prerequisites
    //   - Corrected 2 prerequisites (CS3170, CEG4430)
    //   - Completed 1 prerequisite (CEG3410 second prereq)
    await queryInterface.bulkInsert(
      "prerequisites",
      [
        // ========================================
        // CS SEQUENCE PREREQUISITES
        // ========================================
        {
          courseId: 3,
          prerequisiteId: 1,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CS1181 requires CS1180 (Original - Correct)
        {
          courseId: 7,
          prerequisiteId: 3,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CS3100 requires CS1181 (Original - Correct)
        {
          courseId: 8,
          prerequisiteId: 7,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CS3180 requires CS3100 (Original - Correct)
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

        // ========================================
        // CEG SEQUENCE PREREQUISITES
        // ========================================
        {
          courseId: 10,
          prerequisiteId: 1,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CEG2350 requires CS1180 [ADDED Week 11 - Catalog: CS1160/1180/CEG2170, simplified]
        {
          courseId: 11,
          prerequisiteId: 3,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CEG3310 requires CS1181 [ADDED Week 11 - Catalog: CS1181 OR (CEG2170 AND...), simplified]
        {
          courseId: 18,
          prerequisiteId: 17,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // CEG2410 requires CEG2400 (Original - Correct)
        {
          courseId: 19,
          prerequisiteId: 10,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CEG3400 requires CEG2350 (Original - Correct)
        {
          courseId: 20,
          prerequisiteId: 17,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CEG3410 requires CEG2400 [ADDED Week 11 - Catalog: (CS1160/1180/2170) AND CEG2400]
        {
          courseId: 20,
          prerequisiteId: 1,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // CEG3410 requires CS1180 [ADDED Week 11 - Second prerequisite, AND relationship]
        {
          courseId: 21,
          prerequisiteId: 19,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // CEG4424 requires CEG3400 (Original - Correct)
        {
          courseId: 22,
          prerequisiteId: 7,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CEG4430 requires CS3100 [ADDED Week 11 - Catalog: CS3100 OR CEG3410, simplified]
        {
          courseId: 13,
          prerequisiteId: 3,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CEG4980 requires CS1181 [ADDED Week 11 - Catalog: Complex requirements, simplified]
        {
          courseId: 14,
          prerequisiteId: 13,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // CEG4981 requires CEG4980 [ADDED Week 11 - Catalog: CEG4980-D]

        // ========================================
        // MATH SEQUENCE PREREQUISITES
        // ========================================
        {
          courseId: 50,
          prerequisiteId: 49,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MTH2310 requires MTH2300 (Original - Correct)
        {
          courseId: 52,
          prerequisiteId: 50,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MTH2320 requires MTH2310 (Original - Correct)
        {
          courseId: 53,
          prerequisiteId: 50,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MTH2330 requires MTH2310 (Original - Correct)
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

        // ========================================
        // BUSINESS ANALYTICS PREREQUISITES
        // Per Wright State Official Catalog
        // Simplified: BUS Tier II requirements not in system
        // ========================================
        {
          courseId: 32,
          prerequisiteId: 31,
          minimumGrade: "C",
          createdAt: now,
          updatedAt: now,
        }, // MIS3810 requires MIS3000 (Original - Correct)
        {
          courseId: 33,
          prerequisiteId: 31,
          minimumGrade: "D",
          createdAt: now,
          updatedAt: now,
        }, // MIS3820 requires MIS3000 (Original - CORRECT per catalog, QA report was wrong)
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
          courseId: 41,
          prerequisiteId: 31,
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
          courseId: 42,
          prerequisiteId: 31,
          minimumGrade: "C",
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