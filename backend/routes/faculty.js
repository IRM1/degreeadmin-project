// Structure for backend/routes/faculty.js
const express = require('express');
const router = express.Router();
const {authenticateToken, requireRole} = require('../middleware/auth');

