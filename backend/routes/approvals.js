const express = require("express");
const { authenticateToken, requireRole } = require("../middleware/auth");
const {
  User,
  Approval,
  ApprovalHistory,
  Notification,
  sequelize,
} = require("../models");
const { Op } = require("sequelize");
const ApprovalProcessor = require("../utils/approvalProcessor");
const NotificationManager = require("../utils/notificationManager");

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// GET /api/approvals/history - Get approval history and audit trails
router.get("/history", async (req, res) => {
  try {
    const {
      approvalId,
      userId,
      action,
      limit = 50,
      offset = 0,
      includeMetrics = false
    } = req.query;

    // Build where clause based on query parameters and user permissions
    let whereClause = {};
    let includeClause = [{
      model: User,
      as: "actor",
      attributes: ["id", "firstName", "lastName", "username", "role"]
    }];

    // Role-based access control
    if (req.user.role === 'student') {
      // Students can only see history for their own approvals
      const studentApprovals = await Approval.findAll({
        where: { studentId: req.user.id },
        attributes: ['id']
      });
      const approvalIds = studentApprovals.map(a => a.id);
      whereClause.approvalId = { [Op.in]: approvalIds };

    } else if (req.user.role === 'faculty') {
      // Faculty can see history for approvals they're involved with
      const facultyApprovals = await Approval.findAll({
        where: {
          [Op.or]: [
            { facultyId: req.user.id },
            { reviewedBy: req.user.id }
          ]
        },
        attributes: ['id']
      });
      const approvalIds = facultyApprovals.map(a => a.id);
      whereClause.approvalId = { [Op.in]: approvalIds };

    } else if (req.user.role === 'admin') {
      // Admins can see all history
      // No additional restrictions
    } else {
      return res.status(403).json({
        error: true,
        message: "Access denied"
      });
    }

    // Apply filters
    if (approvalId) {
      whereClause.approvalId = parseInt(approvalId);
    }

    if (userId && req.user.role === 'admin') {
      whereClause.performedBy = parseInt(userId);
    }

    if (action) {
      whereClause.action = action;
    }

    // Add approval details to include
    includeClause.push({
      model: Approval,
      attributes: ["id", "type", "status", "studentId", "facultyId", "createdAt"],
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "firstName", "lastName", "username"]
        },
        {
          model: User,
          as: "faculty",
          attributes: ["id", "firstName", "lastName", "username"]
        }
      ]
    });

    const history = await ApprovalHistory.findAndCountAll({
      where: whereClause,
      include: includeClause,
      order: [["createdAt", "DESC"]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Format response data
    const historyData = history.rows.map(entry => ({
      id: entry.id,
      approvalId: entry.approvalId,
      action: entry.action,
      actionDescription: entry.getActionDescription(),
      statusChange: entry.getStatusChange(),
      performedBy: entry.actor,
      approval: entry.Approval ? {
        id: entry.Approval.id,
        type: entry.Approval.type,
        status: entry.Approval.status,
        student: entry.Approval.student,
        faculty: entry.Approval.faculty,
        createdAt: entry.Approval.createdAt
      } : null,
      comments: entry.comments,
      metadata: entry.metadata,
      timestamp: entry.createdAt,
      processingTime: entry.processingTime,
      ipAddress: req.user.role === 'admin' ? entry.ipAddress : null, // Only admins see IP
      userAgent: req.user.role === 'admin' ? entry.userAgent : null  // Only admins see user agent
    }));

    const response = {
      success: true,
      history: historyData,
      pagination: {
        total: history.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: (parseInt(offset) + parseInt(limit)) < history.count
      }
    };

    // Include metrics if requested and user has permission
    if (includeMetrics === 'true' && (req.user.role === 'admin' || req.user.role === 'faculty')) {
      // Get approval processing metrics
      if (approvalId) {
        const metrics = await ApprovalHistory.getProcessingMetrics(parseInt(approvalId));
        response.metrics = metrics;
      } else {
        // System-wide metrics for admins
        if (req.user.role === 'admin') {
          const systemMetrics = await getSystemApprovalMetrics();
          response.systemMetrics = systemMetrics;
        }
      }
    }

    res.json(response);

  } catch (error) {
    console.error("Get approval history error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch approval history"
    });
  }
});

// GET /api/approvals/timeline/:id - Get detailed timeline for specific approval
router.get("/timeline/:id", async (req, res) => {
  try {
    const approvalId = parseInt(req.params.id);

    // Get the approval first to check permissions
    const approval = await Approval.findByPk(approvalId, {
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "firstName", "lastName", "username"]
        },
        {
          model: User,
          as: "faculty",
          attributes: ["id", "firstName", "lastName", "username"]
        }
      ]
    });

    if (!approval) {
      return res.status(404).json({
        error: true,
        message: "Approval not found"
      });
    }

    // Check permissions
    if (req.user.role === 'student' && approval.studentId !== req.user.id) {
      return res.status(403).json({
        error: true,
        message: "Access denied"
      });
    }

    if (req.user.role === 'faculty' &&
        approval.facultyId !== req.user.id &&
        approval.reviewedBy !== req.user.id) {
      return res.status(403).json({
        error: true,
        message: "Access denied"
      });
    }

    // Get detailed timeline
    const timeline = await ApprovalHistory.getApprovalTimeline(approvalId);

    // Get processing metrics
    const metrics = await ApprovalHistory.getProcessingMetrics(approvalId);

    // Get workflow history from approval model (combines with audit trail)
    const workflowHistory = approval.getWorkflowHistory();

    res.json({
      success: true,
      approval: {
        id: approval.id,
        type: approval.type,
        status: approval.status,
        priority: approval.priority,
        student: approval.student,
        faculty: approval.faculty,
        requestData: approval.requestData,
        metadata: approval.metadata,
        createdAt: approval.createdAt,
        reviewedAt: approval.reviewedAt,
        processedAt: approval.processedAt
      },
      timeline: timeline,
      workflowHistory: workflowHistory,
      metrics: metrics
    });

  } catch (error) {
    console.error("Get approval timeline error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch approval timeline"
    });
  }
});

