const express = require("express");
const { authenticateToken, requireRole } = require("../middleware/auth");
const {
  User,
  Program,
  UserProgram,
  Course,
  Schedule,
  Approval,
  Notification,
} = require("../models");
const { Op } = require("sequelize");
const CoopTimelineCalculator = require("../utils/coopTimelineCalculator");
const NotificationManager = require("../utils/notificationManager");
const ApprovalProcessor = require("../utils/approvalProcessor");

const router = express.Router();

// Apply authentication and faculty role requirement to all routes
router.use(authenticateToken);
router.use(requireRole(["faculty"]));

// GET /api/faculty/advisees - Get faculty's assigned students with their program enrollments
router.get("/advisees", async (req, res) => {
  try {
    // Get students assigned to this faculty member
    const advisees = await User.findAll({
      where: {
        advisorId: req.user.id,
        role: "student",
      },
      attributes: ["id", "username", "firstName", "lastName", "email"],
      include: [
        {
          model: Program,
          as: "programs",
          through: {
            attributes: ["status", "enrollmentDate"],
            where: { status: "active" },
          },
          attributes: ["id", "code", "name", "type", "totalCredits"],
        },
      ],
      order: [
        ["lastName", "ASC"],
        ["firstName", "ASC"],
      ],
    });

    // Get additional progress information for each advisee
    const adviseesWithProgress = await Promise.all(
      advisees.map(async (student) => {
        // Get completed courses count and credits
        const completedSchedules = await Schedule.findAll({
          where: {
            studentId: student.id,
            status: "completed",
          },
          include: [
            {
              model: Course,
              attributes: ["credits"],
            },
          ],
        });

        const completedCredits = completedSchedules.reduce(
          (sum, schedule) => sum + schedule.Course.credits,
          0
        );

        // Get current semester enrollments
        const currentSchedules = await Schedule.findAll({
          where: {
            studentId: student.id,
            status: { [Op.in]: ["planned", "enrolled"] },
            year: 2024, // Current academic year
            semester: { [Op.in]: ["fall", "spring"] },
          },
          include: [
            {
              model: Course,
              attributes: ["code", "name", "credits"],
            },
          ],
        });

        // Calculate program progress
        const programProgress = student.programs.map((program) => {
          const progressPercentage =
            program.totalCredits > 0
              ? Math.round((completedCredits / program.totalCredits) * 100)
              : 0;

          return {
            programId: program.id,
            code: program.code,
            name: program.name,
            type: program.type,
            totalCredits: program.totalCredits,
            completedCredits: Math.min(completedCredits, program.totalCredits),
            progressPercentage: Math.min(progressPercentage, 100),
            status: program.UserProgram.status,
            enrollmentDate: program.UserProgram.enrollmentDate,
          };
        });

        return {
          id: student.id,
          username: student.username,
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          programs: programProgress,
          academicProgress: {
            totalCompletedCredits: completedCredits,
            totalCompletedCourses: completedSchedules.length,
            currentSemesterCourses: currentSchedules.length,
            currentSemesterCredits: currentSchedules.reduce(
              (sum, schedule) => sum + schedule.Course.credits,
              0
            ),
          },
          lastActivity: student.updatedAt,
        };
      })
    );

    res.json({
      success: true,
      advisees: adviseesWithProgress,
      summary: {
        totalAdvisees: adviseesWithProgress.length,
        programBreakdown: {
          majorsOnly: adviseesWithProgress.filter(
            (a) =>
              a.programs.every((p) => p.type === "major") &&
              a.programs.length === 1
          ).length,
          majorsWithMinors: adviseesWithProgress.filter(
            (a) =>
              a.programs.some((p) => p.type === "major") &&
              a.programs.some((p) => p.type === "minor")
          ).length,
          multipleMajors: adviseesWithProgress.filter(
            (a) => a.programs.filter((p) => p.type === "major").length > 1
          ).length,
        },
      },
    });
  } catch (error) {
    console.error("Get advisees error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch advisees",
    });
  }
});

