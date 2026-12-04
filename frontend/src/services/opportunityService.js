import { getToken } from './authService';

/**
 * Fetch all opportunities prioritized by student skill relevance
 */
export const getOpportunities = async () => {
  const token = getToken();
  if (!token) {
    throw new Error('No active session token found. Please log in.');
  }

  const response = await fetch('/api/opportunities', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch opportunities.');
  }

  return data;
};

/**
 * Fetch single opportunity details by ID
 */
export const getOpportunityById = async (id) => {
  const token = getToken();
  if (!token) {
    throw new Error('No active session token found. Please log in.');
  }

  const response = await fetch(`/api/opportunities/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `Failed to fetch details for opportunity ID ${id}.`);
  }

  return data;
};
