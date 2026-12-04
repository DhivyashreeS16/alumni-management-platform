/**
 * Skill Normalization and Matching Utility
 * Normalizes skills and calculates skill match percentage, matched skills, and missing skills.
 */

/**
 * Normalize a single skill string (lowercased, trimmed, extra whitespace removed)
 * @param {string} skill 
 * @returns {string}
 */
const normalizeSkill = (skill) => {
  if (typeof skill !== 'string') return '';
  return skill.toLowerCase().trim().replace(/\s+/g, ' ');
};

/**
 * Calculate skill match percentage, matched skills, missing skills, and skills to learn
 * @param {Array<string>} studentSkills 
 * @param {Array<string>} alumniSkills 
 * @returns {{ match_percentage: number, matched_skills: Array<string>, missing_skills: Array<string>, skills_to_learn: Array<string> }}
 */
const calculateSkillMatch = (studentSkills = [], alumniSkills = []) => {
  if (!Array.isArray(studentSkills) || studentSkills.length === 0) {
    const rawAlumni = Array.isArray(alumniSkills) ? alumniSkills.filter(Boolean) : [];
    return {
      match_percentage: 0,
      matched_skills: [],
      missing_skills: [],
      skills_to_learn: rawAlumni
    };
  }

  const rawAlumniSkills = Array.isArray(alumniSkills) ? alumniSkills : [];

  // Create a normalized lookup map for alumni skills: normKey -> readable original string
  const alumniSkillMap = new Map();
  for (const rawAlumSkill of rawAlumniSkills) {
    if (typeof rawAlumSkill === 'string') {
      const trimmed = rawAlumSkill.trim();
      const norm = normalizeSkill(trimmed);
      if (norm && !alumniSkillMap.has(norm)) {
        alumniSkillMap.set(norm, trimmed);
      }
    }
  }

  // Normalize student skills while deduplicating by normalized value
  const seenNormSkills = new Set();
  const uniqueStudentSkills = [];

  for (const rawSkill of studentSkills) {
    const norm = normalizeSkill(rawSkill);
    if (norm && !seenNormSkills.has(norm)) {
      seenNormSkills.add(norm);
      uniqueStudentSkills.push({
        original: typeof rawSkill === 'string' ? rawSkill.trim() : String(rawSkill),
        norm
      });
    }
  }

  if (uniqueStudentSkills.length === 0) {
    return {
      match_percentage: 0,
      matched_skills: [],
      missing_skills: [],
      skills_to_learn: Array.from(alumniSkillMap.values())
    };
  }

  const matchedSkills = [];
  const missingSkills = [];
  const studentNormSet = new Set();

  for (const item of uniqueStudentSkills) {
    studentNormSet.add(item.norm);
    if (alumniSkillMap.has(item.norm)) {
      matchedSkills.push(item.original);
    } else {
      missingSkills.push(item.original);
    }
  }

  // Skills the alumnus has that the student does not have yet (mentorship growth opportunities)
  const skillsToLearn = [];
  alumniSkillMap.forEach((originalName, norm) => {
    if (!studentNormSet.has(norm)) {
      skillsToLearn.push(originalName);
    }
  });

  const totalStudentSkills = uniqueStudentSkills.length;
  const matchPercentage = totalStudentSkills > 0 && alumniSkillMap.size > 0
    ? Math.round((matchedSkills.length / totalStudentSkills) * 100)
    : 0;

  return {
    match_percentage: matchPercentage,
    matched_skills: matchedSkills,
    missing_skills: missingSkills,
    skills_to_learn: skillsToLearn
  };
};

module.exports = {
  normalizeSkill,
  calculateSkillMatch
};
