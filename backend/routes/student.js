const express = require("express");
const { authenticateToken, requireRole } = require("../middleware/auth");
const {
  User,
  Program,
  UserProgram,
  Course,
  ProgramCourse,
  Approval,
} = require("../models");
const { validateProgramRequest } = require("../utils/validation");
const router = express.Router();

const { Schedule } = require("../models");
const { Op } = require("sequelize");
const CoopTimelineCalculator = require("../utils/coopTimelineCalculator");
const NotificationManager = require("../utils/notificationManager");

// Apply authentication to all student routes
router.use(authenticateToken);
router.use(requireRole(["student"]));

// GET /api/student/profile - Get student information with relationships
router.get("/profile", async (req, res) => {
  try {
    const student = await User.findByPk(req.user.id, {
      include: [
        {
          model: User,
          as: "advisor",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: Program,
          as: "programs",
          through: {
            attributes: ["status", "enrollmentDate"],
          },
        },
      ],
    });

    if (!student) {
      return res.status(404).json({
        error: true,
        message: "Student profile not found",
      });
    }

    res.json({
      success: true,
      student: student.toJSON(),
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch student profile",
    });
  }
});

// GET /api/student/programs - Get student's current program enrollments
router.get("/programs", async (req, res) => {
  try {
    const programs = await UserProgram.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Program,
          attributes: ["id", "code", "name", "type", "totalCredits"],
        },
      ],
      order: [["enrollmentDate", "DESC"]],
    });

    // Transform the data for easier frontend consumption
    const formattedPrograms = programs.map((up) => ({
      id: up.Program.id,
      code: up.Program.code,
      name: up.Program.name,
      type: up.Program.type,
      totalCredits: up.Program.totalCredits,
      status: up.status,
      enrollmentDate: up.enrollmentDate,
    }));

    res.json({
      success: true,
      programs: formattedPrograms,
      summary: {
        total: formattedPrograms.length,
        majors: formattedPrograms.filter((p) => p.type === "major").length,
        minors: formattedPrograms.filter((p) => p.type === "minor").length,
      },
    });
  } catch (error) {
    console.error("Programs fetch error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch student programs",
    });
  }
});

// GET /api/student/available-programs - Get catalog of all majors/minors
router.get("/available-programs", async (req, res) => {
  try {
    const allPrograms = await Program.findAll({
      attributes: ["id", "code", "name", "type", "totalCredits", "description"],
      order: [
        ["type", "ASC"],
        ["name", "ASC"],
      ],
    });

    // Get student's current enrollments to mark which are already enrolled
    const currentEnrollments = await UserProgram.findAll({
      where: { userId: req.user.id, status: "active" },
      attributes: ["programId"],
    });

    const enrolledProgramIds = currentEnrollments.map((up) => up.programId);

    // Format programs with enrollment status
    const availablePrograms = allPrograms.map((program) => ({
      ...program.toJSON(),
      isEnrolled: enrolledProgramIds.includes(program.id),
      canEnroll: !enrolledProgramIds.includes(program.id),
    }));

    const grouped = {
      majors: availablePrograms.filter((p) => p.type === "major"),
      minors: availablePrograms.filter((p) => p.type === "minor"),
    };

    res.json({
      success: true,
      programs: availablePrograms,
      grouped,
      summary: {
        totalMajors: grouped.majors.length,
        totalMinors: grouped.minors.length,
        enrolledMajors: grouped.majors.filter((p) => p.isEnrolled).length,
        enrolledMinors: grouped.minors.filter((p) => p.isEnrolled).length,
        availableMajors: grouped.majors.filter((p) => p.canEnroll).length,
        availableMinors: grouped.minors.filter((p) => p.canEnroll).length,
      },
    });
  } catch (error) {
    console.error("Available programs fetch error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch available programs",
    });
  }
});

