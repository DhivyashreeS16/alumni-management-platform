import { getToken } from './authService';

/**
 * Fetch personalized alumni recommendations for authenticated student based on Cosine Similarity
 */
export const getAlumniRecommendations = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/recommendations/alumni', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch alumni recommendations.');
  }

  return data;
};
