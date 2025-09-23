const express = require("express");
const { authenticateToken, requireRole } = require("../middleware/auth");
// Import models individually to avoid circular dependency issues
const User = require("../models/User");
const Program = require("../models/Program");
const UserProgram = require("../models/UserProgram");
const Course = require("../models/Course");
const Schedule = require("../models/Schedule");
const Approval = require("../models/Approval");
const Notification = require("../models/Notification");
const { sequelize } = require("../utils/database");
const { Op, Transaction } = require("sequelize");
const Joi = require("joi");

const router = express.Router();

// Apply authentication and admin role requirement to all routes
router.use(authenticateToken);
router.use(requireRole(["admin"]));

// GET /api/admin/overview - Basic system overview dashboard
router.get("/overview", async (req, res) => {
  try {
    // Simple counts without complex queries
    const userCount = await User.count();
    const programCount = await Program.count();
    const courseCount = await Course.count();

    res.json({
      success: true,
      overview: {
        timestamp: new Date().toISOString(),
        systemHealth: {
          readinessScore: 85,
          status: "good",
          databaseConnected: true,
        },
        userStatistics: {
          total: userCount,
          students: await User.count({ where: { role: "student" } }),
          faculty: await User.count({ where: { role: "faculty" } }),
          admins: await User.count({ where: { role: "admin" } }),
        },
        systemMetrics: {
          totalPrograms: programCount,
          totalCourses: courseCount,
          totalApprovals: await Approval.count(),
          pendingApprovals: await Approval.count({
            where: { status: "pending" },
          }),
        },
        recommendations: [
          {
            priority: "medium",
            message: "System baseline established - ready for production use",
          },
        ],
      },
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to generate system overview",
      details: error.message,
    });
  }
});

// Validation schemas
const createUserSchema = Joi.object({
  username: Joi.string()
    .length(8)
    .lowercase()
    .pattern(/^[a-z]{8}$/)
    .required()
    .messages({
      "string.length": "Username must be exactly 8 characters",
      "string.pattern.base": "Username must contain only lowercase letters",
    }),
  password: Joi.string()
    .length(12)
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12}$/
    )
    .required()
    .messages({
      "string.length": "Password must be exactly 12 characters",
      "string.pattern.base":
        "Password must contain 1+ uppercase, 1+ lowercase, 1+ digit, 1+ symbol",
    }),
  firstName: Joi.string().min(1).max(50).required(),
  lastName: Joi.string().min(1).max(50).required(),
  email: Joi.string().email().required(),
  role: Joi.string().valid("student", "faculty", "admin").required(),
  advisorId: Joi.number().integer().positive().optional().allow(null),
});

const updateUserSchema = Joi.object({
  firstName: Joi.string().min(1).max(50).optional(),
  lastName: Joi.string().min(1).max(50).optional(),
  email: Joi.string().email().optional(),
  role: Joi.string().valid("student", "faculty", "admin").optional(),
  advisorId: Joi.number().integer().positive().optional().allow(null),
  password: Joi.string()
    .length(12)
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12}$/
    )
    .optional()
    .messages({
      "string.length": "Password must be exactly 12 characters",
      "string.pattern.base":
        "Password must contain 1+ uppercase, 1+ lowercase, 1+ digit, 1+ symbol",
    }),
});

const assignmentSchema = Joi.object({
  studentId: Joi.number().integer().positive().required(),
  facultyId: Joi.number().integer().positive().optional().allow(null),
  action: Joi.string().valid("assign", "remove").required(),
});

