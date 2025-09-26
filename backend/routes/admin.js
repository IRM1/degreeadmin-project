// Structure for backend/routes/admin.js
const express = require('express');
const router = express.Router();
const {authenticateToken, requireRole} = require('../middleware/auth');
const BusinessLogic = require('../utils/businessLogic');
const {User} = require('../models');

// GET /api/admin/profile
// TODO: This is the first step. This is basic profile data for admin
router.get('/profile', authenticateToken, requireRole('admin'), async (req, res) => {
    // admin profile logic


});

// GET /api/admin/programs
// TODO: This is the second step. Uses BusinessLogic functions
router.get('/programs', authenticateToken, requireRole('admin'), async (req, res) => {
    // admin programs logic

});

// POST /api/admin/programs/request
// TODO: This is the third step. Uses BusinessLogic functions
router.post('/programs/request', authenticateToken, requireRole('admin'), async (req, res) => {

});

// GET /api/admin/schedule
// TODOL This is the fourth step. Uses BusinessLogic functions
router.get('/schedule', authenticateToken, requireRole('admin'), async (req, res) => {

});

// PUT /api/admin/profile
// TODO: This is the final step. Basic profile updates
router.put('/profile', authenticateToken, requireRole('admin'), async (req, res) => {

});

module.exports = router;