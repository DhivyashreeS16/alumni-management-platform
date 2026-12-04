const { pool, getIsConnected } = require('../config/db');

// In-memory store fallback when MySQL is in development fallback mode
const memoryAssessments = [];
let nextAssessmentId = 1;

/**
 * Save student assessment result (Stores single/latest 20-question assessment record)
 * @param {Object} data 
 * @returns {Promise<Object>}
 */
const saveAssessmentResult = async ({
  studentId,
  skill = 'Resume Skills Assessment',
  score,
  totalQuestions = 20,
  correctAnswers,
  percentage,
  passed
}) => {
  const numericStudentId = Number(studentId);
  const numericCorrect = Number(correctAnswers !== undefined ? correctAnswers : score);
  const numericTotal = Number(totalQuestions || 20);
  const numericPercentage = Number(percentage !== undefined ? percentage : Math.round((numericCorrect / numericTotal) * 100));
  const isPassed = (passed !== undefined ? Boolean(passed) : numericPercentage >= 70) ? 1 : 0;
  const completedAt = new Date();

  if (getIsConnected()) {
    try {
      const [result] = await pool.query(
        `INSERT INTO student_assessments (student_id, skill, score, total_questions, correct_answers, passed, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [numericStudentId, skill, numericPercentage, numericTotal, numericCorrect, isPassed, completedAt]
      );
      return {
        id: result.insertId,
        student_id: numericStudentId,
        skill,
        score: numericCorrect,
        percentage: numericPercentage,
        total_questions: numericTotal,
        correct_answers: numericCorrect,
        passed: Boolean(isPassed),
        completed_at: completedAt
      };
    } catch (err) {
      console.warn('MySQL Save Assessment Warning:', err.message);
    }
  }

  // Memory fallback
  const record = {
    id: nextAssessmentId++,
    student_id: numericStudentId,
    skill,
    score: numericCorrect,
    percentage: numericPercentage,
    total_questions: numericTotal,
    correct_answers: numericCorrect,
    passed: Boolean(isPassed),
    completed_at: completedAt
  };
  memoryAssessments.push(record);
  return record;
};

/**
 * Get all assessment attempts for a student
 * @param {number} studentId 
 * @returns {Promise<Array<Object>>}
 */
const getAssessmentsByStudentId = async (studentId) => {
  const numericStudentId = Number(studentId);
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        `SELECT id, student_id, skill, score, total_questions, correct_answers, passed, completed_at
         FROM student_assessments
         WHERE student_id = ?
         ORDER BY completed_at DESC, id DESC`,
        [numericStudentId]
      );
      return rows.map((r) => {
        const total = Number(r.total_questions) || 20;
        const correct = Number(r.correct_answers !== undefined ? r.correct_answers : r.score);
        const pct = Math.round((correct / total) * 100);
        return {
          id: r.id,
          student_id: r.student_id,
          skill: r.skill,
          score: correct,
          percentage: pct,
          total_questions: total,
          correct_answers: correct,
          passed: Boolean(r.passed),
          completed_at: r.completed_at
        };
      });
    } catch (err) {
      console.warn('MySQL Query Assessments Warning:', err.message);
    }
  }

  // Memory fallback
  return memoryAssessments
    .filter((a) => a.student_id === numericStudentId)
    .sort((a, b) => (new Date(b.completed_at) - new Date(a.completed_at)) || (b.id - a.id));
};

/**
 * Get the latest assessment attempt for a student
 * @param {number} studentId 
 * @returns {Promise<Object|null>}
 */
const getLatestAssessmentByStudentId = async (studentId) => {
  const attempts = await getAssessmentsByStudentId(studentId);
  return attempts.length > 0 ? attempts[0] : null;
};

/**
 * Check if a student has completed and passed the single 20-question assessment (score >= 14/20, percentage >= 70%)
 * @param {number} studentId 
 * @returns {Promise<boolean>}
 */
const hasStudentPassedAssessment = async (studentId) => {
  const latest = await getLatestAssessmentByStudentId(studentId);
  if (!latest) return false;
  return Number(latest.total_questions) === 20 && Boolean(latest.passed) === true && Number(latest.percentage) >= 70;
};

/**
 * Get latest passed assessment for a student
 * @param {number} studentId 
 * @returns {Promise<Object|null>}
 */
const getLatestPassedAssessment = async (studentId) => {
  const latest = await getLatestAssessmentByStudentId(studentId);
  if (latest && latest.passed && Number(latest.percentage) >= 70) {
    return latest;
  }
  return null;
};

/**
 * Get latest assessment attempt for each skill for a student (for badges / backward compatibility)
 * @param {number} studentId 
 * @returns {Promise<Array<Object>>}
 */
const getLatestAssessmentsByStudentId = async (studentId) => {
  const allAttempts = await getAssessmentsByStudentId(studentId);
  return allAttempts.slice(0, 1);
};

/**
 * Get all assessment records across the system (For Admin Portal)
 * @returns {Promise<Array<Object>>}
 */
const getAllAssessments = async () => {
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        `SELECT 
           sa.id,
           sa.student_id,
           sa.skill,
           sa.score,
           sa.total_questions,
           sa.correct_answers,
           sa.passed,
           sa.completed_at,
           u.name AS student_name,
           u.email AS student_email,
           u.department AS student_department
         FROM student_assessments sa
         JOIN users u ON sa.student_id = u.id
         ORDER BY sa.completed_at DESC`
      );
      return rows.map((r) => {
        const total = Number(r.total_questions) || 20;
        const correct = Number(r.correct_answers !== undefined ? r.correct_answers : r.score);
        const pct = Math.round((correct / total) * 100);
        return {
          ...r,
          score: correct,
          percentage: pct,
          total_questions: total,
          correct_answers: correct,
          passed: Boolean(r.passed)
        };
      });
    } catch (err) {
      console.warn('MySQL Query Warning (getAllAssessments):', err.message);
    }
  }

  // Memory fallback with user details
  const { findById } = require('./userModel');
  const results = [];
  for (const a of memoryAssessments) {
    const studentUser = await findById(a.student_id);
    results.push({
      ...a,
      student_name: studentUser ? studentUser.name : `Student #${a.student_id}`,
      student_email: studentUser ? studentUser.email : 'student@alumninexus.ai',
      student_department: studentUser ? studentUser.department : 'General'
    });
  }
  return results.sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));
};

module.exports = {
  saveAssessmentResult,
  getAssessmentsByStudentId,
  getLatestAssessmentByStudentId,
  getLatestAssessmentsByStudentId,
  hasStudentPassedAssessment,
  getLatestPassedAssessment,
  getAllAssessments
};