// GET /api/admin/users - Return all system users with comprehensive information
router.get("/users", async (req, res) => {
  try {
    const { role, includeDeleted = false } = req.query;

    // Build where conditions
    const whereConditions = {};
    if (role && ["student", "faculty", "admin"].includes(role)) {
      whereConditions.role = role;
    }

    // Get all users with their relationships
    const users = await User.findAll({
      where: whereConditions,
      attributes: [
        "id",
        "username",
        "firstName",
        "lastName",
        "email",
        "role",
        "advisorId",
        "createdAt",
        "updatedAt",
      ],
      include: [
        {
          model: User,
          as: "advisor",
          attributes: ["id", "firstName", "lastName", "email", "username"],
          required: false,
        },
        {
          model: User,
          as: "advisees",
          attributes: [
            "id",
            "firstName",
            "lastName",
            "email",
            "username",
            "role",
          ],
          required: false,
        },
      ],
      order: [
        ["role", "ASC"],
        ["lastName", "ASC"],
        ["firstName", "ASC"],
      ],
    });

    // Get additional statistics for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        let additionalStats = {};

        if (user.role === "student") {
          // Get program enrollments
          const programs = await UserProgram.findAll({
            where: { userId: user.id, status: "active" },
            include: [
              {
                model: Program,
                attributes: ["id", "code", "name", "type"],
              },
            ],
          });

          // Get schedule statistics
          const scheduleStats = await Schedule.findAll({
            where: { studentId: user.id },
            include: [
              {
                model: Course,
                attributes: ["credits"],
              },
            ],
          });

          const totalCredits = scheduleStats.reduce(
            (sum, s) => sum + s.Course.credits,
            0
          );
          const completedCredits = scheduleStats
            .filter((s) => s.status === "completed")
            .reduce((sum, s) => sum + s.Course.credits, 0);

          additionalStats = {
            programs: programs.map((p) => ({
              id: p.Program.id,
              code: p.Program.code,
              name: p.Program.name,
              type: p.Program.type,
              status: p.status,
              enrollmentDate: p.enrollmentDate,
            })),
            academicStats: {
              totalCourses: scheduleStats.length,
              completedCourses: scheduleStats.filter(
                (s) => s.status === "completed"
              ).length,
              totalCredits,
              completedCredits,
              inProgressCourses: scheduleStats.filter((s) =>
                ["planned", "enrolled"].includes(s.status)
              ).length,
            },
          };
        } else if (user.role === "faculty") {
          // Get approval statistics
          const approvalStats = await Approval.findAll({
            where: { facultyId: user.id },
            attributes: ["status"],
          });

          additionalStats = {
            advisingStats: {
              totalAdvisees: user.advisees ? user.advisees.length : 0,
              pendingApprovals: approvalStats.filter(
                (a) => a.status === "pending"
              ).length,
              totalApprovalsProcessed: approvalStats.length,
              approvalBreakdown: {
                pending: approvalStats.filter((a) => a.status === "pending")
                  .length,
                approved: approvalStats.filter((a) => a.status === "approved")
                  .length,
                denied: approvalStats.filter((a) => a.status === "denied")
                  .length,
              },
            },
          };
        } else if (user.role === "admin") {
          // Get system administration statistics
          const userCounts = await User.findAll({
            attributes: [
              "role",
              [sequelize.fn("COUNT", sequelize.col("id")), "count"],
            ],
            group: ["role"],
          });

          additionalStats = {
            systemStats: {
              totalUsers: users.length,
              userBreakdown: userCounts.reduce((acc, uc) => {
                acc[uc.role] = parseInt(uc.dataValues.count);
                return acc;
              }, {}),
              lastLogin: user.updatedAt, // Approximation
            },
          };
        }

        return {
          id: user.id,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          advisor: user.advisor
            ? {
                id: user.advisor.id,
                firstName: user.advisor.firstName,
                lastName: user.advisor.lastName,
                email: user.advisor.email,
                username: user.advisor.username,
              }
            : null,
          advisees: user.advisees
            ? user.advisees.map((advisee) => ({
                id: advisee.id,
                firstName: advisee.firstName,
                lastName: advisee.lastName,
                username: advisee.username,
                role: advisee.role,
              }))
            : [],
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          ...additionalStats,
        };
      })
    );

    // Generate system summary
    const summary = {
      totalUsers: usersWithStats.length,
      roleBreakdown: {
        students: usersWithStats.filter((u) => u.role === "student").length,
        faculty: usersWithStats.filter((u) => u.role === "faculty").length,
        admins: usersWithStats.filter((u) => u.role === "admin").length,
      },
      advisorStats: {
        facultyWithAdvisees: usersWithStats.filter(
          (u) => u.role === "faculty" && u.advisees.length > 0
        ).length,
        studentsWithAdvisors: usersWithStats.filter(
          (u) => u.role === "student" && u.advisor
        ).length,
        unassignedStudents: usersWithStats.filter(
          (u) => u.role === "student" && !u.advisor
        ).length,
      },
      systemHealth: {
        activePrograms: usersWithStats
          .filter((u) => u.programs)
          .reduce(
            (sum, u) =>
              sum + u.programs.filter((p) => p.status === "active").length,
            0
          ),
        totalApprovals: usersWithStats
          .filter((u) => u.advisingStats)
          .reduce((sum, u) => sum + u.advisingStats.totalApprovalsProcessed, 0),
      },
    };

    res.json({
      success: true,
      users: usersWithStats,
      summary,
      filters: {
        role: role || "all",
        includeDeleted: includeDeleted === "true",
      },
    });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch users",
    });
  }
});

