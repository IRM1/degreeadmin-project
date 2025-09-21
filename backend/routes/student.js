// Example structure for backend/routes/student.js
const express = require("express");
const router = express.Router();
const { authenticateToken, requireRole } = require("../middleware/auth");
const BusinessLogic = require("../utils/businessLogic");
const { User, UserProgram } = require("../models");
const { Course, Program, Prerequisite } = require("../models");
const { Schedule } = require("../models");

// GET /api/student/profile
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
router.get(
  "/schedule",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const studentId = req.user.id;

      const schedules = await Schedule.findAll({
        where: { studentId },
        include: [
          {
            model: Course,
            as: "course",
            attributes: ["id", "code", "name", "credits"],
          },
        ],
        order: [
          ["year", "ASC"],
          ["semester", "ASC"],
        ],
      });

      res.json(schedules);
    } catch (error) {
      console.error("Error fetching schedule:", error);
      res.status(500).json({ error: "Failed to fetch schedule" });
    }
  }
);

// POST /api/student/programs/request
router.post(
  "/programs/request",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const { programId, requestType } = req.body; // Id (lower case D)
      console.log("Request received: ", { programId, requestType });

      // If programId OR requestType do NOT exist
      if (!programId || !requestType) {
        return res
          .status(400)
          .json({ error: "Missing programId or requestType" });
      }

      // Finding the program
      const program = await Program.findByPk(programId);
      if (!program) {
        return res.status(404).json({ error: "Program not found" });
      }

      // Create the approval request
      const studentId = req.user.id;

      // For now, only returning success - approval system will be integrated later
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
      res
        .status(500)
        .json({ error: "Failed to fetch programs, from student.js" });
    }
  }
);

// POST /api/student/schedule/generate
router.post(
  "/schedule/generate",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const studentId = req.user.id;
      const options = req.body.options || {};

      console.log(`Generating optimal schedule for student ${studentId} with options:`, options);

      const optimalSchedule = await BusinessLogic.generateOptimalSchedule(studentId, options);

      res.json({
        success: true,
        data: optimalSchedule,
        message: "Optimal schedule generated successfully"
      });
    } catch (error) {
      console.error("Error generating optimal schedule:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to generate optimal schedule"
      });
    }
  }
);

// POST /api/student/schedule/validate
router.post(
  "/schedule/validate",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const studentId = req.user.id;
      const { courseSchedule } = req.body;

      if (!courseSchedule || !Array.isArray(courseSchedule)) {
        return res.status(400).json({
          success: false,
          error: "courseSchedule array is required"
        });
      }

      console.log(`Validating schedule for student ${studentId}`);

      const validation = await BusinessLogic.validateCourseSchedule(studentId, courseSchedule);

      res.json({
        success: true,
        data: validation,
        message: "Schedule validation completed"
      });
    } catch (error) {
      console.error("Error validating schedule:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to validate schedule"
      });
    }
  }
);

// POST /api/student/recommendations
router.post(
  "/recommendations",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const studentId = req.user.id;
      const options = req.body.options || {};

      console.log(`Generating course recommendations for student ${studentId} with options:`, options);

      const recommendations = await BusinessLogic.generateCourseRecommendations(studentId, options);

      res.json({
        success: true,
        data: recommendations,
        message: "Course recommendations generated successfully"
      });
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to generate course recommendations"
      });
    }
  }
);

// POST /api/student/schedule
router.post(
  "/schedule",
  authenticateToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const { action, courseId, semester, year } = req.body;
      const studentId = req.user.id;

      if (action === "add") {
        const newSchedule = await Schedule.create({
          studentId,
          courseId,
          semester,
          year,
          status: "planned",
        });
        res.json({ success: true, data: newSchedule });
      } else if (action === "remove") {
        const deleted = await Schedule.destroy({
          where: { studentId, courseId, semester, year },
        });
        res.json({ success: true, message: "Course removed" });
      } else {
        res.status(400).json({ error: "Invalid action" });
      }
    } catch (error) {
      console.error("Error updating schedule:", error);
      res.status(500).json({ error: "Failed to update schedule" });
    }
  }
);

module.exports = router;