// GET /api/faculty/approvals/pending - Get pending approval requests assigned to this faculty member
router.get("/approvals/pending", async (req, res) => {
  try {
    const pendingApprovals = await Approval.findAll({
      where: {
        facultyId: req.user.id,
        status: "pending",
      },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "username", "firstName", "lastName", "email"],
          include: [
            {
              model: Program,
              as: "programs",
              through: {
                attributes: ["status", "enrollmentDate"],
                where: { status: "active" },
              },
              attributes: ["id", "code", "name", "type"],
            },
          ],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    // Format approval requests with enhanced details
    const formattedApprovals = pendingApprovals.map((approval) => {
      const requestData = approval.requestData || {};

      let formattedRequest = {
        id: approval.id,
        type: approval.type,
        status: approval.status,
        submittedAt: approval.createdAt,
        student: {
          id: approval.student.id,
          username: approval.student.username,
          firstName: approval.student.firstName,
          lastName: approval.student.lastName,
          email: approval.student.email,
          currentPrograms: approval.student.programs.map((p) => ({
            id: p.id,
            code: p.code,
            name: p.name,
            type: p.type,
            status: p.UserProgram.status,
          })),
        },
        requestDetails: {},
      };

      // Format request details based on type
      switch (approval.type) {
        case "program_change":
          formattedRequest.requestDetails = {
            action: requestData.action,
            programId: requestData.programId,
            programCode: requestData.programCode,
            programName: requestData.programName,
            programType: requestData.programType,
            reason: requestData.reason || null,
            description: `${requestData.action === "add" ? "Add" : "Remove"} ${
              requestData.programType
            } program: ${requestData.programCode} - ${requestData.programName}`,
          };
          break;

        case "schedule_change":
          formattedRequest.requestDetails = {
            courses: requestData.courses || [],
            semester: requestData.semester,
            year: requestData.year,
            reason: requestData.reason || null,
            description: `Schedule modification for ${requestData.semester} ${requestData.year}`,
          };
          break;

        case "coop_request":
          formattedRequest.requestDetails = {
            semester: requestData.semester,
            year: requestData.year,
            company: requestData.company || null,
            position: requestData.position || null,
            reason: requestData.reason || null,
            description: `Co-op request for ${requestData.semester} ${requestData.year}`,
          };
          break;

        default:
          formattedRequest.requestDetails = {
            rawData: requestData,
            description: `${approval.type} request`,
          };
      }

      return formattedRequest;
    });

    // Group by request type for summary
    const typeBreakdown = formattedApprovals.reduce((acc, approval) => {
      acc[approval.type] = (acc[approval.type] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      pendingApprovals: formattedApprovals,
      summary: {
        totalPending: formattedApprovals.length,
        typeBreakdown,
        oldestRequest:
          formattedApprovals.length > 0
            ? formattedApprovals[0].submittedAt
            : null,
        newestRequest:
          formattedApprovals.length > 0
            ? formattedApprovals[formattedApprovals.length - 1].submittedAt
            : null,
      },
    });
  } catch (error) {
    console.error("Get pending approvals error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch pending approvals",
    });
  }
});

// POST /api/faculty/approvals/:id/approve - Approve a pending request
router.post("/approvals/:id/approve", async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;

    // Find the approval request and verify it belongs to this faculty member
    const approval = await Approval.findOne({
      where: {
        id: parseInt(id),
        facultyId: req.user.id,
        status: "pending",
      },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "firstName", "lastName", "username"],
        },
      ],
    });

    if (!approval) {
      return res.status(404).json({
        error: true,
        message: "Approval request not found or not authorized",
      });
    }

    // Process the approval based on request type
    const requestData = approval.requestData || {};
    let processResult = { success: true, changes: [] };

    try {
      switch (approval.type) {
        case "program_change":
          if (requestData.action === "add") {
            // Add student to program
            const existingEnrollment = await UserProgram.findOne({
              where: {
                userId: approval.studentId,
                programId: requestData.programId,
                status: "active",
              },
            });

            if (!existingEnrollment) {
              await UserProgram.create({
                userId: approval.studentId,
                programId: requestData.programId,
                status: "active",
                enrollmentDate: new Date(),
              });
              processResult.changes.push(
                `Added to ${requestData.programType}: ${requestData.programCode}`
              );
            } else {
              processResult.changes.push(
                `Already enrolled in ${requestData.programCode} - status confirmed`
              );
            }
          } else if (requestData.action === "remove") {
            // Remove student from program
            const enrollment = await UserProgram.findOne({
              where: {
                userId: approval.studentId,
                programId: requestData.programId,
                status: "active",
              },
            });

            if (enrollment) {
              await enrollment.destroy(); // Actually delete the enrollment
              processResult.changes.push(
                `Removed from ${requestData.programType}: ${requestData.programCode}`
              );
            } else {
              processResult.changes.push(
                `Not currently enrolled in ${requestData.programCode} - no changes needed`
              );
            }
          }
          break;

        case "schedule_change":
          // For schedule changes, we would implement the specific course modifications here
          // This is a simplified version - in practice, you'd process each course change
          processResult.changes.push(
            `Schedule changes approved for ${requestData.semester} ${requestData.year}`
          );
          break;

        case "coop_request":
          // For co-op requests, we would create schedule entries or other tracking
          processResult.changes.push(
            `Co-op approved for ${requestData.semester} ${requestData.year}`
          );
          break;

        default:
          processResult.changes.push(`${approval.type} request processed`);
      }
    } catch (processingError) {
      console.error("Error processing approval:", processingError);
      processResult = {
        success: false,
        error: processingError.message,
        changes: [],
      };
    }

    // Update approval status
    await approval.update({
      status: "approved",
      comments: comments || null,
      reviewedAt: new Date(),
    });

    // Create notification for student
    await Notification.create({
      userId: approval.studentId,
      title: "Request Approved",
      message: `Your ${approval.type.replace(
        "_",
        " "
      )} request has been approved by ${req.user.firstName} ${
        req.user.lastName
      }. ${processResult.changes.join(". ")}${
        comments ? ` Comments: ${comments}` : ""
      }`,
      type: "success",
    });

    res.json({
      success: true,
      message: "Request approved successfully",
      approval: {
        id: approval.id,
        type: approval.type,
        status: "approved",
        student: {
          id: approval.student.id,
          firstName: approval.student.firstName,
          lastName: approval.student.lastName,
          username: approval.student.username,
        },
        reviewedAt: approval.reviewedAt,
        comments: approval.comments,
        processingResult: processResult,
      },
    });
  } catch (error) {
    console.error("Approve request error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to approve request",
    });
  }
});

