const { pool, getIsConnected } = require('../config/db');

// In-memory notifications store fallback
const memoryNotifications = new Map(); // userId => array of notification objects
let nextNotificationId = 1;

/**
 * Create a new notification record for a specific user
 */
const createNotification = async ({ userId, type = 'system', message, relatedId = null }) => {
  const numericUserId = Number(userId);
  const numericRelatedId = relatedId ? Number(relatedId) : null;
  const createdAt = new Date();

  if (getIsConnected()) {
    try {
      const [result] = await pool.query(
        `INSERT INTO notifications (user_id, type, message, related_id, is_read, created_at)
         VALUES (?, ?, ?, ?, 0, ?)`,
        [numericUserId, type, message, numericRelatedId, createdAt]
      );
      return {
        id: result.insertId,
        user_id: numericUserId,
        type,
        message,
        related_id: numericRelatedId,
        is_read: 0,
        created_at: createdAt
      };
    } catch (err) {
      console.warn('MySQL Save Warning (createNotification):', err.message);
    }
  }

  // Memory fallback storage
  const record = {
    id: nextNotificationId++,
    user_id: numericUserId,
    type,
    message,
    related_id: numericRelatedId,
    is_read: 0,
    created_at: createdAt
  };

  const userList = memoryNotifications.get(numericUserId) || [];
  userList.unshift(record);
  memoryNotifications.set(numericUserId, userList);
  return record;
};

/**
 * Get all notifications for a specific user
 */
const getNotificationsByUserId = async (userId) => {
  const numericUserId = Number(userId);

  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        `SELECT id, user_id, type, message, related_id, is_read, created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [numericUserId]
      );

      const unreadCount = rows.filter((r) => r.is_read === 0 || r.is_read === false).length;
      return {
        notifications: rows,
        unread_count: unreadCount
      };
    } catch (err) {
      console.warn('MySQL Query Warning (getNotificationsByUserId):', err.message);
    }
  }

  const userList = memoryNotifications.get(numericUserId) || [];
  const unreadCount = userList.filter((r) => r.is_read === 0).length;
  return {
    notifications: userList,
    unread_count: unreadCount
  };
};

/**
 * Mark a single notification as read
 */
const markNotificationAsRead = async (notificationId, userId) => {
  const numericNotificationId = Number(notificationId);
  const numericUserId = Number(userId);

  if (getIsConnected()) {
    try {
      await pool.query(
        `UPDATE notifications
         SET is_read = 1
         WHERE id = ? AND user_id = ?`,
        [numericNotificationId, numericUserId]
      );
      return true;
    } catch (err) {
      console.warn('MySQL Update Warning (markNotificationAsRead):', err.message);
    }
  }

  const userList = memoryNotifications.get(numericUserId) || [];
  const notif = userList.find((item) => item.id === numericNotificationId);
  if (notif) {
    notif.is_read = 1;
  }
  return true;
};

/**
 * Mark all notifications as read for a specific user
 */
const markAllNotificationsAsRead = async (userId) => {
  const numericUserId = Number(userId);

  if (getIsConnected()) {
    try {
      await pool.query(
        `UPDATE notifications
         SET is_read = 1
         WHERE user_id = ? AND is_read = 0`,
        [numericUserId]
      );
      return true;
    } catch (err) {
      console.warn('MySQL Update Warning (markAllNotificationsAsRead):', err.message);
    }
  }

  const userList = memoryNotifications.get(numericUserId) || [];
  userList.forEach((item) => {
    item.is_read = 1;
  });
  return true;
};

module.exports = {
  createNotification,
  getNotificationsByUserId,
  markNotificationAsRead,
  markAllNotificationsAsRead
};
