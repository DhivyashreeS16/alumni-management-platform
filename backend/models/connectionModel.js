const { pool, getIsConnected } = require('../config/db');
const { findById } = require('./userModel');

// In-memory fallback store for connection requests when MySQL server is offline
const memoryConnections = [];
let nextConnectionId = 1;

/**
 * Check if a connection request already exists between student and alumnus
 */
const findExistingRequest = async (studentId, alumniId) => {
  const numericStudentId = Number(studentId);
  const numericAlumniId = Number(alumniId);

  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM connection_requests WHERE student_id = ? AND alumni_id = ?',
        [numericStudentId, numericAlumniId]
      );
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL Query Warning (findExistingRequest):', err.message);
    }
  }

  return (
    memoryConnections.find(
      (req) => req.student_id === numericStudentId && req.alumni_id === numericAlumniId
    ) || null
  );
};

/**
 * Find connection request by ID
 */
const findRequestById = async (id) => {
  const numericId = Number(id);

  if (getIsConnected()) {
    try {
      const [rows] = await pool.query('SELECT * FROM connection_requests WHERE id = ?', [numericId]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL Query Warning (findRequestById):', err.message);
    }
  }

  return memoryConnections.find((req) => req.id === numericId) || null;
};

/**
 * Create a new connection request from student to alumnus
 */
const createConnectionRequest = async (studentId, alumniId) => {
  const numericStudentId = Number(studentId);
  const numericAlumniId = Number(alumniId);
  const now = new Date();

  if (getIsConnected()) {
    try {
      const [result] = await pool.query(
        `INSERT INTO connection_requests (student_id, alumni_id, status, created_at, updated_at)
         VALUES (?, ?, 'pending', ?, ?)`,
        [numericStudentId, numericAlumniId, now, now]
      );
      return {
        id: result.insertId,
        student_id: numericStudentId,
        alumni_id: numericAlumniId,
        status: 'pending',
        created_at: now,
        updated_at: now
      };
    } catch (err) {
      console.warn('MySQL Insert Warning (createConnectionRequest):', err.message);
    }
  }

  // Memory fallback storage
  const newRecord = {
    id: nextConnectionId++,
    student_id: numericStudentId,
    alumni_id: numericAlumniId,
    status: 'pending',
    created_at: now,
    updated_at: now
  };
  memoryConnections.push(newRecord);
  return newRecord;
};

/**
 * Get all connection requests sent by a student (with alumni details)
 */
const getSentRequests = async (studentId) => {
  const numericStudentId = Number(studentId);

  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        `SELECT 
           cr.id,
           cr.student_id,
           cr.alumni_id,
           cr.status,
           cr.created_at,
           cr.updated_at,
           u.name AS alumni_name,
           u.email AS alumni_email,
           u.department AS alumni_department,
           u.graduation_year AS alumni_graduation_year,
           u.company AS alumni_company
         FROM connection_requests cr
         JOIN users u ON cr.alumni_id = u.id
         WHERE cr.student_id = ?
         ORDER BY cr.created_at DESC`,
        [numericStudentId]
      );
      return rows;
    } catch (err) {
      console.warn('MySQL Query Warning (getSentRequests):', err.message);
    }
  }

  // Memory fallback query with joined alumni details
  const results = [];
  for (const cr of memoryConnections) {
    if (cr.student_id === numericStudentId) {
      const alumniUser = await findById(cr.alumni_id);
      results.push({
        id: cr.id,
        student_id: cr.student_id,
        alumni_id: cr.alumni_id,
        status: cr.status,
        created_at: cr.created_at,
        updated_at: cr.updated_at,
        alumni_name: alumniUser ? alumniUser.name : `Alumni #${cr.alumni_id}`,
        alumni_email: alumniUser ? alumniUser.email : 'alumni@alumninexus.ai',
        alumni_department: alumniUser ? alumniUser.department : 'Computer Science',
        alumni_graduation_year: alumniUser ? alumniUser.graduation_year : 2021,
        alumni_company: alumniUser ? alumniUser.company : 'Tech Partner'
      });
    }
  }
  return results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

/**
 * Get all connection requests received by an alumnus (with student details)
 */
