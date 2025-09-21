/**
 * Co-op Request API Routes
 * Handles co-op semester requests, timeline impact analysis, and approval workflow
 */

const express = require('express');
const router = express.Router();
const CoopLogic = require('../utils/coopLogic');
const BusinessLogic = require('../utils/businessLogic');
const { CoopRequest, CoopSemester, User } = require('../models');
const { authenticateToken } = require('../middleware/auth');

/**
 * @route POST /api/coop/analyze-impact
 * @desc Analyze timeline impact of proposed co-op semesters
 * @access Private (Student)
 * @body {
 *   studentId: number,
 *   proposedSemesters: [{semester: string, year: number, duration: string}],
 *   options?: {maxCreditsPerSemester?: number, allowSummerCourses?: boolean}
 * }
 */
router.post('/analyze-impact', authenticateToken, async (req, res) => {
  try {
    const { studentId, proposedSemesters, options } = req.body;

    // Validate input
    if (!studentId || !proposedSemesters || !Array.isArray(proposedSemesters)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: studentId and proposedSemesters array'
      });
    }

    // Authorization: students can only analyze their own impact, faculty/admin can analyze any
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({
        success: false,
        error: 'Students can only analyze their own co-op impact'
      });
    }

    // Perform timeline impact analysis using the new BusinessLogic method
    const impactAnalysis = await BusinessLogic.analyzeCoopImpact(studentId, proposedSemesters, options);

    res.json({
      success: true,
      data: impactAnalysis,
      message: 'Co-op timeline impact analysis completed successfully'
    });

  } catch (error) {
    console.error('Error analyzing co-op impact:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze co-op impact'
    });
  }
});

/**
 * @route POST /api/coop/validate-conflicts
 * @desc Validate co-op semester conflicts with existing schedule
 * @access Private (Student)
 */
router.post('/validate-conflicts', authenticateToken, async (req, res) => {
  try {
    const { studentId, proposedSemesters } = req.body;

    if (!studentId || !proposedSemesters) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: studentId and proposedSemesters'
      });
    }

    // Authorization check
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({
        success: false,
        error: 'Students can only validate their own conflicts'
      });
    }

    const conflictValidation = await CoopLogic.validateCoopSemesterConflicts(studentId, proposedSemesters);

    res.json({
      success: true,
      data: conflictValidation,
      message: 'Co-op conflict validation completed'
    });

  } catch (error) {
    console.error('Error validating co-op conflicts:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to validate co-op conflicts'
    });
  }
});

/**
 * @route POST /api/coop/requests
 * @desc Create a new co-op request
 * @access Private (Student)
 */
router.post('/requests', authenticateToken, async (req, res) => {
  try {
    const {
      requestedSemesters,
      coopType,
      duration,
      companyName,
      position,
      location,
      justification,
      careerGoals
    } = req.body;

    // Validate required fields
    if (!requestedSemesters || !justification) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: requestedSemesters and justification'
      });
    }

    // Students can only create requests for themselves
    const studentId = req.user.role === 'student' ? req.user.id : req.body.studentId;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID is required'
      });
    }

    // Perform timeline impact analysis for the request using new BusinessLogic method
    const impactAnalysis = await BusinessLogic.analyzeCoopImpact(studentId, requestedSemesters);

    // Create co-op request
    const coopRequest = await CoopRequest.create({
      studentId,
      requestedSemesters,
      coopType: coopType || 'industry',
      duration: duration || 'full',
      companyName,
      position,
      location,
      justification,
      careerGoals,
      academicImpact: impactAnalysis,
      status: 'draft',
      submittedAt: null
    });

    res.status(201).json({
      success: true,
      data: {
        request: coopRequest,
        impactAnalysis
      },
      message: 'Co-op request created successfully'
    });

  } catch (error) {
    console.error('Error creating co-op request:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create co-op request'
    });
  }
});

/**
 * @route GET /api/coop/requests
 * @desc Get co-op requests (student's own or all for faculty/admin)
 * @access Private
 */
router.get('/requests', authenticateToken, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};

    // Students can only see their own requests
    if (req.user.role === 'student') {
      whereClause.studentId = req.user.id;
    }

    // Filter by status if provided
    if (status) {
      whereClause.status = status;
    }

    const requests = await CoopRequest.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'firstName', 'lastName', 'username']
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'firstName', 'lastName', 'username'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: {
        requests: requests.rows,
        pagination: {
          total: requests.count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(requests.count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Error fetching co-op requests:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch co-op requests'
    });
  }
});

/**
 * @route GET /api/coop/requests/:id
 * @desc Get specific co-op request details
 * @access Private
 */
router.get('/requests/:id', authenticateToken, async (req, res) => {
  try {
    const requestId = req.params.id;

    const coopRequest = await CoopRequest.findByPk(requestId, {
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'firstName', 'lastName', 'username', 'email']
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'firstName', 'lastName', 'username'],
          required: false
        },
        {
          model: CoopSemester,
          as: 'coopSemesters'
        }
      ]
    });

    if (!coopRequest) {
      return res.status(404).json({
        success: false,
        error: 'Co-op request not found'
      });
    }

    // Authorization: students can only view their own requests
    if (req.user.role === 'student' && coopRequest.studentId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: coopRequest
    });

  } catch (error) {
    console.error('Error fetching co-op request:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch co-op request'
    });
  }
});

/**
 * @route PUT /api/coop/requests/:id
 * @desc Update co-op request
 * @access Private
 */
