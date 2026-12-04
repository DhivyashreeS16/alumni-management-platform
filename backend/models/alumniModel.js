const { pool, getIsConnected } = require('../config/db');

// Seed alumni profiles for development fallback and database population
const seedAlumniData = [
  {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@alumninexus.ai',
    department: 'Computer Science',
    graduation_year: 2021,
    company: 'Google',
    skills: ['Python', 'Machine Learning', 'TensorFlow', 'Deep Learning', 'React', 'Node.js', 'SQL', 'Git'],
    experience: '5 years in AI & Machine Learning Engineering'
  },
  {
    name: 'Mark Miller',
    email: 'mark.miller@alumninexus.ai',
    department: 'Data Science',
    graduation_year: 2020,
    company: 'Microsoft',
    skills: ['Python', 'SQL', 'Data Analysis', 'Pandas', 'NumPy', 'Azure', 'Docker', 'Machine Learning'],
    experience: '6 years in Big Data Analytics & Cloud Systems'
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@alumninexus.ai',
    department: 'Information Technology',
    graduation_year: 2019,
    company: 'Amazon',
    skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'AWS', 'MongoDB', 'REST API', 'Docker'],
    experience: '7 years in Full Stack Cloud Architecture'
  },
  {
    name: 'David Chen',
    email: 'david.chen@alumninexus.ai',
    department: 'Computer Science',
    graduation_year: 2022,
    company: 'OpenAI',
    skills: ['Python', 'PyTorch', 'Artificial Intelligence', 'Machine Learning', 'Algorithms', 'Data Structures', 'C++', 'Git'],
    experience: '4 years in Generative AI Research'
  },
  {
    name: 'Elena Rostova',
    email: 'elena.rostova@alumninexus.ai',
    department: 'Software Engineering',
    graduation_year: 2020,
    company: 'Meta',
    skills: ['React', 'JavaScript', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux', 'GraphQL', 'Figma', 'Agile'],
    experience: '6 years in Product Management & Frontend Architecture'
  },
  {
    name: 'James Wilson',
    email: 'james.wilson@alumninexus.ai',
    department: 'Computer Science',
    graduation_year: 2018,
    company: 'Apple',
    skills: ['Swift', 'Kotlin', 'Java', 'C++', 'REST API', 'Git', 'CI/CD', 'Problem Solving'],
    experience: '8 years in Mobile Application Engineering'
  },
  {
    name: 'Alex Rodriguez',
    email: 'alex.rodriguez@alumninexus.ai',
    department: 'Cybersecurity',
    graduation_year: 2019,
    company: 'Palo Alto Networks',
    skills: ['Linux', 'Python', 'SQL', 'Docker', 'Kubernetes', 'AWS', 'Nginx', 'CI/CD'],
    experience: '7 years in Cloud Security & DevOps Engineering'
  }
];

// In-memory alumni profiles fallback
const memoryAlumniProfiles = seedAlumniData.map((item, index) => ({
  alumni_id: 100 + index + 1,
  id: 100 + index + 1,
  name: item.name,
  email: item.email,
  department: item.department,
  graduation_year: item.graduation_year,
  company: item.company,
  skills: item.skills,
  experience: item.experience
}));

/**
 * Ensure MySQL contains initial alumni users and profile data
 */
const seedDbAlumniIfEmpty = async () => {
  if (!getIsConnected()) return;
  try {
    const [existingRows] = await pool.query("SELECT id FROM users WHERE role = 'alumni'");
    if (existingRows.length > 0) return;

    console.log('🌱 Seeding initial alumni profile records into MySQL...');
    for (const item of seedAlumniData) {
      const [userResult] = await pool.query(
        `INSERT INTO users (name, email, password, role, department, graduation_year, company)
         VALUES (?, ?, ?, 'alumni', ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name)`,
        [item.name, item.email, '$2a$10$abcdefghijklmnopqrstuuu', item.department, item.graduation_year, item.company]
      );

      const userId = userResult.insertId;
      if (userId) {
        await pool.query(
          `INSERT INTO alumni_profiles (user_id, skills, experience)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE skills=VALUES(skills), experience=VALUES(experience)`,
          [userId, JSON.stringify(item.skills), item.experience]
        );
      }
    }
  } catch (err) {
    console.warn('MySQL Seed Alumni Warning:', err.message);
  }
};

/**
 * Get all alumni profiles joined with user information
 */