const getReceivedRequests = async (alumniId) => {
  const numericAlumniId = Number(alumniId);

  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        `SELECT 
           cr.id,
           cr.student_id,
           cr.alumni_id,
           cr.status,
           cr.created_at,
           cr.updated_at,
           u.name AS student_name,
           u.email AS student_email,
           u.department AS student_department,
           u.graduation_year AS student_graduation_year
         FROM connection_requests cr
         JOIN users u ON cr.student_id = u.id
         WHERE cr.alumni_id = ?
         ORDER BY cr.created_at DESC`,
        [numericAlumniId]
      );
      return rows;
    } catch (err) {
      console.warn('MySQL Query Warning (getReceivedRequests):', err.message);
    }
  }

  // Memory fallback query with joined student details
  const results = [];
  for (const cr of memoryConnections) {
    if (cr.alumni_id === numericAlumniId) {
      const studentUser = await findById(cr.student_id);
      results.push({
        id: cr.id,
        student_id: cr.student_id,
        alumni_id: cr.alumni_id,
        status: cr.status,
        created_at: cr.created_at,
        updated_at: cr.updated_at,
        student_name: studentUser ? studentUser.name : `Student #${cr.student_id}`,
        student_email: studentUser ? studentUser.email : 'student@alumninexus.ai',
        student_department: studentUser ? studentUser.department : 'Computer Science',
        student_graduation_year: studentUser ? studentUser.graduation_year : 2025
      });
    }
  }
  return results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

/**
 * Get all connection requests across the system (For Admin Portal)
 */
const getAllConnections = async () => {
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        `SELECT 
           cr.id,
           cr.student_id,
           cr.alumni_id,
           cr.status,
           cr.created_at,
           cr.updated_at,
           stu.name AS student_name,
           stu.email AS student_email,
           stu.department AS student_department,
           alum.name AS alumni_name,
           alum.email AS alumni_email,
           alum.company AS alumni_company,
           alum.department AS alumni_department
         FROM connection_requests cr
         JOIN users stu ON cr.student_id = stu.id
         JOIN users alum ON cr.alumni_id = alum.id
         ORDER BY cr.created_at DESC`
      );
      return rows;
    } catch (err) {
      console.warn('MySQL Query Warning (getAllConnections):', err.message);
    }
  }

  // Memory fallback query with joined student & alumni details
  const results = [];
  for (const cr of memoryConnections) {
    const studentUser = await findById(cr.student_id);
    const alumniUser = await findById(cr.alumni_id);
    results.push({
      id: cr.id,
      student_id: cr.student_id,
      alumni_id: cr.alumni_id,
      status: cr.status,
      created_at: cr.created_at,
      updated_at: cr.updated_at,
      student_name: studentUser ? studentUser.name : `Student #${cr.student_id}`,
      student_email: studentUser ? studentUser.email : 'student@alumninexus.ai',
      student_department: studentUser ? studentUser.department : 'General',
      alumni_name: alumniUser ? alumniUser.name : `Alumni #${cr.alumni_id}`,
      alumni_email: alumniUser ? alumniUser.email : 'alumni@alumninexus.ai',
      alumni_company: alumniUser ? alumniUser.company : 'Industry Partner',
      alumni_department: alumniUser ? alumniUser.department : 'Engineering'
    });
  }
  return results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

/**
 * Update connection request status ('accepted' or 'rejected')
 */
const updateRequestStatus = async (id, newStatus) => {
  const numericId = Number(id);
  const now = new Date();

  if (getIsConnected()) {
    try {
      await pool.query(
        'UPDATE connection_requests SET status = ?, updated_at = ? WHERE id = ?',
        [newStatus, now, numericId]
      );
      return await findRequestById(numericId);
    } catch (err) {
      console.warn('MySQL Update Warning (updateRequestStatus):', err.message);
    }
  }

  // Memory fallback update
  const record = memoryConnections.find((req) => req.id === numericId);
  if (record) {
    record.status = newStatus;
    record.updated_at = now;
  }
  return record || null;
};

module.exports = {
  findExistingRequest,
  findRequestById,
  createConnectionRequest,
  getSentRequests,
  getReceivedRequests,
  getAllConnections,
  updateRequestStatus
};