router.put('/requests/:id', authenticateToken, async (req, res) => {
  try {
    const requestId = req.params.id;
    const updates = req.body;

    const coopRequest = await CoopRequest.findByPk(requestId);

    if (!coopRequest) {
      return res.status(404).json({
        success: false,
        error: 'Co-op request not found'
      });
    }

    // Authorization: students can only update their own draft requests
    if (req.user.role === 'student') {
      if (coopRequest.studentId !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }

      if (coopRequest.status !== 'draft') {
        return res.status(400).json({
          success: false,
          error: 'Only draft requests can be modified'
        });
      }
    }

    // Re-analyze impact if semesters changed
    if (updates.requestedSemesters) {
      const impactAnalysis = await BusinessLogic.analyzeCoopImpact(
        coopRequest.studentId,
        updates.requestedSemesters
      );
      updates.academicImpact = impactAnalysis;
    }

    // Update the request
    await coopRequest.update(updates);

    const updatedRequest = await CoopRequest.findByPk(requestId, {
      include: [
        { model: User, as: 'student', attributes: ['id', 'firstName', 'lastName'] },
        { model: User, as: 'reviewer', attributes: ['id', 'firstName', 'lastName'], required: false }
      ]
    });

    res.json({
      success: true,
      data: updatedRequest,
      message: 'Co-op request updated successfully'
    });

  } catch (error) {
    console.error('Error updating co-op request:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update co-op request'
    });
  }
});

/**
 * @route POST /api/coop/requests/:id/submit
 * @desc Submit co-op request for review
 * @access Private (Student)
 */
router.post('/requests/:id/submit', authenticateToken, async (req, res) => {
  try {
    const requestId = req.params.id;

    const coopRequest = await CoopRequest.findByPk(requestId);

    if (!coopRequest) {
      return res.status(404).json({
        success: false,
        error: 'Co-op request not found'
      });
    }

    // Authorization: students can only submit their own requests
    if (req.user.role === 'student' && coopRequest.studentId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    if (coopRequest.status !== 'draft') {
      return res.status(400).json({
        success: false,
        error: 'Only draft requests can be submitted'
      });
    }

    // Update status to submitted
    await coopRequest.update({
      status: 'submitted',
      submittedAt: new Date()
    });

    res.json({
      success: true,
      data: coopRequest,
      message: 'Co-op request submitted for review successfully'
    });

  } catch (error) {
    console.error('Error submitting co-op request:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to submit co-op request'
    });
  }
});

/**
 * @route POST /api/coop/requests/:id/review
 * @desc Review co-op request (approve/deny)
 * @access Private (Faculty/Admin)
 */
router.post('/requests/:id/review', authenticateToken, async (req, res) => {
  try {
    const requestId = req.params.id;
    const { decision, reviewNotes } = req.body;

    // Only faculty and admin can review requests
    if (!['faculty', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Only faculty and administrators can review co-op requests'
      });
    }

    if (!decision || !['approved', 'denied'].includes(decision)) {
      return res.status(400).json({
        success: false,
        error: 'Valid decision (approved/denied) is required'
      });
    }

    const coopRequest = await CoopRequest.findByPk(requestId);

    if (!coopRequest) {
      return res.status(404).json({
        success: false,
        error: 'Co-op request not found'
      });
    }

    if (coopRequest.status !== 'submitted' && coopRequest.status !== 'under-review') {
      return res.status(400).json({
        success: false,
        error: 'Only submitted requests can be reviewed'
      });
    }

    // Update request with review decision
    const updateData = {
      status: decision,
      reviewerId: req.user.id,
      reviewNotes,
      approvedAt: decision === 'approved' ? new Date() : null
    };

    await coopRequest.update(updateData);

    // If approved, create co-op semester records
    if (decision === 'approved' && coopRequest.requestedSemesters) {
      for (const semester of coopRequest.requestedSemesters) {
        await CoopSemester.create({
          studentId: coopRequest.studentId,
          coopRequestId: requestId,
          semester: semester.semester,
          year: semester.year,
          duration: semester.duration || coopRequest.duration,
          companyName: coopRequest.companyName,
          position: coopRequest.position,
          location: coopRequest.location,
          status: 'planned'
        });
      }
    }

    const reviewedRequest = await CoopRequest.findByPk(requestId, {
      include: [
        { model: User, as: 'student', attributes: ['id', 'firstName', 'lastName'] },
        { model: User, as: 'reviewer', attributes: ['id', 'firstName', 'lastName'] },
        { model: CoopSemester, as: 'coopSemesters' }
      ]
    });

    res.json({
      success: true,
      data: reviewedRequest,
      message: `Co-op request ${decision} successfully`
    });

  } catch (error) {
    console.error('Error reviewing co-op request:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to review co-op request'
    });
  }
});

/**
 * @route DELETE /api/coop/requests/:id
 * @desc Delete/withdraw co-op request
 * @access Private
 */
router.delete('/requests/:id', authenticateToken, async (req, res) => {
  try {
    const requestId = req.params.id;

    const coopRequest = await CoopRequest.findByPk(requestId);

    if (!coopRequest) {
      return res.status(404).json({
        success: false,
        error: 'Co-op request not found'
      });
    }

    // Authorization: students can only delete their own requests
    if (req.user.role === 'student' && coopRequest.studentId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Students can only withdraw submitted requests, admin can delete any
    if (req.user.role === 'student' && !['draft', 'submitted'].includes(coopRequest.status)) {
      // Change status to withdrawn instead of deleting
      await coopRequest.update({ status: 'withdrawn' });

      res.json({
        success: true,
        message: 'Co-op request withdrawn successfully'
      });
    } else {
      // Admin can actually delete
      await coopRequest.destroy();

      res.json({
        success: true,
        message: 'Co-op request deleted successfully'
      });
    }

  } catch (error) {
    console.error('Error deleting co-op request:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete co-op request'
    });
  }
});

module.exports = router;