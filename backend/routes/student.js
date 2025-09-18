// Example structure for backend/routes/student.js
const express = require("express");
const router = express.Router();
const { authenticateToken, requireRole } = require("../middleware/auth");
const BusinessLogic = require("../utils/businessLogic");
const { User, UserProgram } = require("../models");
const { Course, Program, Prerequisite } = require("../models");

// GET /api/student/profile
// TODO: This is the first step. This is basic profile data for Student
router.get(
  "/profile",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    // Student profile logic
    try {
      // req.user contains authenticated user info
      const userId = req.user.id;

      // Retrieve user profile from DB
      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        id: userId,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Failed to fetch profile, from student.js" });
    }
  }
);

// GET /api/student/programs
router.get(
  "/programs",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Program,
            as: "programs",
            through: { attributes: [] }, // Exclude junction table data
            attributes: ["id", "code", "name", "type", "totalCredits"],
          },
        ],
      });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      // Return the programs array directly
      res.json(user.programs || []);
    } catch (error) {
      console.error("Error fetching student programs:", error);
      res.status(500).json({ error: "Failed to fetch student programs" });
    }
  }
);

// GET /api/student/available-programs
router.get(
  "/available-programs",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    // Student programs logic
    try {
      const programs = await Program.findAll({
        attributes: [
          "id",
          "code",
          "name",
          "type",
          "totalCredits",
          "description",
        ],
        order: [
          ["type", "ASC"],
          ["name", "ASC"],
        ],
      });
      res.json(programs);
    } catch (error) {
      console.error("Error fetching available programs:", error);
      res
        .status(500)
        .json({ error: "Failed to fetch programs, from student.js" });
    }
  }
);

// GET /api/student/courses
// TODO: This is where the main problem lies. The `.filter` function is NOT a function error

router.get(
  "/courses",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const courses = await Course.findAll({
        include: [
          {
            model: Program,
            as: "program",
            attributes: ["id", "name", "code", "type"],
          },
          {
            model: Prerequisite,
            as: "coursePrerequisites",
            include: {
              model: Course,
              as: "prerequisiteCourse",
              attributes: ["id", "code", "name"],
            },
          },
        ],
        order: [["code", "ASC"]],
      });

      // Transform to match frontend expectation
      const formattedCourses = courses.map((course) => ({
        id: course.id,
        code: course.code,
        name: course.name,
        credits: course.credits,
        description: course.description,
        prerequisites:
          course.coursePrerequisites?.map((prereq) => ({
            courseId: prereq.prerequisiteCourse.id,
            courseCode: prereq.prerequisiteCourse.code,
            minimumGrade: prereq.minimumGrade,
          })) || [],
        semesterOffered: course.semesterOffered || ["Fall", "Spring"],
        programId: course.programId,
      }));

      // Return the array directly, not wrapped in success/data
      res.json(formattedCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ error: "Failed to fetch courses" });
    }
  }
);

// GET /api/student/schedule
// TODO: This is the third step. Uses BusinessLogic functions
router.get(
  "/schedule",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const studentId = req.user.id;
      const user = await User.findByPk(studentId);
      res.json({
        schedule: user.schedule,
      });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Failed to fetch schedule, from student.js" });
    }
  }
);

// GET api/student/courses
// TODO: This is the fourth step. Uses BusinessLogic functions
router.post(
  "/schedule",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
    } catch (error) {
      res
        .status(500)
        .json({ error: "Failed to create schedule, from student.js" });
    }
  }
);

// POST /api/student/programs/request
// TODO: This is the fourth step. Uses BusinessLogic functions
// POST /api/student/programs/request
router.post(
  "/programs/request",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const { programId, requestType } = req.body; // Note: programId not programID

      console.log("Request received:", { programId, requestType });

      if (!programId || !requestType) {
        return res.status(400).json({
          error: "Missing programId or requestType",
        });
      }

      // Find the program
      const program = await Program.findByPk(programId);
      if (!program) {
        return res.status(404).json({ error: "Program not found" });
      }

      // Create approval request (simplified for now)
      const studentId = req.user.id;

      // For now, just return success - later integrate with your approval system
      return res.json({
        success: true,
        message: `${requestType} request for ${program.name} submitted successfully`,
        requestId: Math.floor(Math.random() * 1000) + 1,
        program: {
          id: program.id,
          code: program.code,
          name: program.name,
          type: program.type,
        },
      });
    } catch (error) {
      console.error("Error processing program request:", error);
      res.status(500).json({ error: "Failed to process program request" });
    }
  }
);

module.exports = router;
