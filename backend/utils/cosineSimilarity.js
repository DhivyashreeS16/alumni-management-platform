/**
 * Utility to calculate Cosine Similarity between student skills and alumni skills
 */

/**
 * Calculate Cosine Similarity score between two arrays of skills
 * @param {string[]} studentSkills - Array of skills detected for student
 * @param {string[]} alumniSkills - Array of skills listed for alumnus
 * @returns {number} Cosine similarity score between 0 and 1
 */
const calculateCosineSimilarity = (studentSkills = [], alumniSkills = []) => {
  if (!Array.isArray(studentSkills) || !Array.isArray(alumniSkills)) return 0;
  if (studentSkills.length === 0 || alumniSkills.length === 0) return 0;

  // Normalize skill strings for feature vector matching
  const setA = new Set(studentSkills.map((s) => String(s).toLowerCase().trim()).filter(Boolean));
  const setB = new Set(alumniSkills.map((s) => String(s).toLowerCase().trim()).filter(Boolean));

  if (setA.size === 0 || setB.size === 0) return 0;

  // Calculate dot product (number of matching skills)
  let dotProduct = 0;
  for (const skill of setA) {
    if (setB.has(skill)) {
      dotProduct++;
    }
  }

  // Calculate vector magnitudes (Euclidean norm of binary skill vector)
  const magnitudeA = Math.sqrt(setA.size);
  const magnitudeB = Math.sqrt(setB.size);

  const similarity = dotProduct / (magnitudeA * magnitudeB);
  
  // Clamp score strictly between 0 and 1
  return Math.min(1, Math.max(0, similarity));
};

module.exports = {
  calculateCosineSimilarity
};
