import { getToken } from './authService';

/**
 * Fetch all registered users and summary counts for Admin User Management
 */
export const getAdminUsers = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch('/api/admin/users', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch admin user management data');
  }

  return data;
};

/**
 * Fetch all student assessment records & scores for Admin oversight
 */
export const getAdminAssessments = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch('/api/admin/assessments', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch assessment records');
  }

  return data;
};

/**
 * Fetch all connection requests & relationships for Admin oversight
 */
export const getAdminConnections = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch('/api/admin/connections', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch connection records');
  }

  return data;
};

/**
 * Fetch student-alumni skill matching overview for Admin oversight
 */
export const getAdminMatches = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch('/api/admin/matches', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch skill matching data');
  }

  return data;
};

