"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    // Create all required users according to project specs
    await queryInterface.bulkInsert(
      "users",
      [
        // Students (5 required)
        {
          id: 1,
          username: "mydegree",
          password: "TempPass123!",
          role: "student",
          firstName: "Alice",
          lastName: "Johnson",
          email: "alice.johnson@wright.edu",
          advisorId: 6, // Will be assigned to facultad
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 2,
          username: "planacad",
          password: "TempPass124!",
          role: "student",
          firstName: "Bob",
          lastName: "Smith",
          email: "bob.smith@wright.edu",
          advisorId: 6, // Will be assigned to facultad
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 3,
          username: "schdlman",
          password: "TempPass125!",
          role: "student",
          firstName: "Carol",
          lastName: "Davis",
          email: "carol.davis@wright.edu",
          advisorId: 6, // Will be assigned to facultad
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 4,
          username: "coursest",
          password: "TempPass126!",
          role: "student",
          firstName: "David",
          lastName: "Wilson",
          email: "david.wilson@wright.edu",
          advisorId: 7, // Will be assigned to advising
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 5,
          username: "futurgrd",
          password: "TempPass127!",
          role: "student",
          firstName: "Emma",
          lastName: "Brown",
          email: "emma.brown@wright.edu",
          advisorId: 7, // Will be assigned to advising
          createdAt: now,
          updatedAt: now,
        },
        // Faculty (3 required)
        {
          id: 6,
          username: "facultad",
          password: "FacPass123!@",
          role: "faculty",
          firstName: "Dr. John",
          lastName: "Anderson",
          email: "john.anderson@wright.edu",
          advisorId: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 7,
          username: "advising",
          password: "FacPass124!@",
          role: "faculty",
          firstName: "Dr. Sarah",
          lastName: "Miller",
          email: "sarah.miller@wright.edu",
          advisorId: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 8,
          username: "instruct",
          password: "FacPass125!@",
          role: "faculty",
          firstName: "Dr. Michael",
          lastName: "Garcia",
          email: "michael.garcia@wright.edu",
          advisorId: null,
          createdAt: now,
          updatedAt: now,
        },
        // Administrators (2 required)
        {
          id: 9,
          username: "mainsyst",
          password: "AdminPass1!@",
          role: "admin",
          firstName: "Lisa",
          lastName: "Thompson",
          email: "lisa.thompson@wright.edu",
          advisorId: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 10,
          username: "sysmaint",
          password: "AdminPass2!@",
          role: "admin",
          firstName: "Mark",
          lastName: "Rodriguez",
          email: "mark.rodriguez@wright.edu",
          advisorId: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("users", null, {});
  },
};
