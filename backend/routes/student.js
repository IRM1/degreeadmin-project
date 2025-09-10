// Example structure for backend/routes/student.js
const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const BusinessLogic = require('../utils/businessLogic');
const {User} = require('../models');

// GET /api/student/profile
// TODO: This is the first step. This is basic profile data for Student
router.get('/profile', authenticateToken, requireRole('student'), async (req, res) => {
    // Student profile logic
    try {
        // req.user contains authenticated user info
        const userId = req.user.id;

        // Retrieve user profile from DB
        const user = await User.findByPk(userId);

        res.json({
            id: userId,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role
        });

    } catch (error) {
        res.status(500).json({error: "Failed to fetch profile. These are my own words"});
    }
});

// GET /api/student/programs
// TODO: This is the second step. Uses BusinessLogic functions
router.get('/programs', authenticateToken, requireRole('student'), async (req, res) => {
    // Student programs logic
    try{
        const userId = req.user.id;
        const user = await User.findByPk(userId);

        res.json({
            programs: user.programs
        })
    } catch (error) {
        res.status(500).json({error: "Failed to fetch programs, from student.js"});
    };
});

// POST /api/student/programs/request
// TODO: This is the third step. Uses BusinessLogic functions
router.post('/programs/request', authenticateToken, requireRole('student'), async (req, res) => {

});

// GET /api/student/schedule
// TODOL This is the fourth step. Uses BusinessLogic functions
router.get('/schedule', authenticateToken, requireRole('student'), async (req, res) => {

});

// PUT /api/student/profile
// TODO: This is the final step. Basic profile updates
router.put('/profile', authenticateToken, requireRole('student'), async (req, res) => {

});

module.exports = router;