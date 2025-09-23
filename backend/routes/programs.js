const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { Program, Course, ProgramCourse, Prerequisite } = require("../models");
const router = express.Router();

// Apply authentication to all program routes
router.use(authenticateToken);

// GET /api/programs/:id/courses - Get courses for specific program
router.get("/:id/courses", async (req, res) => {
  try {
    const { id } = req.params;

    // First verify the program exists
    const program = await Program.findByPk(id);
    if (!program) {
      return res.status(404).json({
        error: true,
        message: "Program not found",
      });
    }

    // Get program-course relationships
    const programCourses = await ProgramCourse.findAll({
      where: { programId: id },
      include: [
        {
          model: Course,
          include: [
            {
              model: Course,
              as: "prerequisites",
              through: {
                attributes: ["minimumGrade"],
              },
              attributes: ["id", "code", "name", "credits"],
              required: false,
            },
          ],
        },
      ],
    });

    // Format the response
    const formattedCourses = programCourses.map((pc) => {
      const course = pc.Course;
      const courseData = course.toJSON();

      return {
        id: courseData.id,
        code: courseData.code,
        name: courseData.name,
        credits: courseData.credits,
        description: courseData.description,
        semesterOffered: courseData.semesterOffered,
        prerequisites: courseData.prerequisites
          ? courseData.prerequisites.map((prereq) => ({
              id: prereq.id,
              code: prereq.code,
              name: prereq.name,
              credits: prereq.credits,
              minimumGrade: prereq.Prerequisite?.minimumGrade || "D",
            }))
          : [],
        prerequisiteCount: courseData.prerequisites
          ? courseData.prerequisites.length
          : 0,
      };
    });

    // Sort courses by code
    formattedCourses.sort((a, b) => a.code.localeCompare(b.code));

    // Calculate program statistics
    const totalCredits = formattedCourses.reduce(
      (sum, course) => sum + course.credits,
      0
    );
    const coursesWithPrereqs = formattedCourses.filter(
      (c) => c.prerequisiteCount > 0
    );

    res.json({
      success: true,
      program: {
        id: program.id,
        code: program.code,
        name: program.name,
        type: program.type,
        totalCredits: program.totalCredits,
      },
      courses: formattedCourses,
      summary: {
        courseCount: formattedCourses.length,
        totalCourseCredits: totalCredits,
        coursesWithPrerequisites: coursesWithPrereqs.length,
        foundationalCourses: formattedCourses.filter(
          (c) => c.prerequisiteCount === 0
        ).length,
        advancedCourses: coursesWithPrereqs.length,
        creditDistribution: {
          threeCredits: formattedCourses.filter((c) => c.credits === 3).length,
          fourCredits: formattedCourses.filter((c) => c.credits === 4).length,
        },
      },
    });
  } catch (error) {
    console.error("Program courses fetch error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch program courses",
      details: error.message,
    });
  }
});

module.exports = router;