// POST /api/faculty/approvals/:id/deny - Deny a pending request with reason
router.post("/approvals/:id/deny", async (req, res) => {
  try {
    const { id } = req.params;
    const { comments, reason } = req.body;

    // Validate that a reason/comment is provided
    if (!comments && !reason) {
      return res.status(400).json({
        error: true,
        message: "Comments or reason required when denying a request",
      });
    }

    // Find the approval request and verify it belongs to this faculty member
    const approval = await Approval.findOne({
      where: {
        id: parseInt(id),
        facultyId: req.user.id,
        status: "pending",
      },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "firstName", "lastName", "username"],
        },
      ],
    });

    if (!approval) {
      return res.status(404).json({
        error: true,
        message: "Approval request not found or not authorized",
      });
    }

    const finalComments = comments || reason;

    // Update approval status
    await approval.update({
      status: "denied",
      comments: finalComments,
      reviewedAt: new Date(),
    });

    // Create notification for student
    await Notification.create({
      userId: approval.studentId,
      title: "Request Denied",
      message: `Your ${approval.type.replace(
        "_",
        " "
      )} request has been denied by ${req.user.firstName} ${
        req.user.lastName
      }. Reason: ${finalComments}`,
      type: "error",
    });

    res.json({
      success: true,
      message: "Request denied",
      approval: {
        id: approval.id,
        type: approval.type,
        status: "denied",
        student: {
          id: approval.student.id,
          firstName: approval.student.firstName,
          lastName: approval.student.lastName,
          username: approval.student.username,
        },
        reviewedAt: approval.reviewedAt,
        comments: approval.comments,
        denialReason: finalComments,
      },
    });
  } catch (error) {
    console.error("Deny request error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to deny request",
    });
  }
});