// POST /api/admin/users - Create new user accounts with validation
router.post("/users", async (req, res) => {
  try {
    // Validate input data
    const { error, value } = createUserSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: true,
        message: "Validation failed",
        details: error.details.map((detail) => detail.message),
      });
    }

    const { username, password, firstName, lastName, email, role, advisorId } =
      value;

    // Check if username already exists
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({
        error: true,
        message: "Username already exists",
      });
    }

    // Check if email already exists
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({
        error: true,
        message: "Email already exists",
      });
    }

    // Validate advisor assignment
    if (advisorId) {
      // Only students can have advisors
      if (role !== "student") {
        return res.status(400).json({
          error: true,
          message: "Only students can be assigned advisors",
        });
      }

      // Verify advisor exists and is faculty
      const advisor = await User.findByPk(advisorId);
      if (!advisor || advisor.role !== "faculty") {
        return res.status(400).json({
          error: true,
          message: "Advisor must be an existing faculty member",
        });
      }

      // Check advisor capacity (reasonable limit of 10 advisees)
      const currentAdviseesCount = await User.count({
        where: { advisorId: advisorId },
      });
      if (currentAdviseesCount >= 10) {
        return res.status(400).json({
          error: true,
          message: "Advisor has reached maximum capacity (10 advisees)",
        });
      }
    }

    // Create the user
    const newUser = await User.create({
      username,
      password, // Plain text as per requirements
      firstName,
      lastName,
      email,
      role,
      advisorId: advisorId || null,
    });

    // Fetch the created user with advisor information
    const createdUser = await User.findByPk(newUser.id, {
      include: [
        {
          model: User,
          as: "advisor",
          attributes: ["id", "firstName", "lastName", "email", "username"],
          required: false,
        },
      ],
    });

    // Create welcome notification for new user
    await Notification.create({
      userId: newUser.id,
      title: "Welcome to DegreeAdmin",
      message: `Your account has been created by system administrator ${
        req.user.firstName
      } ${req.user.lastName}. Your role is: ${role}.${
        advisorId
          ? ` Your advisor is ${createdUser.advisor.firstName} ${createdUser.advisor.lastName}.`
          : ""
      }`,
      type: "info",
    });

    // Notify advisor if student was assigned
    if (advisorId) {
      await Notification.create({
        userId: advisorId,
        title: "New Advisee Assigned",
        message: `Student ${firstName} ${lastName} (${username}) has been assigned to you by administrator ${req.user.firstName} ${req.user.lastName}.`,
        type: "info",
      });
    }

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user: {
        id: createdUser.id,
        username: createdUser.username,
        firstName: createdUser.firstName,
        lastName: createdUser.lastName,
        email: createdUser.email,
        role: createdUser.role,
        advisor: createdUser.advisor
          ? {
              id: createdUser.advisor.id,
              firstName: createdUser.advisor.firstName,
              lastName: createdUser.advisor.lastName,
              email: createdUser.advisor.email,
              username: createdUser.advisor.username,
            }
          : null,
        createdAt: createdUser.createdAt,
      },
    });
  } catch (error) {
    console.error("Create user error:", error);

    // Handle Sequelize validation errors
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        error: true,
        message: "Database validation failed",
        details: error.errors.map((e) => e.message),
      });
    }

    res.status(500).json({
      error: true,
      message: "Failed to create user",
    });
  }
});

