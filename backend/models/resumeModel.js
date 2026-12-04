const { pool, getIsConnected } = require('../config/db');
const fs = require('fs');

// In-memory store fallback when MySQL server is offline during development
const memoryResumes = new Map();
let nextResumeId = 1;

/**
 * Find resume record by user ID
 */
const findResumeByUserId = async (userId) => {
  const numericUserId = Number(userId);
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        'SELECT id, user_id, original_filename, stored_filename, file_path, file_size, uploaded_at FROM resumes WHERE user_id = ?',
        [numericUserId]
      );
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL Query Warning (findResumeByUserId):', err.message);
    }
  }
  return memoryResumes.get(numericUserId) || null;
};

/**
 * Create or update resume record
 */
const saveOrUpdateResume = async (resumeData) => {
  const { userId, originalFilename, storedFilename, filePath, fileSize } = resumeData;
  const numericUserId = Number(userId);

  // Remove previous resume physical file if existing
  const existing = await findResumeByUserId(numericUserId);
  if (existing && existing.file_path && fs.existsSync(existing.file_path) && existing.file_path !== filePath) {
    try {
      fs.unlinkSync(existing.file_path);
    } catch (e) {
      console.warn('Warning removing old resume file:', e.message);
    }
  }

  const uploadedAt = new Date();

  if (getIsConnected()) {
    try {
      await pool.query(
        `INSERT INTO resumes (user_id, original_filename, stored_filename, file_path, file_size, uploaded_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           original_filename = VALUES(original_filename),
           stored_filename = VALUES(stored_filename),
           file_path = VALUES(file_path),
           file_size = VALUES(file_size),
           uploaded_at = VALUES(uploaded_at)`,
        [numericUserId, originalFilename, storedFilename, filePath, fileSize, uploadedAt]
      );
      const [rows] = await pool.query('SELECT * FROM resumes WHERE user_id = ?', [numericUserId]);
      return rows[0];
    } catch (err) {
      console.warn('MySQL Save Warning (saveOrUpdateResume):', err.message);
    }
  }

  // Fallback in-memory storage
  const resumeRecord = {
    id: existing ? existing.id : nextResumeId++,
    user_id: numericUserId,
    original_filename: originalFilename,
    stored_filename: storedFilename,
    file_path: filePath,
    file_size: fileSize,
    uploaded_at: uploadedAt
  };
  memoryResumes.set(numericUserId, resumeRecord);
  return resumeRecord;
};

/**
 * Delete resume record and remove physical file
 */
const deleteResumeByUserId = async (userId) => {
  const numericUserId = Number(userId);
  const existing = await findResumeByUserId(numericUserId);

  if (!existing) return false;

  // Unlink file from disk
  if (existing.file_path && fs.existsSync(existing.file_path)) {
    try {
      fs.unlinkSync(existing.file_path);
    } catch (e) {
      console.warn('Warning unlinking resume file:', e.message);
    }
  }

  if (getIsConnected()) {
    try {
      await pool.query('DELETE FROM resumes WHERE user_id = ?', [numericUserId]);
    } catch (err) {
      console.warn('MySQL Delete Warning (deleteResumeByUserId):', err.message);
    }
  }

  memoryResumes.delete(numericUserId);
  return true;
};

module.exports = {
  findResumeByUserId,
  saveOrUpdateResume,
  deleteResumeByUserId
};