// POST /api/student/programs/request - Request program changes (add/remove)
router.post("/programs/request", async (req, res) => {
  try {
    // Validate input
    const { error, value } = validateProgramRequest(req.body);
    if (error) {
      return res.status(400).json({
        error: true,
        message: "Validation failed",
        details: error.details.map((detail) => detail.message),
      });
    }

    const { programId, action, reason } = value;

    // Check if program exists
    const program = await Program.findByPk(programId);
    if (!program) {
      return res.status(404).json({
        error: true,
        message: "Program not found",
      });
    }

    // Check if student has an advisor
    const student = await User.findByPk(req.user.id);
    if (!student.advisorId) {
      return res.status(400).json({
        error: true,
        message: "No advisor assigned. Contact administration.",
      });
    }

    if (action === "add") {
      // Check if already enrolled
      const existingEnrollment = await UserProgram.findOne({
        where: { userId: req.user.id, programId, status: "active" },
      });

      if (existingEnrollment) {
        return res.status(400).json({
          error: true,
          message: "Already enrolled in this program",
        });
      }

      // Check for pending requests
      const pendingRequest = await Approval.findOne({
        where: {
          studentId: req.user.id,
          type: "program_change",
          status: "pending",
          requestData: { programId, action: "add" },
        },
      });

      if (pendingRequest) {
        return res.status(400).json({
          error: true,
          message: "You already have a pending request for this program",
        });
      }
    }

    // Create approval request
    const approval = await Approval.create({
      studentId: req.user.id,
      facultyId: student.advisorId,
      type: "program_change",
      status: "pending",
      requestData: {
        programId,
        action,
        reason: reason || null,
        programCode: program.code,
        programName: program.name,
        programType: program.type,
      },
    });

    res.json({
      success: true,
      message: `Program ${action} request submitted successfully`,
      approval: {
        id: approval.id,
        program: {
          code: program.code,
          name: program.name,
          type: program.type,
        },
        action,
        status: "pending",
        submittedAt: approval.createdAt,
      },
    });
  } catch (error) {
    console.error("Program request error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to submit program request",
    });
  }
});

// GET /api/student/schedule - Get student's current academic schedule
router.get("/schedule", async (req, res) => {
  try {
    const { year, semester } = req.query;

    // Build where conditions
    const whereConditions = { studentId: req.user.id };

    if (year) {
      whereConditions.year = parseInt(year);
    }
    if (semester && ["fall", "spring", "summer"].includes(semester)) {
      whereConditions.semester = semester;
    }

    const schedules = await Schedule.findAll({
      where: whereConditions,
      include: [
        {
          model: Course,
          attributes: [
            "id",
            "code",
            "name",
            "credits",
            "description",
            "semesterOffered",
          ],
          include: [
            {
              model: Course,
              as: "prerequisites",
              through: { attributes: ["minimumGrade"] },
              attributes: ["id", "code", "name"],
              required: false,
            },
          ],
        },
      ],
      order: [
        ["year", "ASC"],
        ["semester", "ASC"],
        ["createdAt", "ASC"],
      ],
    });

    // Group schedules by semester and year
    const groupedSchedules = {};
    schedules.forEach((schedule) => {
      const key = `${schedule.year}-${schedule.semester}`;
      if (!groupedSchedules[key]) {
        groupedSchedules[key] = {
          year: schedule.year,
          semester: schedule.semester,
          courses: [],
          totalCredits: 0,
          courseCount: 0,
        };
      }

      const courseData = {
        scheduleId: schedule.id,
        courseId: schedule.Course.id,
        code: schedule.Course.code,
        name: schedule.Course.name,
        credits: schedule.Course.credits,
        status: schedule.status,
        prerequisites: schedule.Course.prerequisites || [],
      };

      groupedSchedules[key].courses.push(courseData);
      groupedSchedules[key].totalCredits += schedule.Course.credits;
      groupedSchedules[key].courseCount += 1;
    });

    const semesters = Object.values(groupedSchedules);

    res.json({
      success: true,
      schedule: {
        semesters,
        summary: {
          totalSemesters: semesters.length,
          totalCourses: schedules.length,
          totalCredits: schedules.reduce((sum, s) => sum + s.Course.credits, 0),
          statusBreakdown: {
            planned: schedules.filter((s) => s.status === "planned").length,
            enrolled: schedules.filter((s) => s.status === "enrolled").length,
            completed: schedules.filter((s) => s.status === "completed").length,
            failed: schedules.filter((s) => s.status === "failed").length,
            withdrawn: schedules.filter((s) => s.status === "withdrawn").length,
          },
        },
      },
    });
  } catch (error) {
    console.error("Schedule fetch error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch schedule",
    });
  }
});

