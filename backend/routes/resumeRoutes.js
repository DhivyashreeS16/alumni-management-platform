const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadSingleResume } = require('../middleware/uploadMiddleware');
const {
  uploadResume,
  getMyResume,
  deleteMyResume,
  analyzeResume,
  getMyAnalysis
} = require('../controllers/resumeController');

// All resume routes require authentication and student role
router.use(protect);
router.use(authorizeRoles('student'));

router.post('/upload', uploadSingleResume, uploadResume);
router.get('/me', getMyResume);
router.delete('/me', deleteMyResume);

router.post('/analyze', analyzeResume);
router.get('/analysis/me', getMyAnalysis);

module.exports = router;
