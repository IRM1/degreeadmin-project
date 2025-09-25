// Structure for backend/routes/faculty.js
const express = require('express');
const router = express.Router();
const {authenticateToken, requireRole} = require('../middleware/auth');
const {User, Program, UserProgram, Course, Schedule, Approval, Notification} = require('../models');
const {Op} = require('sequelize');

// GET /api/faculty/dashboard
router.get('/dashboard', authenticateToken, requireRole('faculty'), async (req, res) => {

    try{
        const facultyId = req.user.id;
        console.log('Faculty ID: ', facultyId);

        // Get faculty info
        const faculty = await User.findByPk(facultyId, {
            attributes: ['id', 'firstName', 'lastName', 'email']
        });
        console.log('Faculty found: ', faculty);

        // Get advisees
        const advisees = await User.findAll({
            where: { advisorId: facultyId, role: 'student' },
            attributes: ['id', 'firstName', 'lastName', 'username'],
            // include: [{
            //     model: UserProgram,
            //     include: [{ model: Program }]
            // }]
        })

        // Get pending approvals TODO: uncomment when approval endpoints are implemented
        // const pendingApprovals = await Approval.findAll({
        //     where: {
        //         facultyId: facultyId,
        //         status: 'pending'
        //     },
        //     include: [{
        //         model: User,
        //         as: 'Student',
        //         attributes: ['firstName', 'lastName']
        //     }]
        // });

        res.json({
            success: true,
            data: {
                faculty,
                advisees,
                // pendingApprovals: pendingApprovals || [],
                pendingApprovals: [],
                status: {
                    totalAdvisees: advisees.length,
                    pendingApprovals: 0
                    // pendingApprovals: pendingApprovals.length
                }
            }
        });
    } catch (error) {
        console.error("Get faculty dashboard error: ", error);
        res.status(500).send({
            success: false,
            error: "Failed to get faculty dashboard"
        });
    }
});

// TODO: First 4 Endpoints are priority
// GET /api/faculty/pending-approvals
router.get('/pending-approvals', authenticateToken, requireRole('faculty'), async (req, res) => {

    try{



    } catch (error) {
        console.error("Get pending approvals error: ", error);
        res.status(500).json({
            error: true,
            message: "Failed to get pending approvals"
        });
    }
});

// GET /api/faculty/approvals/:id/approve
router.post('/approvals/:id/approve', authenticateToken, requireRole('faculty'), async (req, res) => {

    try{



    } catch (error) {
        console.error("Get approvals error: ", error);
        res.status(500).json({
            error: true,
            message: "Failed to get approvals"
        });
    }
});

// POST /api/faculty/approvals/:id/deny
router.post('/approvals/:id/deny', authenticateToken, requireRole('faculty'), async (req, res) => {

    try{



    } catch (error) {
        console.error("Get denials error: ", error);
        res.status(500).json({
            error: true,
            message: "Failed to get denials"
        });
    }
});

// GET /api/faculty/advisees
router.get('/advisees', authenticateToken, requireRole('faculty'), async (req, res) => {

    try{



    } catch (error) {
        console.error("Get advises error: ", error);
        res.status(500).json({
            error: true,
            message: "Failed to get advises"
        });
    }
});




// TODO: Next 3 Endpoints are secondary objectives
// GET /api/faculty/advisees/:id/profile
router.get('/advisees/:id/profile', authenticateToken, requireRole('faculty'), async (req, res) => {
    // Individual student details


});

// GET /api/faculty/advisees/:id/schedule
router.get('/advisees/:id/schedule', authenticateToken, requireRole('faculty'), async (req, res) => {
    // Student's current schedule


});

// POST api/faculty/advisees/:id/notes
router.post('/advisees/:id/notes', authenticateToken, requireRole('faculty'), async (req, res) => {
    // Add advisor notes


});

module.exports = router;