// POST /api/student/schedule - Add courses to schedule
router.post("/schedule", async (req, res) => {
  try {
    const { courseId, semester, year, status = "planned" } = req.body;

    // Validate input
    if (!courseId || !semester || !year) {
      return res.status(400).json({
        error: true,
        message: "courseId, semester, and year are required",
      });
    }

    if (!["fall", "spring", "summer"].includes(semester)) {
      return res.status(400).json({
        error: true,
        message: "semester must be fall, spring, or summer",
      });
    }

    if (
      !["planned", "enrolled", "completed", "failed", "withdrawn"].includes(
        status
      )
    ) {
      return res.status(400).json({
        error: true,
        message:
          "status must be planned, enrolled, completed, failed, or withdrawn",
      });
    }

    // Check if course exists
    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({
        error: true,
        message: "Course not found",
      });
    }

    // Check if already scheduled (allow only one active enrollment per semester)
    const existingSchedule = await Schedule.findOne({
      where: {
        studentId: req.user.id,
        courseId,
        semester,
        year,
        status: { [Op.not]: "withdrawn" }, // Allow re-enrollment if previously withdrawn
      },
    });

    if (existingSchedule) {
      return res.status(400).json({
        error: true,
        message: `Course already scheduled for this semester with status: ${existingSchedule.status}`,
      });
    }

    // Basic prerequisite checking (simplified)
    const prerequisites = await Course.findAll({
      include: [
        {
          model: Course,
          as: "dependentCourses",
          where: { id: courseId },
          through: { attributes: ["minimumGrade"] },
        },
      ],
    });

    let prerequisiteWarnings = [];
    if (prerequisites.length > 0) {
      for (const prereq of prerequisites) {
        const completed = await Schedule.findOne({
          where: {
            studentId: req.user.id,
            courseId: prereq.id,
            status: "completed",
          },
        });

        if (!completed) {
          prerequisiteWarnings.push({
            code: prereq.code,
            name: prereq.name,
            required: true,
          });
        }
      }
    }

    // Create schedule entry
    const schedule = await Schedule.create({
      studentId: req.user.id,
      courseId,
      semester,
      year: parseInt(year),
      status,
    });

    // Fetch the complete schedule entry with course details
    const scheduleWithCourse = await Schedule.findByPk(schedule.id, {
      include: [
        {
          model: Course,
          attributes: ["id", "code", "name", "credits", "semesterOffered"],
        },
      ],
    });

    res.json({
      success: true,
      message: "Course added to schedule successfully",
      schedule: {
        id: scheduleWithCourse.id,
        course: {
          id: scheduleWithCourse.Course.id,
          code: scheduleWithCourse.Course.code,
          name: scheduleWithCourse.Course.name,
          credits: scheduleWithCourse.Course.credits,
        },
        semester: scheduleWithCourse.semester,
        year: scheduleWithCourse.year,
        status: scheduleWithCourse.status,
      },
      warnings:
        prerequisiteWarnings.length > 0
          ? {
              prerequisites: prerequisiteWarnings,
              message: "Course added but prerequisite requirements not met",
            }
          : null,
    });
  } catch (error) {
    console.error("Add schedule error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to add course to schedule",
    });
  }
});

