const { PDFParse } = require('pdf-parse');
const fs = require('fs');

const KNOWN_SKILLS = [
  // Languages & Core
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Go', 'Rust', 'HTML', 'CSS', 'SQL',
  // Frameworks & Libraries
  'React', 'Node.js', 'Express', 'Next.js', 'Vue.js', 'Angular', 'Django', 'Flask', 'Spring Boot', 'Bootstrap', 'Tailwind CSS', 'Redux', 'GraphQL', 'REST API',
  // Databases
  'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'SQLite', 'Firebase', 'Oracle',
  // Cloud & DevOps
  'Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud', 'Git', 'GitHub', 'CI/CD', 'Linux', 'Nginx', 'Figma', 'Microservices',
  // AI, Data & CS Core
  'Machine Learning', 'Artificial Intelligence', 'Data Structures', 'Algorithms', 'Deep Learning', 'Pandas', 'NumPy', 'TensorFlow', 'PyTorch', 'Data Analysis',
  // Professional & Soft Skills
  'Communication', 'Problem Solving', 'Leadership', 'Agile', 'Scrum', 'Project Management', 'Teamwork'
];

/**
 * Extract raw text from PDF file path using PDFParse
 */
const extractTextFromPdf = async (filePath) => {
  if (!fs.existsSync(filePath)) {
    throw new Error('PDF file not found on server storage');
  }
  const dataBuffer = fs.readFileSync(filePath);
  const parser = new PDFParse({ data: dataBuffer });
  const parsed = await parser.getText();
  return (parsed && parsed.text) ? parsed.text : '';
};

/**
 * Detect matching skills from text
 */
const detectSkills = (text) => {
  if (!text) return [];
  const foundSkills = new Set();

  for (const skill of KNOWN_SKILLS) {
    const normalizedSkill = skill.toLowerCase();
    const escaped = normalizedSkill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    let pattern;
    if (skill === 'C++') {
      pattern = '\\bc\\+\\+';
    } else if (skill === 'C#') {
      pattern = '\\bc#';
    } else {
      pattern = `\\b${escaped}\\b`;
    }

    const regex = new RegExp(pattern, 'i');
    if (regex.test(text)) {
      foundSkills.add(skill);
    }
  }

  return Array.from(foundSkills);
};

module.exports = {
  extractTextFromPdf,
  detectSkills,
  KNOWN_SKILLS
};
