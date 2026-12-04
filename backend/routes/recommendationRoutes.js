const express = require('express');
const router = express.Router();
const { getAlumniRecommendations } = require('../controllers/recommendationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/recommendations/alumni
 * @desc    Get AI alumni recommendations for authenticated student
 * @access  Private (JWT protected, Student role only)
 */
router.get('/alumni', protect, authorizeRoles('student'), getAlumniRecommendations);

module.exports = router;
