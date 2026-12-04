const { pool, getIsConnected } = require('../config/db');

// In-memory store fallback when MySQL server is offline during development
const memoryAnalyses = new Map();
let nextAnalysisId = 1;

/**
 * Find analysis by user ID
 */
const findAnalysisByUserId = async (userId) => {
  const numericUserId = Number(userId);
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        'SELECT id, user_id, resume_id, extracted_text, detected_skills, analyzed_at FROM resume_analyses WHERE user_id = ?',
        [numericUserId]
      );
      if (rows.length > 0) {
        const row = rows[0];
        let skills = row.detected_skills;
        if (typeof skills === 'string') {
          try {
            skills = JSON.parse(skills);
          } catch (e) {
            skills = [];
          }
        }
        return {
          ...row,
          detected_skills: Array.isArray(skills) ? skills : []
        };
      }
    } catch (err) {
      console.warn('MySQL Query Warning (findAnalysisByUserId):', err.message);
    }
  }
  return memoryAnalyses.get(numericUserId) || null;
};

/**
 * Save or update analysis record
 */
const saveOrUpdateAnalysis = async (analysisData) => {
  const { userId, resumeId, extractedText, detectedSkills } = analysisData;
  const numericUserId = Number(userId);
  const numericResumeId = Number(resumeId);
  const analyzedAt = new Date();
  const jsonSkills = JSON.stringify(detectedSkills || []);

  const existing = await findAnalysisByUserId(numericUserId);

  if (getIsConnected()) {
    try {
      await pool.query(
        `INSERT INTO resume_analyses (user_id, resume_id, extracted_text, detected_skills, analyzed_at)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           resume_id = VALUES(resume_id),
           extracted_text = VALUES(extracted_text),
           detected_skills = VALUES(detected_skills),
           analyzed_at = VALUES(analyzed_at)`,
        [numericUserId, numericResumeId, extractedText, jsonSkills, analyzedAt]
      );
      return await findAnalysisByUserId(numericUserId);
    } catch (err) {
      console.warn('MySQL Save Warning (saveOrUpdateAnalysis):', err.message);
    }
  }

  // Memory fallback storage
  const record = {
    id: existing ? existing.id : nextAnalysisId++,
    user_id: numericUserId,
    resume_id: numericResumeId,
    extracted_text: extractedText,
    detected_skills: detectedSkills,
    analyzed_at: analyzedAt
  };
  memoryAnalyses.set(numericUserId, record);
  return record;
};

module.exports = {
  findAnalysisByUserId,
  saveOrUpdateAnalysis
};
