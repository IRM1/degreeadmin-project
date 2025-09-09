// Example structure for backend/routes/student.js
const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const BusinessLogic = require('../utils/businessLogic');

// GET /api/student/profile
// TODO: This is the first step. This is basic profile data for Student
router.get('/profile', authenticateToken, requireRole('student'), async (req, res) => {
    // Student profile logic


});

// GET /api/student/programs
// TODO: This is the second step. Uses BusinessLogic functions
router.get('/programs', authenticateToken, requireRole('student'), async (req, res) => {
    // Student programs logic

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