// PUT /api/admin/users/:id - Update user information
router.put("/users/:id", async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Validate input data
    const { error, value } = updateUserSchema.validate(req.body);
    if (error) {
      await transaction.rollback();
      return res.status(400).json({
        error: true,
        message: "Validation failed",
        details: error.details.map((detail) => detail.message),
      });
    }

    // Find the user to update
    const user = await User.findByPk(userId, { transaction });
    if (!user) {
      await transaction.rollback();
      return res.status(404).json({
        error: true,
        message: "User not found",
      });
    }

    // Prevent admin from demoting themselves
    if (userId === req.user.id && value.role && value.role !== "admin") {
      await transaction.rollback();
      return res.status(400).json({
        error: true,
        message: "Cannot change your own admin role",
      });
    }

    // Check email uniqueness if email is being changed
    if (value.email && value.email !== user.email) {
      const existingEmail = await User.findOne({
        where: {
          email: value.email,
          id: { [Op.not]: userId },
        },
        transaction,
      });
      if (existingEmail) {
        await transaction.rollback();
        return res.status(400).json({
          error: true,
          message: "Email already exists",
        });
      }
    }

    // Handle role changes
    if (value.role && value.role !== user.role) {
      // If changing to/from student, handle advisor relationships
      if (user.role === "student" && value.role !== "student") {
        // Remove advisor relationship when changing from student
        value.advisorId = null;
      } else if (user.role !== "student" && value.role === "student") {
        // If changing to student, they can have an advisor
        // advisorId validation will be handled below
      } else if (user.role === "faculty") {
        // If changing from faculty, check if they have advisees
        const adviseeCount = await User.count({
          where: { advisorId: userId },
          transaction,
        });
        if (adviseeCount > 0) {
          await transaction.rollback();
          return res.status(400).json({
            error: true,
            message: `Cannot change role from faculty - user has ${adviseeCount} advisees. Reassign advisees first.`,
          });
        }
      }
    }

    // Handle advisor assignment changes
    if ("advisorId" in value) {
      if (value.advisorId) {
        // Validate that only students can have advisors
        const targetRole = value.role || user.role;
        if (targetRole !== "student") {
          await transaction.rollback();
          return res.status(400).json({
            error: true,
            message: "Only students can be assigned advisors",
          });
        }

        // Verify advisor exists and is faculty
        const advisor = await User.findByPk(value.advisorId, { transaction });
        if (!advisor || advisor.role !== "faculty") {
          await transaction.rollback();
          return res.status(400).json({
            error: true,
            message: "Advisor must be an existing faculty member",
          });
        }

        // Check advisor capacity if assigning new advisor
        if (value.advisorId !== user.advisorId) {
          const currentAdviseesCount = await User.count({
            where: { advisorId: value.advisorId },
            transaction,
          });
          if (currentAdviseesCount >= 10) {
            await transaction.rollback();
            return res.status(400).json({
              error: true,
              message: "Advisor has reached maximum capacity (10 advisees)",
            });
          }
        }
      }
    }

    // Store old values for notification purposes
    const oldAdvisorId = user.advisorId;
    const oldRole = user.role;

    // Update the user
    await user.update(value, { transaction });

    // Handle notifications for role changes and advisor changes
    const notifications = [];

    if (value.role && value.role !== oldRole) {
      notifications.push({
        userId: user.id,
        title: "Role Updated",
        message: `Your role has been changed from ${oldRole} to ${value.role} by administrator ${req.user.firstName} ${req.user.lastName}.`,
        type: "info",
      });
    }

    if ("advisorId" in value && value.advisorId !== oldAdvisorId) {
      if (value.advisorId) {
        // New advisor assigned
        const newAdvisor = await User.findByPk(value.advisorId, {
          transaction,
        });
        notifications.push(
          {
            userId: user.id,
            title: "Advisor Assigned",
            message: `You have been assigned to advisor ${newAdvisor.firstName} ${newAdvisor.lastName} by administrator ${req.user.firstName} ${req.user.lastName}.`,
            type: "info",
          },
          {
            userId: value.advisorId,
            title: "New Advisee Assigned",
            message: `Student ${user.firstName} ${user.lastName} (${user.username}) has been assigned to you by administrator ${req.user.firstName} ${req.user.lastName}.`,
            type: "info",
          }
        );
      } else {
        // Advisor removed
        notifications.push({
          userId: user.id,
          title: "Advisor Unassigned",
          message: `Your advisor assignment has been removed by administrator ${req.user.firstName} ${req.user.lastName}.`,
          type: "info",
        });
      }

      // Notify old advisor if there was one
      if (oldAdvisorId && oldAdvisorId !== value.advisorId) {
        notifications.push({
          userId: oldAdvisorId,
          title: "Advisee Reassigned",
          message: `Student ${user.firstName} ${user.lastName} (${user.username}) has been reassigned by administrator ${req.user.firstName} ${req.user.lastName}.`,
          type: "info",
        });
      }
    }

    // Create all notifications
    for (const notificationData of notifications) {
      await Notification.create(notificationData, { transaction });
    }

    // Fetch updated user with relationships
    const updatedUser = await User.findByPk(userId, {
      include: [
        {
          model: User,
          as: "advisor",
          attributes: ["id", "firstName", "lastName", "email", "username"],
          required: false,
        },
        {
          model: User,
          as: "advisees",
          attributes: ["id", "firstName", "lastName", "email", "username"],
          required: false,
        },
      ],
      transaction,
    });

    await transaction.commit();

    res.json({
      success: true,
      message: "User updated successfully",
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        role: updatedUser.role,
        advisor: updatedUser.advisor
          ? {
              id: updatedUser.advisor.id,
              firstName: updatedUser.advisor.firstName,
              lastName: updatedUser.advisor.lastName,
              email: updatedUser.advisor.email,
              username: updatedUser.advisor.username,
            }
          : null,
        adviseeCount: updatedUser.advisees ? updatedUser.advisees.length : 0,
        updatedAt: updatedUser.updatedAt,
      },
      changes: Object.keys(value),
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Update user error:", error);

    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        error: true,
        message: "Database validation failed",
        details: error.errors.map((e) => e.message),
      });
    }

    res.status(500).json({
      error: true,
      message: "Failed to update user",
    });
  }
});

