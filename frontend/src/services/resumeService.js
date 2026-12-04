import { getToken } from './authService';

/**
 * Upload or replace student resume (PDF only, max 5MB)
 */
export const uploadResume = async (file) => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const formData = new FormData();
  formData.append('resume', file);

  const response = await fetch('/api/resume/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Resume upload failed.');
  }

  return data;
};

/**
 * Fetch authenticated student's active resume metadata
 */
export const getMyResume = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/resume/me', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch resume metadata.');
  }

  return data;
};

/**
 * Delete authenticated student's active resume
 */
export const deleteMyResume = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/resume/me', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete resume.');
  }

  return data;
};

/**
 * Trigger text extraction and skill analysis on uploaded resume
 */
export const analyzeResume = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/resume/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Skill analysis failed.');
  }

  return data;
};

/**
 * Fetch student's skill analysis metadata & detected skills
 */
export const getMyAnalysis = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/resume/analysis/me', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch skill analysis.');
  }

  return data;
};
