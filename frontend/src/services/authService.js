const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const getToken = () => localStorage.getItem('alumni_nexus_token');
export const setToken = (token) => localStorage.setItem('alumni_nexus_token', token);
export const removeToken = () => localStorage.removeItem('alumni_nexus_token');

/**
 * Register a student or alumni account
 */
export const registerUser = async (userData) => {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Registration failed');
  }
  if (data.data?.token) {
    setToken(data.data.token);
  }
  return data;
};

/**
 * Login user (Student, Alumni, or Admin)
 */
export const loginUser = async (credentials) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }
  if (data.data?.token) {
    setToken(data.data.token);
  }
  return data;
};

/**
 * Get current authenticated profile
 */
export const getMe = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch('/api/auth/me', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch user profile');
  }
  return data;
};

/**
 * Test Admin-Only privileged endpoint
 */
export const getAdminData = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch('/api/auth/admin-only', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Admin authorization test failed');
  }
  return data;
};
