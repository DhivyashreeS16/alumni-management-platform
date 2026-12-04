const { pool, getIsConnected } = require('../config/db');

// In-memory store fallback when live MySQL server is not running locally
const memoryUsers = [];
let nextId = 1;

const seedAlumniUsers = [
  { id: 101, name: 'Sarah Jenkins', email: 'sarah.jenkins@alumninexus.ai', role: 'alumni', department: 'Computer Science', graduation_year: 2021, company: 'Google' },
  { id: 102, name: 'Mark Miller', email: 'mark.miller@alumninexus.ai', role: 'alumni', department: 'Data Science', graduation_year: 2020, company: 'Microsoft' },
  { id: 103, name: 'Priya Sharma', email: 'priya.sharma@alumninexus.ai', role: 'alumni', department: 'Information Technology', graduation_year: 2019, company: 'Amazon' },
  { id: 104, name: 'David Chen', email: 'david.chen@alumninexus.ai', role: 'alumni', department: 'Computer Science', graduation_year: 2022, company: 'OpenAI' },
  { id: 105, name: 'Elena Rostova', email: 'elena.rostova@alumninexus.ai', role: 'alumni', department: 'Software Engineering', graduation_year: 2020, company: 'Meta' },
  { id: 106, name: 'James Wilson', email: 'james.wilson@alumninexus.ai', role: 'alumni', department: 'Computer Science', graduation_year: 2018, company: 'Apple' },
  { id: 107, name: 'Alex Rodriguez', email: 'alex.rodriguez@alumninexus.ai', role: 'alumni', department: 'Cybersecurity', graduation_year: 2019, company: 'Palo Alto Networks' }
];

/**
 * Find user by email
 */
const findByEmail = async (email) => {
  if (!email) return null;
  const normalizedEmail = email.toLowerCase().trim();
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query('SELECT * FROM users WHERE LOWER(email) = ?', [normalizedEmail]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL Query Warning (findByEmail):', err.message);
    }
  }
  const memUser = memoryUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (memUser) return memUser;
  return seedAlumniUsers.find((u) => u.email.toLowerCase() === normalizedEmail) || null;
};

/**
 * Find user by ID
 */
const findById = async (id) => {
  const numericId = Number(id);
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        'SELECT id, name, email, role, department, graduation_year, company, created_at FROM users WHERE id = ?',
        [numericId]
      );
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL Query Warning (findById):', err.message);
    }
  }
  const user = memoryUsers.find((u) => u.id === numericId);
  if (user) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  const seedAlumni = seedAlumniUsers.find((u) => u.id === numericId);
  if (seedAlumni) return seedAlumni;
  return null;
};

/**
 * Create a new user in database
 */
const createUser = async (userData) => {
  const { name, email, password, role, department, graduation_year, company } = userData;
  const normalizedEmail = email.toLowerCase().trim();

  if (getIsConnected()) {
    try {
      const [result] = await pool.query(
        'INSERT INTO users (name, email, password, role, department, graduation_year, company) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          name,
          normalizedEmail,
          password,
          role || 'student',
          department || null,
          graduation_year ? Number(graduation_year) : null,
          company || null
        ]
      );
      const newUserId = result.insertId;
      return {
        id: newUserId,
        name,
        email: normalizedEmail,
        role: role || 'student',
        department: department || null,
        graduation_year: graduation_year ? Number(graduation_year) : null,
        company: company || null
      };
    } catch (err) {
      console.warn('MySQL Insert Warning (createUser):', err.message);
    }
  }

  // Memory store fallback
  const newUser = {
    id: nextId++,
    name,
    email: normalizedEmail,
    password,
    role: role || 'student',
    department: department || null,
    graduation_year: graduation_year ? Number(graduation_year) : null,
    company: company || null,
    created_at: new Date()
  };
  memoryUsers.push(newUser);
  const { password: _, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
};

/**
 * Get all registered users for Admin User Management
 */
const getAllUsers = async () => {
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        'SELECT id, name, email, role, department, graduation_year, company, created_at FROM users ORDER BY created_at DESC'
      );
      return rows;
    } catch (err) {
      console.warn('MySQL Query Warning (getAllUsers):', err.message);
    }
  }

  // Combine memory users and seed alumni for fallback
  const allUsersMap = new Map();
  memoryUsers.forEach((u) => {
    const { password, ...userWithoutPassword } = u;
    allUsersMap.set(u.email.toLowerCase(), userWithoutPassword);
  });
  seedAlumniUsers.forEach((u) => {
    if (!allUsersMap.has(u.email.toLowerCase())) {
      allUsersMap.set(u.email.toLowerCase(), u);
    }
  });

  return Array.from(allUsersMap.values());
};

module.exports = {
  findByEmail,
  findById,
  createUser,
  getAllUsers
};