// GET /api/approvals/metrics - System-wide approval metrics (admin only)
router.get("/metrics", requireRole(["admin"]), async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      type,
      status,
      facultyId
    } = req.query;

    const systemMetrics = await getSystemApprovalMetrics({
      startDate,
      endDate,
      type,
      status,
      facultyId
    });

    res.json({
      success: true,
      metrics: systemMetrics
    });

  } catch (error) {
    console.error("Get approval metrics error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to fetch approval metrics"
    });
  }
});

// POST /api/approvals/:id/log - Log custom action (admin only)
router.post("/:id/log", requireRole(["admin"]), async (req, res) => {
  try {
    const approvalId = parseInt(req.params.id);
    const { action, comments, metadata } = req.body;

    // Verify approval exists
    const approval = await Approval.findByPk(approvalId);
    if (!approval) {
      return res.status(404).json({
        error: true,
        message: "Approval not found"
      });
    }

    // Log the custom action
    const historyEntry = await ApprovalHistory.logAction(
      approvalId,
      action,
      req.user.id,
      {
        comments,
        metadata,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.status(201).json({
      success: true,
      message: "Action logged successfully",
      historyEntry: {
        id: historyEntry.id,
        action: historyEntry.action,
        actionDescription: historyEntry.getActionDescription(),
        timestamp: historyEntry.createdAt
      }
    });

  } catch (error) {
    console.error("Log approval action error:", error);
    res.status(500).json({
      error: true,
      message: "Failed to log approval action"
    });
  }
});

// Helper function to get system-wide approval metrics
async function getSystemApprovalMetrics(filters = {}) {
  const {
    startDate,
    endDate,
    type,
    status,
    facultyId
  } = filters;

  // Build where clause for approvals
  let whereClause = {};

  if (startDate || endDate) {
    whereClause.createdAt = {};
    if (startDate) whereClause.createdAt[Op.gte] = new Date(startDate);
    if (endDate) whereClause.createdAt[Op.lte] = new Date(endDate);
  }

  if (type) whereClause.type = type;
  if (status) whereClause.status = status;
  if (facultyId) whereClause.facultyId = parseInt(facultyId);

  // Get basic counts
  const totalApprovals = await Approval.count({ where: whereClause });

  const statusCounts = await Approval.findAll({
    where: whereClause,
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['status'],
    raw: true
  });

  const typeCounts = await Approval.findAll({
    where: whereClause,
    attributes: [
      'type',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['type'],
    raw: true
  });

  // Get processing time metrics
  const processedApprovals = await Approval.findAll({
    where: {
      ...whereClause,
      status: 'processed',
      reviewedAt: { [Op.not]: null },
      processedAt: { [Op.not]: null }
    },
    attributes: ['id', 'createdAt', 'reviewedAt', 'processedAt']
  });

  const processingTimes = processedApprovals.map(approval => {
    const reviewTime = new Date(approval.reviewedAt) - new Date(approval.createdAt);
    const processTime = new Date(approval.processedAt) - new Date(approval.reviewedAt);
    const totalTime = new Date(approval.processedAt) - new Date(approval.createdAt);

    return {
      reviewTime,
      processTime,
      totalTime
    };
  });

  const avgReviewTime = processingTimes.length > 0
    ? processingTimes.reduce((sum, t) => sum + t.reviewTime, 0) / processingTimes.length
    : 0;

  const avgProcessTime = processingTimes.length > 0
    ? processingTimes.reduce((sum, t) => sum + t.processTime, 0) / processingTimes.length
    : 0;

  const avgTotalTime = processingTimes.length > 0
    ? processingTimes.reduce((sum, t) => sum + t.totalTime, 0) / processingTimes.length
    : 0;

  // Get faculty performance metrics
  const facultyMetrics = await Approval.findAll({
    where: {
      ...whereClause,
      reviewedBy: { [Op.not]: null }
    },
    attributes: [
      'reviewedBy',
      [sequelize.fn('COUNT', sequelize.col('id')), 'totalReviewed'],
      [sequelize.fn('AVG',
        sequelize.literal('EXTRACT(EPOCH FROM ("reviewedAt" - "createdAt")) * 1000')
      ), 'avgReviewTime']
    ],
    include: [{
      model: User,
      as: 'reviewedByUser',
      attributes: ['firstName', 'lastName', 'username']
    }],
    group: ['reviewedBy', 'reviewedByUser.id', 'reviewedByUser.firstName', 'reviewedByUser.lastName', 'reviewedByUser.username'],
    raw: false
  });

  return {
    overview: {
      totalApprovals,
      byStatus: statusCounts.reduce((acc, item) => {
        acc[item.status] = parseInt(item.count);
        return acc;
      }, {}),
      byType: typeCounts.reduce((acc, item) => {
        acc[item.type] = parseInt(item.count);
        return acc;
      }, {}),
    },
    timing: {
      averageReviewTime: Math.round(avgReviewTime),
      averageProcessTime: Math.round(avgProcessTime),
      averageTotalTime: Math.round(avgTotalTime),
      processedCount: processedApprovals.length
    },
    facultyPerformance: facultyMetrics.map(metric => ({
      faculty: metric.reviewedByUser,
      totalReviewed: parseInt(metric.getDataValue('totalReviewed')),
      avgReviewTime: Math.round(parseFloat(metric.getDataValue('avgReviewTime')) || 0)
    }))
  };
}

module.exports = router;