const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const {
  Course,
  Program,
  ProgramCourse,
  Prerequisite,
  User,
} = require("../models");
const { Op } = require("sequelize");
const router = express.Router();

// Apply authentication to all course routes
router.use(authenticateToken);

// GET /api/courses - Complete course catalog with prerequisites
router.get("/", async (req, res) => {
  try {
    const courses = await Course.findAll({
      include: [
        {
          model: Course,
          as: "prerequisites",
          through: {
            attributes: ["minimumGrade"],
          },
          attributes: ["id", "code", "name", "credits"],
        },
        {
          model: Program,
          through: ProgramCourse,
          as: "programs",
          attributes: ["id", "code", "name", "type"],
        },
      ],
      order: [["code", "ASC"]],
    });

    // Format the response for easier frontend consumption
    const formattedCourses = courses.map((course) => {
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
        programs: courseData.programs
          ? courseData.programs.map((program) => ({
              id: program.id,
              code: program.code,
              name: program.name,
              type: program.type,
            }))
          : [],
        prerequisiteCount: courseData.prerequisites
          ? courseData.prerequisites.length
          : 0,
        programCount: courseData.programs ? courseData.programs.length : 0,
      };
    });

    res.json({
      success: true,
      courses: formattedCourses,
      summary: {
        totalCourses: formattedCourses.length,
        coursesWithPrerequisites: formattedCourses.filter(
          (c) => c.prerequisiteCount > 0
        ).length,
        coursesInMultiplePrograms: formattedCourses.filter(
          (c) => c.programCount > 1
        ).length,
        semesterOffering: {
          fall: formattedCourses.filter(
            (c) => c.semesterOffered === "fall" || c.semesterOffered === "both"
          ).length,
          spring: formattedCourses.filter(
            (c) =>
              c.semesterOffered === "spring" || c.semesterOffered === "both"
          ).length,
          both: formattedCourses.filter((c) => c.semesterOffered === "both")
            .length,
        },
      },
    });
  } catch (error) {
    console.error("Course catalog fetch error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch course catalog",
    });
  }
});

// GET /api/courses/search - Basic search functionality
router.get("/search", async (req, res) => {
  try {
    const {
      q, // search query
      program, // filter by program code
      credits, // filter by credit count
      semester, // filter by semester offered
      hasPrereq, // filter by prerequisite existence
    } = req.query;

    // Build search conditions
    const whereConditions = {};
    const includeConditions = [
      {
        model: Course,
        as: "prerequisites",
        through: { attributes: ["minimumGrade"] },
        attributes: ["id", "code", "name", "credits"],
        required: false,
      },
      {
        model: Program,
        through: ProgramCourse,
        as: "programs",
        attributes: ["id", "code", "name", "type"],
        required: false,
      },
    ];

    // Text search in course code, name, or description
    if (q) {
      whereConditions[Op.or] = [
        { code: { [Op.iLike]: `%${q}%` } },
        { name: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } },
      ];
    }

    // Credit filter
    if (credits) {
      whereConditions.credits = parseInt(credits);
    }

    // Semester filter
    if (semester && ["fall", "spring", "both"].includes(semester)) {
      if (semester === "both") {
        whereConditions.semesterOffered = "both";
      } else {
        whereConditions[Op.or] = [
          { semesterOffered: semester },
          { semesterOffered: "both" },
        ];
      }
    }

    // Program filter - modify include to filter by program
    if (program) {
      includeConditions[1].where = { code: program.toUpperCase() };
      includeConditions[1].required = true;
    }

    const courses = await Course.findAll({
      where: whereConditions,
      include: includeConditions,
      order: [["code", "ASC"]],
    });

    // Filter by prerequisite existence if requested
    let filteredCourses = courses;
    if (hasPrereq !== undefined) {
      const hasPrereqBool = hasPrereq === "true";
      filteredCourses = courses.filter((course) => {
        const hasPrerequisites =
          course.prerequisites && course.prerequisites.length > 0;
        return hasPrereqBool ? hasPrerequisites : !hasPrerequisites;
      });
    }

    // Format response
    const formattedCourses = filteredCourses.map((course) => {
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
              minimumGrade: prereq.Prerequisite?.minimumGrade || "D",
            }))
          : [],
        programs: courseData.programs
          ? courseData.programs.map((program) => ({
              id: program.id,
              code: program.code,
              name: program.name,
              type: program.type,
            }))
          : [],
      };
    });

    res.json({
      success: true,
      courses: formattedCourses,
      searchCriteria: { q, program, credits, semester, hasPrereq },
      summary: {
        totalResults: formattedCourses.length,
        searchPerformed: !!(
          q ||
          program ||
          credits ||
          semester ||
          hasPrereq !== undefined
        ),
      },
    });
  } catch (error) {
    console.error("Course search error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to search courses",
    });
  }
});

