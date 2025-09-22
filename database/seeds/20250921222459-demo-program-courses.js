"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    await queryInterface.bulkInsert(
      "program_courses",
      [
        // BSCS Program (programId: 1) courses
        {
          programId: 1,
          courseId: 1,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS1180
        {
          programId: 1,
          courseId: 2,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS1180L
        {
          programId: 1,
          courseId: 3,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS1181
        {
          programId: 1,
          courseId: 4,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS1181L
        {
          programId: 1,
          courseId: 5,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS2200
        {
          programId: 1,
          courseId: 6,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS2200R
        {
          programId: 1,
          courseId: 7,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS3100
        {
          programId: 1,
          courseId: 8,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS3180
        {
          programId: 1,
          courseId: 9,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS3200
        {
          programId: 1,
          courseId: 10,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG2350
        {
          programId: 1,
          courseId: 11,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG3310
        {
          programId: 1,
          courseId: 12,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG4110
        {
          programId: 1,
          courseId: 13,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG4980
        {
          programId: 1,
          courseId: 14,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG4981

        // BSITC Program (programId: 2) courses
        {
          programId: 2,
          courseId: 15,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG2170
        {
          programId: 2,
          courseId: 10,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG2350 (shared)
        {
          programId: 2,
          courseId: 17,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG2400
        {
          programId: 2,
          courseId: 18,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG2410
        {
          programId: 2,
          courseId: 19,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG3400
        {
          programId: 2,
          courseId: 20,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG3410
        {
          programId: 2,
          courseId: 21,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG4424
        {
          programId: 2,
          courseId: 22,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG4430
        {
          programId: 2,
          courseId: 13,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG4980 (shared)
        {
          programId: 2,
          courseId: 14,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CEG4981 (shared)
        {
          programId: 2,
          courseId: 25,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS1000
        {
          programId: 2,
          courseId: 26,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS1160
        {
          programId: 2,
          courseId: 1,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS1180 (shared)
        {
          programId: 2,
          courseId: 28,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS2800
        {
          programId: 2,
          courseId: 29,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS3170
        {
          programId: 2,
          courseId: 30,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // CS3700

        // Mathematics Minor (programId: 3) courses
        {
          programId: 3,
          courseId: 49,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MTH2300
        {
          programId: 3,
          courseId: 50,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MTH2310
        {
          programId: 3,
          courseId: 51,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MTH2530
        {
          programId: 3,
          courseId: 52,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MTH2320
        {
          programId: 3,
          courseId: 53,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MTH2330
        {
          programId: 3,
          courseId: 54,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MTH2350
        {
          programId: 3,
          courseId: 55,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MTH2570
        {
          programId: 3,
          courseId: 56,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MTH2800

        // Business Analytics Minor (programId: 4) courses
        {
          programId: 4,
          courseId: 31,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MIS3000
        {
          programId: 4,
          courseId: 32,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MIS3810
        {
          programId: 4,
          courseId: 33,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MIS3820
        {
          programId: 4,
          courseId: 34,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MIS3840
        {
          programId: 4,
          courseId: 35,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // EC3170
        {
          programId: 4,
          courseId: 36,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // EC4090
        {
          programId: 4,
          courseId: 37,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // EC4120
        {
          programId: 4,
          courseId: 38,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // EC4440
        {
          programId: 4,
          courseId: 39,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // FIN3220
        {
          programId: 4,
          courseId: 40,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MIS4300
        {
          programId: 4,
          courseId: 41,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MIS4600
        {
          programId: 4,
          courseId: 42,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MIS4700
        {
          programId: 4,
          courseId: 43,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MKT3500
        {
          programId: 4,
          courseId: 44,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MKT4100
        {
          programId: 4,
          courseId: 45,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MKT4650
        {
          programId: 4,
          courseId: 46,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MKT4670
        {
          programId: 4,
          courseId: 47,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // MKT4690
        {
          programId: 4,
          courseId: 48,
          isRequired: true,
          createdAt: now,
          updatedAt: now,
        }, // SCM4250
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("program_courses", null, {});
  },
};
