const express = require('express');
const router = express.Router();
const { getSkills, updateSkills } = require('../controllers/alumniController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected routes (Alumni only)
router.use(protect);
router.use(authorizeRoles('alumni'));

router.get('/skills', getSkills);
router.put('/skills', updateSkills);

module.exports = router;