// GET /api/faculty/schedules/:studentId - Get detailed schedule for a specific advisee
router.get("/schedules/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const { year, semester, includeCompleted = true } = req.query;

    // First verify that this student is assigned to this faculty member
    const student = await User.findOne({
      where: {
        id: parseInt(studentId),
        advisorId: req.user.id,
        role: "student",
      },
      attributes: ["id", "username", "firstName", "lastName", "email"],
    });

    if (!student) {
      return res.status(403).json({
        error: true,
        message: "You are not authorized to view this student's schedule",
      });
    }

    // Build where conditions for schedule query
    const whereConditions = { studentId: parseInt(studentId) };

    if (year) {
      whereConditions.year = parseInt(year);
    }
    if (semester && ["fall", "spring", "summer"].includes(semester)) {
      whereConditions.semester = semester;
    }
    if (includeCompleted === "false") {
      whereConditions.status = { [Op.not]: "completed" };
    }

    // Get the student's schedule with course and prerequisite information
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
        ["year", "DESC"],
        ["semester", "ASC"],
        ["createdAt", "ASC"],
      ],
    });

    // Get student's program information for context
    const studentPrograms = await UserProgram.findAll({
      where: { userId: parseInt(studentId), status: "active" },
      include: [
        {
          model: Program,
          attributes: ["id", "code", "name", "type", "totalCredits"],
        },
      ],
    });

    // Group schedules by semester and year
    const groupedSchedules = {};
    const statusSummary = {
      planned: 0,
      enrolled: 0,
      completed: 0,
      dropped: 0,
    };

    schedules.forEach((schedule) => {
      const key = `${schedule.year}-${schedule.semester}`;
      if (!groupedSchedules[key]) {
        groupedSchedules[key] = {
          year: schedule.year,
          semester: schedule.semester,
          courses: [],
          totalCredits: 0,
          courseCount: 0,
          statusBreakdown: {
            planned: 0,
            enrolled: 0,
            completed: 0,
            dropped: 0,
          },
        };
      }

      const courseData = {
        scheduleId: schedule.id,
        courseId: schedule.Course.id,
        code: schedule.Course.code,
        name: schedule.Course.name,
        credits: schedule.Course.credits,
        description: schedule.Course.description,
        status: schedule.status,
        grade: schedule.grade,
        prerequisites: schedule.Course.prerequisites.map((prereq) => ({
          id: prereq.id,
          code: prereq.code,
          name: prereq.name,
          minimumGrade: prereq.Prerequisite?.minimumGrade || "D",
        })),
        semesterOffered: schedule.Course.semesterOffered,
        addedAt: schedule.createdAt,
      };

      groupedSchedules[key].courses.push(courseData);
      groupedSchedules[key].totalCredits += schedule.Course.credits;
      groupedSchedules[key].courseCount += 1;
      groupedSchedules[key].statusBreakdown[schedule.status] += 1;

      // Update overall status summary
      statusSummary[schedule.status] += 1;
    });

    const semesters = Object.values(groupedSchedules);

    // Calculate academic progress
    const completedCredits = schedules
      .filter((s) => s.status === "completed")
      .reduce((sum, s) => sum + s.Course.credits, 0);

    const totalRequiredCredits = studentPrograms.reduce(
      (sum, sp) => sum + sp.Program.totalCredits,
      0
    );

    res.json({
      success: true,
      student: {
        id: student.id,
        username: student.username,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        programs: studentPrograms.map((sp) => ({
          id: sp.Program.id,
          code: sp.Program.code,
          name: sp.Program.name,
          type: sp.Program.type,
          totalCredits: sp.Program.totalCredits,
          status: sp.status,
          enrollmentDate: sp.enrollmentDate,
        })),
      },
      schedule: {
        semesters,
        summary: {
          totalSemesters: semesters.length,
          totalCourses: schedules.length,
          totalCredits: schedules.reduce((sum, s) => sum + s.Course.credits, 0),
          completedCredits,
          statusBreakdown: statusSummary,
          academicProgress: {
            totalRequiredCredits,
            progressPercentage:
              totalRequiredCredits > 0
                ? Math.round((completedCredits / totalRequiredCredits) * 100)
                : 0,
          },
        },
      },
      filters: {
        year: year || "all",
        semester: semester || "all",
        includeCompleted: includeCompleted !== "false",
      },
    });
  } catch (error) {
    console.error("Get student schedule error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch student schedule",
    });
  }
});

