const express = require('express');
const router = express.Router();
const { getOpportunities, getOpportunityByIdHandler } = require('../controllers/opportunityController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/opportunities
 * @desc    Get all opportunities with AI skill relevance matching
 * @access  Private (JWT protected)
 */
router.get('/', protect, getOpportunities);

/**
 * @route   GET /api/opportunities/:id
 * @desc    Get detailed opportunity info by ID
 * @access  Private (JWT protected)
 */
router.get('/:id', protect, getOpportunityByIdHandler);

module.exports = router;