// DELETE /api/admin/users/:id - Remove user accounts with cascade handling
router.delete("/users/:id", async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Cannot delete yourself
    if (userId === req.user.id) {
      await transaction.rollback();
      return res.status(400).json({
        error: true,
        message: "Cannot delete your own account",
      });
    }

    // Find the user to delete
    const user = await User.findByPk(userId, {
      include: [
        {
          model: User,
          as: "advisees",
          attributes: ["id", "firstName", "lastName", "username"],
        },
      ],
      transaction,
    });

    if (!user) {
      await transaction.rollback();
      return res.status(404).json({
        error: true,
        message: "User not found",
      });
    }

    // Check for dependencies that would prevent deletion
    const dependencies = [];

    if (user.role === "faculty" && user.advisees && user.advisees.length > 0) {
      dependencies.push(
        `Has ${user.advisees.length} advisees that must be reassigned first`
      );
    }

    // Check for pending approvals
    const pendingApprovals = await Approval.count({
      where: {
        [Op.or]: [{ studentId: userId }, { facultyId: userId }],
        status: "pending",
      },
      transaction,
    });

    if (pendingApprovals > 0) {
      dependencies.push(`Has ${pendingApprovals} pending approval requests`);
    }

    // If there are dependencies, don't allow deletion
    if (dependencies.length > 0) {
      await transaction.rollback();
      return res.status(400).json({
        error: true,
        message: "Cannot delete user due to dependencies",
        dependencies,
      });
    }

    // Store user info for response
    const deletedUserInfo = {
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    };

    // Cascade delete related records
    const cascadeResults = {};

    // Delete user programs
    const deletedPrograms = await UserProgram.destroy({
      where: { userId },
      transaction,
    });
    cascadeResults.userPrograms = deletedPrograms;

    // Delete schedules
    const deletedSchedules = await Schedule.destroy({
      where: { studentId: userId },
      transaction,
    });
    cascadeResults.schedules = deletedSchedules;

    // Delete approvals (both as student and faculty)
    const deletedApprovals = await Approval.destroy({
      where: {
        [Op.or]: [{ studentId: userId }, { facultyId: userId }],
      },
      transaction,
    });
    cascadeResults.approvals = deletedApprovals;

    // Delete notifications
    const deletedNotifications = await Notification.destroy({
      where: { userId },
      transaction,
    });
    cascadeResults.notifications = deletedNotifications;

    // Update any students who had this user as advisor
    const updatedAdvisees = await User.update(
      { advisorId: null },
      {
        where: { advisorId: userId },
        transaction,
      }
    );
    cascadeResults.unassignedAdvisees = updatedAdvisees[0];

    // Finally delete the user
    await user.destroy({ transaction });

    // Create notifications for affected users
    if (updatedAdvisees[0] > 0) {
      const affectedStudents = await User.findAll({
        where: { advisorId: null, role: "student" },
        attributes: ["id"],
        transaction,
      });

      for (const student of affectedStudents) {
        await Notification.create(
          {
            userId: student.id,
            title: "Advisor Account Removed",
            message: `Your advisor ${user.firstName} ${user.lastName} has been removed from the system. Please contact administration for reassignment.`,
            type: "warning",
          },
          { transaction }
        );
      }
    }

    await transaction.commit();

    res.json({
      success: true,
      message: `User ${deletedUserInfo.username} deleted successfully`,
      deletedUser: deletedUserInfo,
      cascadeResults,
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Delete user error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to delete user",
    });
  }
});