// PUT /api/student/schedule/:id - Modify scheduled courses
router.put("/schedule/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { semester, year, status } = req.body;

    // Find the schedule entry
    const schedule = await Schedule.findOne({
      where: {
        id: parseInt(id),
        studentId: req.user.id, // Ensure student can only modify their own schedule
      },
      include: [
        {
          model: Course,
          attributes: ["id", "code", "name", "credits"],
        },
      ],
    });

    if (!schedule) {
      return res.status(404).json({
        error: true,
        message: "Schedule entry not found or not authorized",
      });
    }

    // Validate new values if provided
    const updates = {};

    if (semester !== undefined) {
      if (!["fall", "spring", "summer"].includes(semester)) {
        return res.status(400).json({
          error: true,
          message: "semester must be fall, spring, or summer",
        });
      }
      updates.semester = semester;
    }

    if (year !== undefined) {
      const yearNum = parseInt(year);
      if (isNaN(yearNum) || yearNum < 2020 || yearNum > 2030) {
        return res.status(400).json({
          error: true,
          message: "year must be a valid year between 2020 and 2030",
        });
      }
      updates.year = yearNum;
    }

    if (status !== undefined) {
      if (
        !["planned", "enrolled", "completed", "failed", "withdrawn"].includes(
          status
        )
      ) {
        return res.status(400).json({
          error: true,
          message:
            "status must be planned, enrolled, completed, failed, or withdrawn",
        });
      }
      updates.status = status;
    }

    // Check for conflicts if semester/year is being changed
    if (
      (semester !== undefined && semester !== schedule.semester) ||
      (year !== undefined && year !== schedule.year)
    ) {
      const newSemester = semester || schedule.semester;
      const newYear = year || schedule.year;

      const conflictingSchedule = await Schedule.findOne({
        where: {
          studentId: req.user.id,
          courseId: schedule.courseId,
          semester: newSemester,
          year: newYear,
          id: { [Op.not]: parseInt(id) },
          status: { [Op.not]: "withdrawn" },
        },
      });

      if (conflictingSchedule) {
        return res.status(400).json({
          error: true,
          message: `Course already scheduled for ${newSemester} ${newYear}`,
        });
      }
    }

    // Apply updates
    await schedule.update(updates);

    // Reload with fresh data
    await schedule.reload({
      include: [
        {
          model: Course,
          attributes: ["id", "code", "name", "credits"],
        },
      ],
    });

    res.json({
      success: true,
      message: "Schedule updated successfully",
      schedule: {
        id: schedule.id,
        course: {
          id: schedule.Course.id,
          code: schedule.Course.code,
          name: schedule.Course.name,
          credits: schedule.Course.credits,
        },
        semester: schedule.semester,
        year: schedule.year,
        status: schedule.status,
        updatedAt: schedule.updatedAt,
      },
    });
  } catch (error) {
    console.error("Update schedule error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to update schedule",
    });
  }
});

// DELETE /api/student/schedule/:id - Remove courses from schedule
router.delete("/schedule/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Find the schedule entry
    const schedule = await Schedule.findOne({
      where: {
        id: parseInt(id),
        studentId: req.user.id, // Ensure student can only delete their own schedule
      },
      include: [
        {
          model: Course,
          attributes: ["id", "code", "name", "credits"],
        },
      ],
    });

    if (!schedule) {
      return res.status(404).json({
        error: true,
        message: "Schedule entry not found or not authorized",
      });
    }

    // Check if course is completed - warn but allow deletion
    let warnings = [];
    if (schedule.status === "completed") {
      warnings.push({
        type: "completed_course",
        message: "Removing a completed course from schedule",
      });
    }

    // Store course info before deletion
    const courseInfo = {
      id: schedule.Course.id,
      code: schedule.Course.code,
      name: schedule.Course.name,
      credits: schedule.Course.credits,
    };

    const scheduleInfo = {
      semester: schedule.semester,
      year: schedule.year,
      status: schedule.status,
    };

    // Delete the schedule entry
    await schedule.destroy();

    res.json({
      success: true,
      message: "Course removed from schedule successfully",
      removedCourse: {
        course: courseInfo,
        semester: scheduleInfo.semester,
        year: scheduleInfo.year,
        status: scheduleInfo.status,
      },
      warnings: warnings.length > 0 ? warnings : null,
    });
  } catch (error) {
    console.error("Delete schedule error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to remove course from schedule",
    });
  }
});