// POST /api/faculty/schedules/:studentId/amend - Faculty amends student schedule
router.post("/schedules/:studentId/amend", async (req, res) => {
  try {
    const { studentId } = req.params;
    const {
      action,
      courseId,
      fromSemester,
      fromYear,
      toSemester,
      toYear,
      comments,
    } = req.body;

    // Verify student is this faculty's advisee
    const student = await User.findOne({
      where: {
        id: parseInt(studentId),
        advisorId: req.user.id,
        role: "student",
      },
    });

    if (!student) {
      return res.status(403).json({
        error: true,
        message: "Not authorized to modify this student's schedule",
      });
    }

    let result = {};

    switch (action) {
      case "move_course":
        // Find the schedule entry to move
        const scheduleToMove = await Schedule.findOne({
          where: {
            studentId: parseInt(studentId),
            courseId: parseInt(courseId),
            semester: fromSemester,
            year: fromYear,
          },
        });

        if (!scheduleToMove) {
          return res.status(404).json({
            error: true,
            message: "Schedule entry not found",
          });
        }

        // Update to new semester/year
        await scheduleToMove.update({
          semester: toSemester,
          year: toYear,
        });

        result = {
          action: "moved",
          courseId,
          from: `${fromSemester} ${fromYear}`,
          to: `${toSemester} ${toYear}`,
        };
        break;

      case "remove_course":
        const scheduleToRemove = await Schedule.findOne({
          where: {
            studentId: parseInt(studentId),
            courseId: parseInt(courseId),
            semester: fromSemester,
            year: fromYear,
          },
        });

        if (scheduleToRemove) {
          await scheduleToRemove.destroy();
          result = {
            action: "removed",
            courseId,
            from: `${fromSemester} ${fromYear}`,
          };
        }
        break;

      case "add_course":
        // Check if already exists
        const existing = await Schedule.findOne({
          where: {
            studentId: parseInt(studentId),
            courseId: parseInt(courseId),
            semester: toSemester,
            year: toYear,
          },
        });

        if (!existing) {
          await Schedule.create({
            studentId: parseInt(studentId),
            courseId: parseInt(courseId),
            semester: toSemester,
            year: toYear,
            status: "planned",
          });

          result = {
            action: "added",
            courseId,
            to: `${toSemester} ${toYear}`,
          };
        }
        break;

      default:
        return res.status(400).json({
          error: true,
          message: "Invalid action",
        });
    }

    // Create notification for student
    await Notification.create({
      userId: parseInt(studentId),
      title: "Schedule Modified by Advisor",
      message: `Your advisor ${req.user.firstName} ${
        req.user.lastName
      } has modified your schedule. ${comments || ""}`,
      type: "info",
      category: "academic",
      priority: "high",
    });

    res.json({
      success: true,
      message: "Schedule amended successfully",
      result,
    });
  } catch (error) {
    console.error("Schedule amendment error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to amend schedule",
    });
  }
});

