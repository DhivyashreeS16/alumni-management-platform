const express = require('express');
const router = express.Router();
const {
  getAvailableAssessments,
  getResumeSkillsTest,
  getSkillQuestions,
  submitAssessment,
  getMyResults
} = require('../controllers/assessmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// All assessment endpoints are protected and restricted to students
router.use(protect);
router.use(authorizeRoles('student'));

router.get('/available', getAvailableAssessments);
router.get('/resume-test', getResumeSkillsTest);
router.get('/my-results', getMyResults);
router.get('/:skill', getSkillQuestions);
router.post('/submit', submitAssessment);

module.exports = router;