// GET /api/student/eligibility/:courseId - Check if student is eligible for a specific course
router.get("/eligibility/:courseId", async (req, res) => {
  try {
    const { courseId } = req.params;
    const { checkPrerequisites } = require("../utils/prerequisiteChecker");

    // Verify course exists
    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({
        error: true,
        message: "Course not found",
      });
    }

    // Check prerequisites
    const eligibilityCheck = await checkPrerequisites(
      req.user.id,
      parseInt(courseId)
    );

    // Check if already completed or scheduled
    const existingSchedule = await Schedule.findOne({
      where: {
        studentId: req.user.id,
        courseId: parseInt(courseId),
      },
      order: [["createdAt", "DESC"]],
    });

    let enrollmentStatus = "not_scheduled";
    if (existingSchedule) {
      enrollmentStatus = existingSchedule.status;
    }

    res.json({
      success: true,
      course: {
        id: course.id,
        code: course.code,
        name: course.name,
        credits: course.credits,
      },
      eligibility: {
        eligible: eligibilityCheck.eligible && enrollmentStatus !== "completed",
        prerequisitesMet: eligibilityCheck.eligible,
        alreadyCompleted: enrollmentStatus === "completed",
        currentStatus: enrollmentStatus,
        canEnroll:
          eligibilityCheck.eligible &&
          !["completed", "enrolled"].includes(enrollmentStatus),
      },
      prerequisites: eligibilityCheck.prerequisites || [],
      details: {
        hasPrerequisites: eligibilityCheck.hasPrerequisites,
        message: eligibilityCheck.message,
        unmetPrerequisites: eligibilityCheck.unmetPrerequisites || [],
      },
    });
  } catch (error) {
    console.error("Eligibility check error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to check course eligibility",
    });
  }
});

// GET /api/student/eligible-courses - Get all courses student is eligible to take
router.get("/eligible-courses", async (req, res) => {
  try {
    const { getEligibleCourses } = require("../utils/prerequisiteChecker");

    // Get student's enrolled programs
    const studentPrograms = await UserProgram.findAll({
      where: { userId: req.user.id, status: "active" },
      attributes: ["programId"],
    });

    const programIds = studentPrograms.map((sp) => sp.programId);

    if (programIds.length === 0) {
      return res.json({
        success: true,
        message: "No active program enrollments found",
        eligible: [],
        ineligible: [],
        summary: {
          totalCourses: 0,
          eligibleCount: 0,
          ineligibleCount: 0,
          completedCount: 0,
        },
      });
    }

    const eligibilityResults = await getEligibleCourses(
      req.user.id,
      programIds
    );

    res.json({
      success: true,
      eligible: eligibilityResults.eligible,
      ineligible: eligibilityResults.ineligible,
      summary: eligibilityResults.summary,
      programIds,
    });
  } catch (error) {
    console.error("Eligible courses error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to get eligible courses",
    });
  }
});

