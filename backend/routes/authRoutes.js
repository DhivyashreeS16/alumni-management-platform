const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, getAdminData } = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected routes
router.get('/me', protect, getMe);
router.get('/admin-only', protect, authorizeRoles('admin'), getAdminData);

module.exports = router;
