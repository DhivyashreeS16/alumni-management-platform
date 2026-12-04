import { getToken } from './authService';

/**
 * Fetch authenticated alumni's profile skills
 */
export const getAlumniSkills = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/alumni/skills', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch alumni skills.');
  }

  return data;
};

/**
 * Update authenticated alumni's profile skills
 * @param {Array<string>} skills 
 */
export const updateAlumniSkills = async (skills) => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/alumni/skills', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ skills })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update alumni skills.');
  }

  return data;
};