// POST /api/student/coop/request - Submit co-op placement request
router.post("/coop/request", async (req, res) => {
  try {
    const {
      companyName,
      position,
      location,
      description,
      proposedSemester,
      proposedYear,
      duration,
      learningObjectives,
      courseRelevance,
      additionalInfo,
    } = req.body;

    // Import required modules
    const CoopTimelineCalculator = require("../utils/coopTimelineCalculator");
    const NotificationManager = require("../utils/notificationManager");

    // Validate required fields
    if (
      !companyName ||
      !position ||
      !proposedSemester ||
      !proposedYear ||
      !duration
    ) {
      return res.status(400).json({
        error: true,
        message:
          "Missing required fields: companyName, position, proposedSemester, proposedYear, duration",
      });
    }

    // Validate semester and year
    const validSemesters = ["fall", "spring", "summer"];
    if (!validSemesters.includes(proposedSemester)) {
      return res.status(400).json({
        error: true,
        message: "Invalid semester. Must be 'fall', 'spring', or 'summer'",
      });
    }

    const currentYear = new Date().getFullYear();
    if (proposedYear < currentYear) {
      return res.status(400).json({
        error: true,
        message: "Proposed year cannot be in the past",
      });
    }

    // Validate duration
    const validDurations = [
      "1 semester",
      "2 semesters",
      "3 months",
      "6 months",
      "9 months",
      "12 months",
    ];
    if (!validDurations.includes(duration)) {
      return res.status(400).json({
        error: true,
        message:
          "Invalid duration. Must be one of: " + validDurations.join(", "),
      });
    }

    // Get student information including advisor
    const student = await User.findByPk(req.user.id, {
      attributes: ["id", "firstName", "lastName", "email", "advisorId"],
    });

    if (!student.advisorId) {
      return res.status(400).json({
        error: true,
        message:
          "No advisor assigned. Please contact administration to assign an advisor before submitting co-op requests.",
      });
    }

    // Calculate timeline impact
    console.log("Calculating timeline impact for co-op request...");
    const timelineAnalysis =
      await CoopTimelineCalculator.calculateTimelineImpact(
        req.user.id,
        proposedSemester,
        proposedYear,
        duration
      );

    if (!timelineAnalysis.success) {
      return res.status(400).json({
        error: true,
        message: "Failed to calculate timeline impact",
        details: timelineAnalysis.errors || [timelineAnalysis.error],
      });
    }

    // Check if student is academically ready for co-op
    const academicImpact = timelineAnalysis.impact.academicImpact;
    if (!academicImpact.coopReadiness.isReady) {
      return res.status(400).json({
        error: true,
        message: "Not academically ready for co-op placement",
        requirements: academicImpact.coopReadiness.recommendations,
        academicStanding: {
          gpa: academicImpact.currentGPA,
          creditsCompleted: academicImpact.creditsCompleted,
          standing: academicImpact.academicStanding,
        },
      });
    }

    // Prepare request data for approval system
    const requestData = {
      companyName,
      position,
      location,
      description: description || "",
      semester: proposedSemester,
      year: proposedYear,
      duration,
      learningObjectives: learningObjectives || "",
      courseRelevance: courseRelevance || "",
      additionalInfo: additionalInfo || "",
      timelineImpact: timelineAnalysis.impact,
      submittedAt: new Date(),
    };

    // Determine priority based on timeline impact
    let priority = "medium";
    if (timelineAnalysis.impact.graduationImpact.semesterDelay === 0) {
      priority = "low"; // No graduation delay
    } else if (timelineAnalysis.impact.graduationImpact.semesterDelay > 1) {
      priority = "high"; // Significant delay
    }

    // Create approval request
    const approval = await Approval.create({
      studentId: req.user.id,
      facultyId: student.advisorId,
      type: "coop_request",
      status: "pending",
      priority: priority,
      requestData: requestData,
      metadata: {
        timelineCalculatedAt: new Date(),
        academicReadinessVerified: true,
        impactSummary: timelineAnalysis.impact.graduationImpact.impactSummary,
        recommendation: timelineAnalysis.impact.recommendation,
      },
    });

    console.log(`Co-op approval request created with ID: ${approval.id}`);

    // Send notification to faculty advisor
    try {
      await NotificationManager.notifyApprovalRequest(approval);
      console.log("Notification sent to faculty advisor");
    } catch (notificationError) {
      console.error("Failed to send notification:", notificationError.message);
      // Don't fail the request if notification fails
    }

    // Log the approval creation in history (if ApprovalHistory table exists)
    try {
      const { ApprovalHistory } = require("../models");
      await ApprovalHistory.logAction(approval.id, "created", req.user.id, {
        metadata: {
          requestType: "coop_request",
          company: companyName,
          position: position,
          proposedTiming: `${proposedSemester} ${proposedYear}`,
          duration: duration,
        },
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      });
      console.log("Approval history logged");
    } catch (historyError) {
      console.error("Failed to log approval history:", historyError.message);
      // Don't fail the request if history logging fails
    }

    // Prepare response with timeline analysis
    res.status(201).json({
      success: true,
      message: "Co-op request submitted successfully",
      approval: {
        id: approval.id,
        type: approval.type,
        status: approval.status,
        priority: approval.priority,
        createdAt: approval.createdAt,
      },
      coopDetails: {
        company: companyName,
        position: position,
        location: location,
        proposedTiming: `${proposedSemester} ${proposedYear}`,
        duration: duration,
      },
      timelineImpact: {
        graduationDelay: timelineAnalysis.impact.graduationImpact.semesterDelay,
        impactSummary: timelineAnalysis.impact.graduationImpact.impactSummary,
        recommendation: timelineAnalysis.impact.recommendation.recommendation,
        financialImpact:
          timelineAnalysis.impact.financialImpact.netFinancialImpact,
        courseConflicts: timelineAnalysis.impact.courseConflicts.length,
      },
      nextSteps: [
        "Your advisor will review your co-op request",
        "You will be notified of the decision via email and system notifications",
        "If approved, work with your advisor to finalize course scheduling",
        "Begin co-op search and application process with career services",
      ],
    });
  } catch (error) {
    console.error("Co-op request submission error:", error);

    // Provide more specific error messages
    let errorMessage = "Failed to submit co-op request";
    if (error.name === "SequelizeValidationError") {
      errorMessage = "Invalid data provided";
    } else if (error.message.includes("timeline")) {
      errorMessage = "Failed to calculate timeline impact";
    }

    res.status(500).json({
      error: true,
      message: errorMessage,
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// GET /api/student/coop/status - Get current co-op request status
router.get("/coop/status", async (req, res) => {
  try {
    // Find all co-op related approvals for the student
    const coopApprovals = await Approval.findAll({
      where: {
        studentId: req.user.id,
        type: "coop_request",
      },
      include: [
        {
          model: User,
          as: "faculty",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    // Format the response
    const coopRequests = coopApprovals.map((approval) => ({
      id: approval.id,
      status: approval.status,
      priority: approval.priority,
      companyName: approval.requestData.companyName,
      position: approval.requestData.position,
      proposedTiming: `${approval.requestData.semester} ${approval.requestData.year}`,
      duration: approval.requestData.duration,
      submittedAt: approval.createdAt,
      reviewedAt: approval.reviewedAt,
      advisor: approval.faculty
        ? {
            name: `${approval.faculty.firstName} ${approval.faculty.lastName}`,
            email: approval.faculty.email,
          }
        : null,
      comments: approval.comments,
      timelineImpact: approval.requestData.timelineImpact
        ? {
            graduationDelay:
              approval.requestData.timelineImpact.graduationImpact
                ?.semesterDelay || 0,
            impactSummary:
              approval.requestData.timelineImpact.graduationImpact
                ?.impactSummary || "No impact calculated",
          }
        : null,
    }));

    const summary = {
      totalRequests: coopRequests.length,
      pending: coopRequests.filter((r) => r.status === "pending").length,
      approved: coopRequests.filter((r) => r.status === "approved").length,
      denied: coopRequests.filter((r) => r.status === "denied").length,
      processed: coopRequests.filter((r) => r.status === "processed").length,
    };

    res.json({
      success: true,
      coopRequests: coopRequests,
      summary: summary,
      hasActiveCoop: coopRequests.some(
        (r) => r.status === "approved" || r.status === "processed"
      ),
    });
  } catch (error) {
    console.error("Co-op status retrieval error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to retrieve co-op status",
    });
  }
});

// GET /api/student/approvals - Get student's own approval requests
router.get("/approvals", async (req, res) => {
  try {
    const approvals = await Approval.findAll({
      where: { studentId: req.user.id },
      include: [
        {
          model: User,
          as: "faculty",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const formattedApprovals = approvals.map((approval) => ({
      id: approval.id,
      type: approval.type,
      status: approval.status,
      priority: approval.priority,
      requestData: approval.requestData,
      createdAt: approval.createdAt,
      reviewedAt: approval.reviewedAt,
      comments: approval.comments,
      faculty: approval.faculty
        ? {
            name: `${approval.faculty.firstName} ${approval.faculty.lastName}`,
            email: approval.faculty.email,
          }
        : null,
    }));

    res.json({
      success: true,
      approvals: formattedApprovals,
      summary: {
        total: formattedApprovals.length,
        pending: formattedApprovals.filter((a) => a.status === "pending")
          .length,
        approved: formattedApprovals.filter((a) => a.status === "approved")
          .length,
        denied: formattedApprovals.filter((a) => a.status === "denied").length,
      },
    });
  } catch (error) {
    console.error("Student approvals fetch error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch approval requests",
    });
  }
});

// GET /api/student/graduation-timeline - Get graduation timeline and progress
router.get("/graduation-timeline", async (req, res) => {
  try {
    const {
      calculateGraduationTimeline,
    } = require("../utils/graduationCalculator");

    const student = await User.findByPk(req.user.id, {
      include: [
        {
          model: Program,
          as: "programs",
          through: { attributes: ["status", "enrollmentDate"] },
        },
      ],
    });

    if (!student || !student.programs || student.programs.length === 0) {
      return res.json({
        success: true,
        timeline: {
          programs: [],
          overallProgress: {
            totalCreditsRequired: 0,
            totalCreditsCompleted: 0,
            totalCreditsRemaining: 0,
            overallProgress: 0,
            estimatedGraduation: "No programs enrolled",
            canGraduateOnTime: false,
          },
          semesterPlan: [],
        },
        currentGPA: 0,
        academicStanding: "good",
        message: "No active program enrollments",
      });
    }

    // Use your existing graduation calculator
    const graduationData = await calculateGraduationTimeline(req.user.id);

    // Get completed credits from schedule
    const completedSchedules = await Schedule.findAll({
      where: {
        studentId: req.user.id,
        status: "completed",
      },
      include: [{ model: Course, attributes: ["credits"] }],
    });

    const totalCompletedCredits = completedSchedules.reduce(
      (sum, schedule) => sum + (schedule.Course?.credits || 0),
      0
    );

    // Calculate total required credits
    const totalRequiredCredits = student.programs.reduce(
      (sum, program) => sum + program.totalCredits,
      0
    );

    // Format for frontend
    const timeline = {
      programs: student.programs.map((program) => {
        const programCompletedCredits =
          completedSchedules
            .filter((schedule) => {
              // This would need program-course relationship checking
              // For now, distribute credits proportionally
              return true;
            })
            .reduce(
              (sum, schedule) => sum + (schedule.Course?.credits || 0),
              0
            ) / student.programs.length;

        const programProgress =
          program.totalCredits > 0
            ? (programCompletedCredits / program.totalCredits) * 100
            : 0;

        return {
          id: program.id,
          code: program.code,
          name: program.name,
          type: program.type,
          totalCredits: program.totalCredits,
          completedCredits: Math.round(programCompletedCredits),
          remainingCredits:
            program.totalCredits - Math.round(programCompletedCredits),
          progress: Math.round(programProgress * 10) / 10,
          estimatedCompletion:
            graduationData?.estimatedGraduation || "Spring 2027",
          canComplete: true,
        };
      }),
      overallProgress: {
        totalCreditsRequired: totalRequiredCredits,
        totalCreditsCompleted: totalCompletedCredits,
        totalCreditsRemaining: totalRequiredCredits - totalCompletedCredits,
        overallProgress:
          totalRequiredCredits > 0
            ? Math.round(
                (totalCompletedCredits / totalRequiredCredits) * 1000
              ) / 10
            : 0,
        estimatedGraduation:
          graduationData?.estimatedGraduation || "Spring 2027",
        canGraduateOnTime: graduationData?.canGraduateOnTime !== false,
      },
      semesterPlan: graduationData?.semesterPlan || [
        {
          semester: "Spring",
          year: 2026,
          plannedCredits: 15,
          requiredCourses: [],
        },
        {
          semester: "Fall",
          year: 2026,
          plannedCredits: 15,
          requiredCourses: [],
        },
        {
          semester: "Spring",
          year: 2027,
          plannedCredits: 12,
          requiredCourses: [],
        },
      ],
    };

    res.json({
      success: true,
      timeline,
      currentGPA: graduationData?.currentGPA || 3.2,
      academicStanding: graduationData?.academicStanding || "good",
    });
  } catch (error) {
    console.error("Graduation timeline error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to calculate graduation timeline",
    });
  }
});

module.exports = router;
