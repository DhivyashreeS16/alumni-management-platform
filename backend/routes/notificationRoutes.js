const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/notifications
 * @desc    Get user notifications and unread count
 * @access  Private (JWT protected)
 */
router.get('/', protect, getNotifications);

/**
 * @route   PUT /api/notifications/read-all
 * @desc    Mark all user notifications as read
 * @access  Private (JWT protected)
 */
router.put('/read-all', protect, markAllAsRead);

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Mark a specific notification as read
 * @access  Private (JWT protected)
 */
router.put('/:id/read', protect, markAsRead);

module.exports = router;