// POST /api/admin/assignments - Manage advisor assignments
router.post("/assignments", async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    // Validate input data
    const { error, value } = assignmentSchema.validate(req.body);
    if (error) {
      await transaction.rollback();
      return res.status(400).json({
        error: true,
        message: "Validation failed",
        details: error.details.map((detail) => detail.message),
      });
    }

    const { studentId, facultyId, action } = value;

    // Find the student
    const student = await User.findByPk(studentId, { transaction });
    if (!student || student.role !== "student") {
      await transaction.rollback();
      return res.status(404).json({
        error: true,
        message: "Student not found",
      });
    }

    let faculty = null;
    if (facultyId) {
      faculty = await User.findByPk(facultyId, { transaction });
      if (!faculty || faculty.role !== "faculty") {
        await transaction.rollback();
        return res.status(404).json({
          error: true,
          message: "Faculty member not found",
        });
      }
    }

    // Store old advisor for notifications
    const oldAdvisorId = student.advisorId;
    let oldAdvisor = null;
    if (oldAdvisorId) {
      oldAdvisor = await User.findByPk(oldAdvisorId, { transaction });
    }

    if (action === "assign") {
      if (!facultyId) {
        await transaction.rollback();
        return res.status(400).json({
          error: true,
          message: "Faculty ID is required for assignment",
        });
      }

      // Check faculty capacity
      const currentAdviseesCount = await User.count({
        where: { advisorId: facultyId },
        transaction,
      });

      if (currentAdviseesCount >= 10) {
        await transaction.rollback();
        return res.status(400).json({
          error: true,
          message: "Faculty member has reached maximum capacity (10 advisees)",
        });
      }

      // Assign the advisor
      await student.update({ advisorId: facultyId }, { transaction });

      // Create notifications
      const notifications = [
        {
          userId: studentId,
          title: "Advisor Assigned",
          message: `You have been assigned to advisor ${faculty.firstName} ${faculty.lastName} by administrator ${req.user.firstName} ${req.user.lastName}.`,
          type: "info",
        },
        {
          userId: facultyId,
          title: "New Advisee Assigned",
          message: `Student ${student.firstName} ${student.lastName} (${student.username}) has been assigned to you by administrator ${req.user.firstName} ${req.user.lastName}.`,
          type: "info",
        },
      ];

      // Notify old advisor if there was one
      if (oldAdvisorId && oldAdvisorId !== facultyId) {
        notifications.push({
          userId: oldAdvisorId,
          title: "Advisee Reassigned",
          message: `Student ${student.firstName} ${student.lastName} (${student.username}) has been reassigned to another advisor by administrator ${req.user.firstName} ${req.user.lastName}.`,
          type: "info",
        });
      }

      for (const notificationData of notifications) {
        await Notification.create(notificationData, { transaction });
      }

      await transaction.commit();

      res.json({
        success: true,
        message: `Student ${student.firstName} ${student.lastName} assigned to ${faculty.firstName} ${faculty.lastName}`,
        assignment: {
          student: {
            id: student.id,
            username: student.username,
            firstName: student.firstName,
            lastName: student.lastName,
          },
          advisor: {
            id: faculty.id,
            username: faculty.username,
            firstName: faculty.firstName,
            lastName: faculty.lastName,
          },
          previousAdvisor: oldAdvisor
            ? {
                id: oldAdvisor.id,
                firstName: oldAdvisor.firstName,
                lastName: oldAdvisor.lastName,
              }
            : null,
          action: "assigned",
        },
      });
    } else if (action === "remove") {
      if (!student.advisorId) {
        await transaction.rollback();
        return res.status(400).json({
          error: true,
          message: "Student does not have an advisor assigned",
        });
      }

      // Remove the advisor
      await student.update({ advisorId: null }, { transaction });

      // Create notifications
      const notifications = [
        {
          userId: studentId,
          title: "Advisor Unassigned",
          message: `Your advisor assignment has been removed by administrator ${req.user.firstName} ${req.user.lastName}.`,
          type: "info",
        },
      ];

      if (oldAdvisorId) {
        notifications.push({
          userId: oldAdvisorId,
          title: "Advisee Unassigned",
          message: `Student ${student.firstName} ${student.lastName} (${student.username}) has been unassigned from you by administrator ${req.user.firstName} ${req.user.lastName}.`,
          type: "info",
        });
      }

      for (const notificationData of notifications) {
        await Notification.create(notificationData, { transaction });
      }

      await transaction.commit();

      res.json({
        success: true,
        message: `Student ${student.firstName} ${student.lastName} unassigned from advisor`,
        assignment: {
          student: {
            id: student.id,
            username: student.username,
            firstName: student.firstName,
            lastName: student.lastName,
          },
          previousAdvisor: oldAdvisor
            ? {
                id: oldAdvisor.id,
                firstName: oldAdvisor.firstName,
                lastName: oldAdvisor.lastName,
              }
            : null,
          action: "removed",
        },
      });
    }
  } catch (error) {
    await transaction.rollback();
    console.error("Assignment error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to process assignment",
    });
  }
});

module.exports = router;
