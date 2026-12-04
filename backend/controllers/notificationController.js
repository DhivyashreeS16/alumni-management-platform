const {
  getNotificationsByUserId,
  markNotificationAsRead,
  markAllNotificationsAsRead
} = require('../models/notificationModel');

/**
 * @desc    Get authenticated user's notifications and unread count
 * @route   GET /api/notifications
 * @access  Private (JWT Protected)
 */
const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await getNotificationsByUserId(userId);

    res.status(200).json({
      status: 'success',
      message: 'Notifications fetched successfully',
      data: {
        total_count: result.notifications.length,
        unread_count: result.unread_count,
        notifications: result.notifications
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark single notification as read
 * @route   PUT /api/notifications/:id/read
 * @access  Private (JWT Protected)
 */
const markAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await markNotificationAsRead(id, userId);

    res.status(200).json({
      status: 'success',
      message: 'Notification marked as read successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all notifications as read for current user
 * @route   PUT /api/notifications/read-all
 * @access  Private (JWT Protected)
 */
const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;

    await markAllNotificationsAsRead(userId);

    res.status(200).json({
      status: 'success',
      message: 'All notifications marked as read successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
