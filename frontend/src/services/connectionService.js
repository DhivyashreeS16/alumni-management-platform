import { getToken } from './authService';

/**
 * Send connection request from student to an alumnus
 */
export const sendConnectionRequest = async (alumniId) => {
  console.log('[DEBUG] API request start - POST /api/connections/request for alumniId:', alumniId);
  const token = getToken();
  console.log('[DEBUG] Retrieved JWT token:', token ? `${token.substring(0, 15)}...` : 'NONE');
  
  if (!token) {
    console.error('[DEBUG] API error - No token found');
    const err = new Error('Please login again');
    err.status = 401;
    throw err;
  }

  let response;
  try {
    response = await fetch('/api/connections/request', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ alumni_id: alumniId })
    });
  } catch (netErr) {
    console.error('[DEBUG] Network/API Error:', netErr);
    const err = new Error('Unable to send request');
    err.status = 0;
    throw err;
  }

  const data = await response.json().catch(() => ({}));
  console.log('[DEBUG] API Response status:', response.status, 'data:', data);

  if (!response.ok) {
    console.error('[DEBUG] API Error Response:', response.status, data);
    const err = new Error(data.message || 'Unable to send request');
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
};

/**
 * Get all connection requests sent by current student
 */
export const getSentRequests = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/connections/sent', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch sent connection requests.');
  }

  return data;
};

/**
 * Get all connection requests received by current alumnus
 */
export const getReceivedRequests = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/connections/received', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch received connection requests.');
  }

  return data;
};

/**
 * Accept a received connection request (Alumni only)
 */
export const acceptConnectionRequest = async (requestId) => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch(`/api/connections/${requestId}/accept`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to accept connection request.');
  }

  return data;
};

/**
 * Reject a received connection request (Alumni only)
 */
export const rejectConnectionRequest = async (requestId) => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch(`/api/connections/${requestId}/reject`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to reject connection request.');
  }

  return data;
};
