import { getToken } from './authService';

/**
 * Fetch list of available skill assessments for authenticated student
 */
export const getAvailableAssessments = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/assessments/available', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch available skill assessments.');
  }

  return data;
};

/**
 * Fetch questions for a dynamic test based on student's real detected resume skills
 */
export const getResumeSkillsTest = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/assessments/resume-test', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to generate resume skills assessment.');
  }

  return data;
};

/**
 * Fetch questions to start an assessment for a specific skill
 * @param {string} skill 
 */
export const getAssessmentQuestions = async (skill) => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch(`/api/assessments/${encodeURIComponent(skill)}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `Failed to fetch questions for ${skill}.`);
  }

  return data;
};

/**
 * Submit assessment answers for evaluation
 * @param {string} skill 
 * @param {Object} answers Map of question ID to chosen option index
 * @param {Array<string>} question_ids Optional list of question IDs
 */
export const submitAssessment = async (skill, answers, question_ids = null) => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/assessments/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ skill, answers, question_ids })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to submit skill assessment.');
  }

  return data;
};

/**
 * Fetch student's completed assessments and verified skill badges
 */
export const getMyAssessmentResults = async () => {
  const token = getToken();
  if (!token) throw new Error('No authentication token found. Please log in.');

  const response = await fetch('/api/assessments/my-results', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch assessment results.');
  }

  return data;
};
