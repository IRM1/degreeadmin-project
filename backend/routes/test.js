const express = require("express");
const { User, Program, Course, ProgramCourse } = require("../models");

const router = express.Router();

// Test route for model relationships
router.get("/models", async (req, res) => {
  try {
    // Test complex query with all relationships
    const testData = {
      totalUsers: await User.count(),
      totalPrograms: await Program.count(),
      totalCourses: await Course.count(),
      totalProgramCourses: await ProgramCourse.count(),

      // Sample data with relationships (fixed query)
      sampleStudent: await User.findOne({
        where: { role: "student" },
        include: [
          { model: User, as: "advisor" },
          { model: Program, as: "programs" },
        ],
      }),

      // Fixed program query - remove limit from include
      sampleProgram: await Program.findOne({
        include: [{ model: Course, as: "courses" }],
      }),
    };

    // Clean up the response to avoid circular references
    const cleanResponse = {
      totalUsers: testData.totalUsers,
      totalPrograms: testData.totalPrograms,
      totalCourses: testData.totalCourses,
      totalProgramCourses: testData.totalProgramCourses,
      sampleStudent: testData.sampleStudent
        ? {
            id: testData.sampleStudent.id,
            name: `${testData.sampleStudent.firstName} ${testData.sampleStudent.lastName}`,
            role: testData.sampleStudent.role,
            advisor: testData.sampleStudent.advisor
              ? `${testData.sampleStudent.advisor.firstName} ${testData.sampleStudent.advisor.lastName}`
              : null,
            programCount: testData.sampleStudent.programs
              ? testData.sampleStudent.programs.length
              : 0,
          }
        : null,
      sampleProgram: testData.sampleProgram
        ? {
            code: testData.sampleProgram.code,
            name: testData.sampleProgram.name,
            type: testData.sampleProgram.type,
            courseCount: testData.sampleProgram.courses
              ? testData.sampleProgram.courses.length
              : 0,
          }
        : null,
    };

    res.json({
      success: true,
      message: "All models working correctly",
      data: cleanResponse,
    });
  } catch (error) {
    console.error("Model test error:", error);
    res.status(500).json({
      error: true,
      message: "Model test failed",
      details: error.message,
    });
  }
});

module.exports = router;
