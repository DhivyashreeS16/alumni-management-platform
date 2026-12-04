import { getToken } from './authService';

/**
 * Fetch all notifications and unread count for current user
 */
export const getNotifications = async () => {
  const token = getToken();
  if (!token) {
    throw new Error('No active session token found. Please log in.');
  }

  const response = await fetch('/api/notifications', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch notifications.');
  }

  return data;
};

/**
 * Mark single notification as read
 */
export const markNotificationAsRead = async (id) => {
  const token = getToken();
  if (!token) {
    throw new Error('No active session token found. Please log in.');
  }

  const response = await fetch(`/api/notifications/${id}/read`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to mark notification as read.');
  }

  return data;
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = async () => {
  const token = getToken();
  if (!token) {
    throw new Error('No active session token found. Please log in.');
  }

  const response = await fetch('/api/notifications/read-all', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to mark all notifications as read.');
  }

  return data;
};