const getAllAlumniProfiles = async () => {
  if (getIsConnected()) {
    try {
      await seedDbAlumniIfEmpty();
      const [rows] = await pool.query(
        `SELECT 
           u.id AS alumni_id,
           u.id AS id,
           u.name,
           u.email,
           u.department,
           u.graduation_year,
           u.company,
           ap.skills,
           ap.experience
         FROM users u
         LEFT JOIN alumni_profiles ap ON u.id = ap.user_id
         WHERE u.role = 'alumni'`
      );

      if (rows.length > 0) {
        return rows.map((row) => {
          let skills = row.skills;
          if (typeof skills === 'string') {
            try {
              skills = JSON.parse(skills);
            } catch (e) {
              skills = [];
            }
          }
          if (!Array.isArray(skills)) {
            skills = [];
          }

          return {
            alumni_id: row.alumni_id,
            id: row.id,
            name: row.name,
            email: row.email,
            department: row.department || 'Engineering',
            graduation_year: row.graduation_year || 2021,
            company: row.company || 'Tech Sector',
            skills,
            experience: row.experience || 'Industry Professional'
          };
        });
      }
    } catch (err) {
      console.warn('MySQL Query Warning (getAllAlumniProfiles):', err.message);
    }
  }

  // Memory fallback: dynamically gather registered alumni and attach their real saved skills
  const userModel = require('./userModel');
  const allUsers = await userModel.getAllUsers();
  const alumniUsers = allUsers.filter((u) => u.role === 'alumni');

  return alumniUsers.map((u) => {
    const numericId = Number(u.id);
    const savedSkills = memoryAlumniSkillsMap.has(numericId)
      ? memoryAlumniSkillsMap.get(numericId)
      : (Array.isArray(u.skills) ? u.skills : []);

    return {
      alumni_id: numericId,
      id: numericId,
      name: u.name,
      email: u.email,
      department: u.department || 'Engineering',
      graduation_year: u.graduation_year || 2021,
      company: u.company || 'Tech Sector',
      skills: savedSkills,
      experience: u.experience || 'Industry Professional'
    };
  });
};

const memoryAlumniSkillsMap = new Map();

/**
 * Sanitize skills: validate array, trim whitespace, remove empty values,
 * deduplicate case-insensitively while preserving readable skill names.
 * @param {Array<string>} rawSkills 
 * @returns {Array<string>}
 */
const sanitizeSkills = (rawSkills) => {
  if (!Array.isArray(rawSkills)) return [];
  const seen = new Set();
  const sanitized = [];
  for (const skill of rawSkills) {
    if (typeof skill === 'string') {
      const trimmed = skill.trim();
      const lower = trimmed.toLowerCase();
      if (trimmed.length > 0 && !seen.has(lower)) {
        seen.add(lower);
        sanitized.push(trimmed);
      }
    }
  }
  return sanitized;
};

/**
 * Get skills array for a specific alumni user ID
 * @param {number} userId 
 * @returns {Promise<Array<string>>}
 */
const getAlumniSkillsByUserId = async (userId) => {
  const numericId = Number(userId);
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        'SELECT skills FROM alumni_profiles WHERE user_id = ?',
        [numericId]
      );
      if (rows.length > 0 && rows[0].skills) {
        let skills = rows[0].skills;
        if (typeof skills === 'string') {
          try {
            skills = JSON.parse(skills);
          } catch (e) {
            skills = [];
          }
        }
        return Array.isArray(skills) ? skills : [];
      }
      return [];
    } catch (err) {
      console.warn('MySQL Query Warning (getAlumniSkillsByUserId):', err.message);
    }
  }

  // Memory store fallback
  if (memoryAlumniSkillsMap.has(numericId)) {
    return memoryAlumniSkillsMap.get(numericId);
  }
  return [];
};

/**
 * Update skills array for a specific alumni user ID
 * @param {number} userId 
 * @param {Array<string>} rawSkills 
 * @returns {Promise<Array<string>>}
 */
const updateAlumniSkillsByUserId = async (userId, rawSkills = []) => {
  const numericId = Number(userId);
  const sanitized = sanitizeSkills(rawSkills);

  if (getIsConnected()) {
    try {
      const jsonSkills = JSON.stringify(sanitized);
      await pool.query(
        `INSERT INTO alumni_profiles (user_id, skills)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE skills = VALUES(skills)`,
        [numericId, jsonSkills]
      );
      return sanitized;
    } catch (err) {
      console.warn('MySQL Update Warning (updateAlumniSkillsByUserId):', err.message);
    }
  }

  // Memory fallback
  memoryAlumniSkillsMap.set(numericId, sanitized);
  return sanitized;
};

module.exports = {
  getAllAlumniProfiles,
  getAlumniSkillsByUserId,
  updateAlumniSkillsByUserId,
  sanitizeSkills,
  seedAlumniData
};