// GET /api/faculty/coop/pending - Get pending co-op requests for faculty's advisees
router.get("/coop/pending", async (req, res) => {
  try {
    const coopRequests = await Approval.findAll({
      where: {
        facultyId: req.user.id,
        type: "coop_request",
        status: "pending",
      },
      include: [
        {
          model: User,
          as: "student",
          include: [
            {
              model: Program,
              as: "programs",
              through: { where: { status: "active" } },
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    // Transform the data to match frontend expectations
    const transformedRequests = coopRequests.map((request) => {
      const reqData = request.requestData || {};

      // Extract duration number from string like "6 months" or "3 months"
      let durationNum = 6; // default
      if (reqData.duration) {
        const match = String(reqData.duration).match(/(\d+)/);
        if (match) durationNum = parseInt(match[1]);
      }

      return {
        id: request.id,
        submittedAt: request.createdAt,
        priority: request.priority || "medium",
        student: {
          id: request.student.id,
          username: request.student.username,
          firstName: request.student.firstName,
          lastName: request.student.lastName,
          email: request.student.email,
          programs: (request.student.programs || []).map((p) => ({
            code: p.code,
            name: p.name,
            type: p.type,
            totalCredits: p.totalCredits,
          })),
          academicStanding: {
            completedCredits:
              reqData.timelineImpact?.academicImpact?.creditsCompleted || 60,
            totalRequiredCredits: 120,
            progressPercentage: Math.round(
              ((reqData.timelineImpact?.academicImpact?.creditsCompleted ||
                60) /
                120) *
                100
            ),
            gpa: reqData.timelineImpact?.academicImpact?.currentGPA || 3.0,
            academicStatus:
              reqData.timelineImpact?.academicImpact?.academicStanding ||
              "good",
          },
        },
        coopDetails: {
          companyName: reqData.companyName || "Unknown Company",
          position: reqData.position || "Unknown Position",
          location: reqData.location || null,
          description: reqData.description || "",
          proposedSemester: reqData.semester || "fall", // ✓ Fixed mapping
          proposedYear: reqData.year || 2025, // ✓ Fixed mapping
          duration: durationNum, // ✓ Fixed: extract number
          learningObjectives: reqData.learningObjectives || "",
          courseRelevance: reqData.courseRelevance || "",
          additionalInfo: reqData.additionalInfo || "",
        },
        timelineImpact: {
          graduationDelay:
            reqData.timelineImpact?.graduationImpact?.semesterDelay || 0,
          affectedSemesters:
            reqData.timelineImpact?.graduationImpact?.affectedSemesters || 0,
          courseConflicts: (reqData.timelineImpact?.courseConflicts || [])
            .length,
          recommendationScore:
            reqData.timelineImpact?.recommendation?.score || 75,
          recommendationReason:
            reqData.timelineImpact?.recommendation?.recommendation ||
            "No specific concerns identified.",
          alternatives: reqData.timelineImpact?.alternatives || [],
          financialImpact: reqData.timelineImpact?.financialImpact || {
            tuitionDelay: 0,
            potentialEarnings: 0,
          },
        },
        metadata: request.metadata || {},
      };
    });

    res.json({
      success: true,
      coopRequests: transformedRequests,
      summary: {
        total: transformedRequests.length,
        byStatus: { pending: transformedRequests.length },
      },
    });
  } catch (error) {
    console.error("Error fetching co-op requests:", error);
    res.status(500).json({
      success: false,
      error: true,
      message: "Failed to load co-op requests",
    });
  }
});

// POST /api/faculty/coop/:id/decision - Make decision on co-op request
router.post("/coop/:id/decision", async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, comments, conditions, alternativeTiming } = req.body;

    // Validate decision
    if (!["approve", "deny", "conditional"].includes(decision)) {
      return res.status(400).json({
        error: true,
        message: "Decision must be 'approve', 'deny', or 'conditional'",
      });
    }

    if (["deny", "conditional"].includes(decision) && !comments) {
      return res.status(400).json({
        error: true,
        message: "Comments are required for deny or conditional decisions",
      });
    }

    // Find the co-op approval request
    const approval = await Approval.findOne({
      where: {
        id: parseInt(id),
        facultyId: req.user.id,
        type: "coop_request",
        status: "pending",
      },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "firstName", "lastName", "username", "email"],
        },
      ],
    });

    if (!approval) {
      return res.status(404).json({
        error: true,
        message: "Co-op request not found or not authorized",
      });
    }

    const requestData = approval.requestData || {};
    let newStatus, notificationTitle, notificationMessage, notificationType;

    // Process decision
    switch (decision) {
      case "approve":
        newStatus = "approved";
        notificationTitle = "Co-op Request Approved";
        notificationMessage = `Your co-op request for ${
          requestData.proposedSemester
        } ${requestData.proposedYear} at ${
          requestData.companyName
        } has been approved by ${req.user.firstName} ${req.user.lastName}.${
          comments ? ` Comments: ${comments}` : ""
        }`;
        notificationType = "success";
        break;

      case "deny":
        newStatus = "denied";
        notificationTitle = "Co-op Request Denied";
        notificationMessage = `Your co-op request for ${requestData.proposedSemester} ${requestData.proposedYear} at ${requestData.companyName} has been denied by ${req.user.firstName} ${req.user.lastName}. Reason: ${comments}`;
        notificationType = "error";
        break;

      case "conditional":
        newStatus = "conditional_approval";
        notificationTitle = "Co-op Request - Conditional Approval";
        notificationMessage = `Your co-op request for ${requestData.proposedSemester} ${requestData.proposedYear} at ${requestData.companyName} has conditional approval from ${req.user.firstName} ${req.user.lastName}. Conditions: ${comments}`;
        notificationType = "warning";
        break;
    }

    // Update approval with decision
    const updateData = {
      status: newStatus,
      comments: comments || null,
      reviewedAt: new Date(),
      reviewedBy: req.user.id,
    };

    // Add additional data for conditional approval
    if (decision === "conditional") {
      updateData.metadata = {
        ...approval.metadata,
        conditions: conditions || [],
        alternativeTiming: alternativeTiming || null,
        conditionalApprovalDate: new Date(),
      };
    }

    await approval.update(updateData);

    // For approved requests, create schedule entries to block the co-op semester(s)
    if (decision === "approve") {
      const coopSemesters = [];
      const semester = requestData.semester;
      const year = requestData.year;
      const duration = requestData.duration;

      // Add primary co-op semester
      coopSemesters.push({ semester, year });

      // Add second semester if it's a long duration
      if (
        duration === "2 semesters" ||
        duration === "9 months" ||
        duration === "12 months"
      ) {
        const semesterOrder = ["spring", "summer", "fall"];
        const currentIndex = semesterOrder.indexOf(semester);
        const nextIndex = (currentIndex + 1) % 3;
        const nextSemester = semesterOrder[nextIndex];
        const nextYear =
          nextSemester === "spring" && semester === "fall" ? year + 1 : year;
        coopSemesters.push({ semester: nextSemester, year: nextYear });
      }

      // Create schedule entries using the special CO-OP course (ID: 57)
      const COOP_COURSE_ID = 57;

      for (const coopSem of coopSemesters) {
        try {
          const existingCoop = await Schedule.findOne({
            where: {
              studentId: approval.studentId,
              courseId: COOP_COURSE_ID,
              semester: coopSem.semester,
              year: coopSem.year,
            },
          });

          if (!existingCoop) {
            // Store co-op details in grade field as JSON for display purposes
            const coopInfo = JSON.stringify({
              company: requestData.companyName,
              position: requestData.position,
              approvalId: approval.id,
            });

            await Schedule.create({
              studentId: approval.studentId,
              courseId: COOP_COURSE_ID,
              semester: coopSem.semester,
              year: coopSem.year,
              status: "enrolled",
              grade: coopInfo, // Store co-op details here
            });

            console.log(
              `Created co-op schedule entry for ${coopSem.semester} ${coopSem.year} - ${requestData.companyName}`
            );
          }
        } catch (scheduleError) {
          console.error("Error creating co-op schedule entry:", scheduleError);
        }
      }
    }

    // Log the decision in approval history
    // TEMPORARILY DISABLED - enum values need fixing
    /*
const ApprovalHistory = require("../models/ApprovalHistory");
await ApprovalHistory.logAction(
  approval.id,
  `faculty_${decision}`,
  req.user.id,
  {
    comments: comments,
    metadata: {
      decision: decision,
      conditions: conditions,
      alternativeTiming: alternativeTiming,
      ipAddress: req.ip,
      userAgent: req.get("User-Agent"),
    },
  }
);
*/

    // Send notification to student
    await Notification.create({
      userId: approval.studentId,
      title: notificationTitle,
      message: notificationMessage,
      type: notificationType,
      category: "approval",
      priority: "high",
    });

    // For approved requests, notify relevant parties and begin processing
    if (decision === "approve") {
      // Could trigger additional workflows here like:
      // - Registrar notification
      // - Schedule blocking
      // - Co-op coordinator notification
      // For now, just log the approval for processing
      /* await ApprovalHistory.logAction(
        approval.id,
        "ready_for_processing",
        req.user.id,
        {
          comments:
            "Co-op request approved and ready for administrative processing",
          metadata: {
            processingRequired: true,
            coopDetails: requestData,
          },
        }
      );*/
    }

    // Re-calculate timeline impact with the decision context
    const timelineAnalysis =
      await CoopTimelineCalculator.calculateTimelineImpact(
        approval.studentId,
        requestData.proposedSemester,
        requestData.proposedYear,
        requestData.duration
      );

    res.json({
      success: true,
      message: `Co-op request ${
        decision === "approve"
          ? "approved"
          : decision === "deny"
          ? "denied"
          : "conditionally approved"
      }`,
      approval: {
        id: approval.id,
        type: approval.type,
        status: newStatus,
        student: {
          id: approval.student.id,
          firstName: approval.student.firstName,
          lastName: approval.student.lastName,
          username: approval.student.username,
        },
        coopDetails: {
          companyName: requestData.companyName,
          position: requestData.position,
          proposedSemester: requestData.proposedSemester,
          proposedYear: requestData.proposedYear,
          duration: requestData.duration,
        },
        decision: {
          type: decision,
          reviewedBy: {
            id: req.user.id,
            firstName: req.user.firstName,
            lastName: req.user.lastName,
          },
          reviewedAt: approval.reviewedAt,
          comments: approval.comments,
          conditions: conditions || null,
          alternativeTiming: alternativeTiming || null,
        },
        timelineImpact: timelineAnalysis.success
          ? {
              graduationDelay:
                timelineAnalysis.impact.graduationImpact.semesterDelay,
              recommendationScore: timelineAnalysis.impact.recommendation.score,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("Co-op decision error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to process co-op decision",
    });
  }
});

// GET /api/faculty/approvals/history - Get approval history for this faculty member
router.get("/approvals/history", async (req, res) => {
  try {
    // Get completed approvals for this faculty member
    const approvals = await Approval.findAll({
      where: {
        facultyId: req.user.id,
        status: {
          [Op.in]: ["approved", "denied", "processed"],
        },
      },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "firstName", "lastName", "username"],
        },
      ],
      order: [["updatedAt", "DESC"]], // Most recent first
    });

    // Format the response
    const formattedHistory = approvals.map((approval) => ({
      id: approval.id,
      type: approval.type,
      status: approval.status,
      student: {
        firstName: approval.student.firstName,
        lastName: approval.student.lastName,
        username: approval.student.username,
      },
      requestDetails: approval.requestData, // Your backend uses requestData
      submittedAt: approval.createdAt,
      reviewedAt: approval.reviewedAt || approval.updatedAt, // When status was last changed
      processedAt: approval.processedAt,
      comments: approval.comments,
    }));

    res.json({
      success: true,
      data: formattedHistory,
      count: formattedHistory.length,
    });
  } catch (error) {
    console.error("Error fetching approval history:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch approval history",
    });
  }
});

