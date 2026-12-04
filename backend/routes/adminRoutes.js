const express = require('express');
const router = express.Router();
const {
  getAdminUsers,
  getAdminAssessments,
  getAdminConnections,
  getAdminMatches
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// All admin routes require valid JWT + admin role
router.use(protect);
router.use(authorizeRoles('admin'));

// GET /api/admin/users
router.get('/users', getAdminUsers);

// GET /api/admin/assessments
router.get('/assessments', getAdminAssessments);

// GET /api/admin/connections
router.get('/connections', getAdminConnections);

// GET /api/admin/matches
router.get('/matches', getAdminMatches);

module.exports = router;

