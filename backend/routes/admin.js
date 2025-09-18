const express = require('express');
const router = express.Router();
const {authenticateToken, requireRole} = require('../middleware/auth');

// TODO: Add admin routes here

module.exports = router;