// GET /api/courses/:id - Detailed course information
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findByPk(id, {
      include: [
        {
          model: Course,
          as: "prerequisites",
          through: {
            attributes: ["minimumGrade"],
          },
          attributes: ["id", "code", "name", "credits", "description"],
        },
        {
          model: Course,
          as: "dependentCourses", // Courses that require this course
          through: {
            attributes: ["minimumGrade"],
          },
          attributes: ["id", "code", "name", "credits"],
        },
        {
          model: Program,
          through: ProgramCourse,
          as: "programs",
          attributes: ["id", "code", "name", "type", "totalCredits"],
        },
      ],
    });

    if (!course) {
      return res.status(404).json({
        error: true,
        message: "Course not found",
      });
    }

    // Check if current user (student) has completed this course
    let userStatus = null;
    if (req.user.role === "student") {
      const { Schedule } = require("../models");
      const studentSchedule = await Schedule.findOne({
        where: {
          studentId: req.user.id,
          courseId: id,
          status: "completed",
        },
      });
      userStatus = {
        hasCompleted: !!studentSchedule,
        canEnroll: true, // We'll enhance this with prerequisite checking later
      };
    }

    const courseData = course.toJSON();

    // Format detailed response
    const detailedCourse = {
      id: courseData.id,
      code: courseData.code,
      name: courseData.name,
      credits: courseData.credits,
      description: courseData.description || "No description available",
      semesterOffered: courseData.semesterOffered,

      prerequisites: courseData.prerequisites
        ? courseData.prerequisites.map((prereq) => ({
            id: prereq.id,
            code: prereq.code,
            name: prereq.name,
            credits: prereq.credits,
            description: prereq.description,
            minimumGrade: prereq.Prerequisite?.minimumGrade || "D",
          }))
        : [],

      dependentCourses: courseData.dependentCourses
        ? courseData.dependentCourses.map((dependent) => ({
            id: dependent.id,
            code: dependent.code,
            name: dependent.name,
            credits: dependent.credits,
            minimumGrade: dependent.Prerequisite?.minimumGrade || "D",
          }))
        : [],

      programs: courseData.programs
        ? courseData.programs.map((program) => ({
            id: program.id,
            code: program.code,
            name: program.name,
            type: program.type,
            totalCredits: program.totalCredits,
          }))
        : [],

      userStatus,

      summary: {
        prerequisiteCount: courseData.prerequisites
          ? courseData.prerequisites.length
          : 0,
        dependentCourseCount: courseData.dependentCourses
          ? courseData.dependentCourses.length
          : 0,
        programCount: courseData.programs ? courseData.programs.length : 0,
        isFoundational:
          (courseData.prerequisites ? courseData.prerequisites.length : 0) ===
          0,
        isAdvanced:
          (courseData.dependentCourses
            ? courseData.dependentCourses.length
            : 0) === 0,
      },
    };

    res.json({
      success: true,
      course: detailedCourse,
    });
  } catch (error) {
    console.error("Detailed course fetch error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch course details",
    });
  }
});

module.exports = router;