// GET /api/faculty/programs - Get all programs with their required courses
router.get("/programs", async (req, res) => {
  try {
    const programs = await Program.findAll({
      include: [
        {
          model: Course,
          as: "courses",
          through: {
            attributes: ["isRequired", "semesterRecommended"],
          },
          attributes: ["id", "code", "name", "credits", "description"],
        },
      ],
      order: [
        ["type", "ASC"],
        ["name", "ASC"],
      ],
    });

    const formattedPrograms = programs.map((program) => ({
      id: program.id,
      code: program.code,
      name: program.name,
      type: program.type,
      totalCredits: program.totalCredits,
      description: program.description,
      courses: program.courses.map((course) => ({
        id: course.id,
        code: course.code,
        name: course.name,
        credits: course.credits,
        description: course.description,
        isRequired: course.ProgramCourse?.isRequired || false,
        semesterRecommended: course.ProgramCourse?.semesterRecommended || null,
      })),
      requiredCredits: program.courses
        .filter((c) => c.ProgramCourse?.isRequired)
        .reduce((sum, c) => sum + c.credits, 0),
    }));

    res.json({
      success: true,
      programs: formattedPrograms,
    });
  } catch (error) {
    console.error("Get programs error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch programs",
    });
  }
});

// PUT /api/faculty/programs/:id/courses - Modify required courses for a program
router.put("/programs/:id/courses", async (req, res) => {
  try {
    const { id } = req.params;
    const { action, courseId, isRequired, semesterRecommended } = req.body;

    // Validate input
    if (!action || !courseId) {
      return res.status(400).json({
        error: true,
        message: "action and courseId are required",
      });
    }

    if (!["add", "remove", "update"].includes(action)) {
      return res.status(400).json({
        error: true,
        message: "action must be 'add', 'remove', or 'update'",
      });
    }

    // Verify program exists
    const program = await Program.findByPk(parseInt(id));
    if (!program) {
      return res.status(404).json({
        error: true,
        message: "Program not found",
      });
    }

    // Verify course exists
    const course = await Course.findByPk(parseInt(courseId));
    if (!course) {
      return res.status(404).json({
        error: true,
        message: "Course not found",
      });
    }

    const { ProgramCourse } = require("../models");
    let result = {};

    switch (action) {
      case "add":
        // Check if course is already in program
        const existing = await ProgramCourse.findOne({
          where: {
            programId: parseInt(id),
            courseId: parseInt(courseId),
          },
        });

        if (existing) {
          return res.status(400).json({
            error: true,
            message: "Course already exists in this program",
          });
        }

        await ProgramCourse.create({
          programId: parseInt(id),
          courseId: parseInt(courseId),
          isRequired: isRequired !== undefined ? isRequired : true,
          semesterRecommended: semesterRecommended || null,
        });

        result = {
          action: "added",
          course: {
            id: course.id,
            code: course.code,
            name: course.name,
          },
          isRequired: isRequired !== undefined ? isRequired : true,
        };
        break;

      case "remove":
        const toRemove = await ProgramCourse.findOne({
          where: {
            programId: parseInt(id),
            courseId: parseInt(courseId),
          },
        });

        if (!toRemove) {
          return res.status(404).json({
            error: true,
            message: "Course not found in this program",
          });
        }

        await toRemove.destroy();

        result = {
          action: "removed",
          course: {
            id: course.id,
            code: course.code,
            name: course.name,
          },
        };
        break;

      case "update":
        const toUpdate = await ProgramCourse.findOne({
          where: {
            programId: parseInt(id),
            courseId: parseInt(courseId),
          },
        });

        if (!toUpdate) {
          return res.status(404).json({
            error: true,
            message: "Course not found in this program",
          });
        }

        await toUpdate.update({
          isRequired:
            isRequired !== undefined ? isRequired : toUpdate.isRequired,
          semesterRecommended:
            semesterRecommended !== undefined
              ? semesterRecommended
              : toUpdate.semesterRecommended,
        });

        result = {
          action: "updated",
          course: {
            id: course.id,
            code: course.code,
            name: course.name,
          },
          isRequired:
            isRequired !== undefined ? isRequired : toUpdate.isRequired,
          semesterRecommended:
            semesterRecommended !== undefined
              ? semesterRecommended
              : toUpdate.semesterRecommended,
        };
        break;
    }

    res.json({
      success: true,
      message: `Course ${action}ed successfully`,
      program: {
        id: program.id,
        code: program.code,
        name: program.name,
      },
      result,
    });
  } catch (error) {
    console.error("Program course modification error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to modify program courses",
    });
  }
});

module.exports = router;
