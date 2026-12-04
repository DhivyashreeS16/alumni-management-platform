const { pool, getIsConnected } = require('../config/db');

// Seed data for initial database population and offline memory store fallback
const seedOpportunityData = [
  {
    title: 'Junior AI / ML Engineer',
    company: 'Google',
    description: 'Join the Google AI Research & Engineering team to build scalable deep learning models, optimize transformer architectures, and deploy intelligent microservices. Mentorship provided by alumni leads.',
    required_skills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'SQL', 'Git'],
    location: 'Mountain View, CA (Hybrid)',
    opportunity_type: 'Full-time',
    deadline_date: '2026-09-30'
  },
  {
    title: 'Full Stack React & Node Developer',
    company: 'Amazon',
    description: 'Looking for motivated full-stack software engineers to design dynamic user interfaces using React and responsive Node.js/Express backend REST APIs integrated with AWS Cloud Services.',
    required_skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'AWS', 'REST API'],
    location: 'Seattle, WA (Remote)',
    opportunity_type: 'Full-time',
    deadline_date: '2026-09-15'
  },
  {
    title: 'Data Science & Analytics Intern',
    company: 'Microsoft',
    description: 'Summer Data Science Internship focused on large-scale dataset analysis, predictive modeling with Python/Pandas, SQL query optimization, and executive data visualizations.',
    required_skills: ['Python', 'SQL', 'Data Analysis', 'Pandas', 'NumPy', 'Machine Learning'],
    location: 'Redmond, WA (On-site)',
    opportunity_type: 'Internship',
    deadline_date: '2026-08-31'
  },
  {
    title: 'Frontend UI/UX Engineer (Alumni Referral)',
    company: 'Meta',
    description: 'Direct alumni referral opportunity for talented frontend developers. Build accessible, lightning-fast web applications using React, Next.js, Redux, and modern styling toolkits.',
    required_skills: ['React', 'JavaScript', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux', 'Figma'],
    location: 'Menlo Park, CA (Hybrid)',
    opportunity_type: 'Referral',
    deadline_date: '2026-10-15'
  },
  {
    title: 'Cloud Security & DevOps Specialist',
    company: 'Palo Alto Networks',
    description: 'Automate CI/CD pipelines, containerize backend microservices with Docker/Kubernetes, and secure multi-cloud architectures across AWS and Azure infrastructure.',
    required_skills: ['Linux', 'Python', 'Docker', 'Kubernetes', 'AWS', 'Nginx', 'CI/CD'],
    location: 'Santa Clara, CA (Hybrid)',
    opportunity_type: 'Contract',
    deadline_date: '2026-10-01'
  },
  {
    title: 'Mobile Application Developer (iOS/Android)',
    company: 'Apple',
    description: 'Develop high-performance native iOS and cross-platform mobile apps. Collaborate with cross-functional teams on UI design, local caching, and seamless API integrations.',
    required_skills: ['Swift', 'Kotlin', 'Java', 'REST API', 'Git', 'Problem Solving'],
    location: 'Cupertino, CA (On-site)',
    opportunity_type: 'Full-time',
    deadline_date: '2026-09-20'
  }
];

// In-memory fallback dataset
const memoryOpportunities = seedOpportunityData.map((item, index) => ({
  id: index + 1,
  title: item.title,
  company: item.company,
  description: item.description,
  required_skills: item.required_skills,
  location: item.location,
  opportunity_type: item.opportunity_type,
  deadline_date: item.deadline_date,
  created_at: new Date()
}));

/**
 * Seed initial opportunities into MySQL if table is empty
 */
const seedDbOpportunitiesIfEmpty = async () => {
  if (!getIsConnected()) return;
  try {
    const [existing] = await pool.query('SELECT id FROM opportunities LIMIT 1');
    if (existing.length > 0) return;

    console.log('🌱 Seeding initial opportunity records into MySQL...');
    for (const item of seedOpportunityData) {
      await pool.query(
        `INSERT INTO opportunities (title, company, description, required_skills, location, opportunity_type, deadline_date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          item.title,
          item.company,
          item.description,
          JSON.stringify(item.required_skills),
          item.location,
          item.opportunity_type,
          item.deadline_date
        ]
      );
    }
    console.log('✅ Opportunities table seeded successfully.');
  } catch (err) {
    console.warn('MySQL Seed Opportunities Warning:', err.message);
  }
};

/**
 * Get all opportunities from MySQL or memory fallback
 */
const getAllOpportunities = async () => {
  if (getIsConnected()) {
    try {
      await seedDbOpportunitiesIfEmpty();
      const [rows] = await pool.query(
        `SELECT id, title, company, description, required_skills, location, opportunity_type, deadline_date, created_at, updated_at
         FROM opportunities
         ORDER BY id ASC`
      );

      if (rows.length > 0) {
        return rows.map((row) => {
          let skills = row.required_skills;
          if (typeof skills === 'string') {
            try {
              skills = JSON.parse(skills);
            } catch (e) {
              skills = [];
            }
          }

          let formattedDeadline = row.deadline_date;
          if (row.deadline_date instanceof Date) {
            formattedDeadline = row.deadline_date.toISOString().split('T')[0];
          }

          return {
            ...row,
            required_skills: Array.isArray(skills) ? skills : [],
            deadline_date: formattedDeadline
          };
        });
      }
    } catch (err) {
      console.warn('MySQL Query Warning (getAllOpportunities):', err.message);
    }
  }

  return memoryOpportunities;
};

/**
 * Get single opportunity by ID
 */
const getOpportunityById = async (id) => {
  const numericId = Number(id);
  if (getIsConnected()) {
    try {
      const [rows] = await pool.query(
        `SELECT id, title, company, description, required_skills, location, opportunity_type, deadline_date, created_at, updated_at
         FROM opportunities
         WHERE id = ?`,
        [numericId]
      );

      if (rows.length > 0) {
        const row = rows[0];
        let skills = row.required_skills;
        if (typeof skills === 'string') {
          try {
            skills = JSON.parse(skills);
          } catch (e) {
            skills = [];
          }
        }

        let formattedDeadline = row.deadline_date;
        if (row.deadline_date instanceof Date) {
          formattedDeadline = row.deadline_date.toISOString().split('T')[0];
        }

        return {
          ...row,
          required_skills: Array.isArray(skills) ? skills : [],
          deadline_date: formattedDeadline
        };
      }
    } catch (err) {
      console.warn('MySQL Query Warning (getOpportunityById):', err.message);
    }
  }

  return memoryOpportunities.find((item) => item.id === numericId) || null;
};

module.exports = {
  getAllOpportunities,
  getOpportunityById,
  seedOpportunityData
};
