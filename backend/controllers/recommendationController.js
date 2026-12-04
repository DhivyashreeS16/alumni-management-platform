const { findAnalysisByUserId } = require('../models/analysisModel');
const { getAllAlumniProfiles } = require('../models/alumniModel');
const { findById } = require('../models/userModel');
const { hasStudentPassedAssessment, getLatestPassedAssessment } = require('../models/assessmentModel');
const { calculateSkillMatch, normalizeSkill } = require('../utils/skillMatcher');

/**
 * Check if two department strings share the same field or discipline
 */
const isDepartmentMatch = (dept1, dept2) => {
  if (!dept1 || !dept2) return false;
  const d1 = dept1.toLowerCase().trim();
  const d2 = dept2.toLowerCase().trim();
  if (d1 === d2) return true;
  if (d1.includes(d2) || d2.includes(d1)) return true;

  // Domain keywords overlap
  const keywords = ['computer', 'software', 'data', 'information', 'electrical', 'mechanical', 'civil', 'electronics', 'cyber'];
  return keywords.some((kw) => d1.includes(kw) && d2.includes(kw));
};

/**
 * @desc    Get personalized, eligible alumni recommendations for authenticated student
 *          Requires:
 *          1. Resume uploaded and skills extracted
 *          2. Skill assessment completed & PASSED (>= 70%)
 *          3. Real Alumni with saved skills & valid skill match
 * @route   GET /api/recommendations/alumni
 * @access  Private (JWT Protected, Student Role Only)
 */
const getAlumniRecommendations = async (req, res, next) => {
  try {
    const studentUserId = req.user.id;

    // 1. Fetch student's real detected skills from resume skill analysis
    const analysis = await findAnalysisByUserId(studentUserId);

    if (!analysis || !Array.isArray(analysis.detected_skills) || analysis.detected_skills.length === 0) {
      return res.status(200).json({
        status: 'success',
        message: 'No resume analysis found for student. Please upload and analyze your resume first.',
        data: {
          has_analysis: false,
          has_passed_assessment: false,
          student_skills: [],
          total_matches: 0,
          recommendations: []
        }
      });
    }

    const studentSkills = analysis.detected_skills;

    // 2. Check if student has passed the required skill assessment
    const hasPassedAssessment = await hasStudentPassedAssessment(studentUserId);
    const latestPassedRecord = await getLatestPassedAssessment(studentUserId);

    if (!hasPassedAssessment) {
      return res.status(200).json({
        status: 'success',
        message: 'Pass the skill assessment to connect with matched alumni.',
        data: {
          has_analysis: true,
          has_passed_assessment: false,
          student_skills: studentSkills,
          total_matches: 0,
          recommendations: []
        }
      });
    }

    // 3. Fetch real alumni profiles from database (excluding current student)
    const alumniList = (await getAllAlumniProfiles()).filter(
      (a) => Number(a.id || a.alumni_id) !== Number(studentUserId)
    );

    // 4. Calculate skill matching for each alumnus
    // Filter only alumni who have real saved skills and valid skill match with student
    const eligibleRecommendations = [];

    for (const alumnus of alumniList) {
      const alumniSkills = Array.isArray(alumnus.skills) ? alumnus.skills.filter(Boolean) : [];
      // Rule: Do NOT recommend alumni who have no saved skills
      if (alumniSkills.length === 0) continue;

      const matchResult = calculateSkillMatch(studentSkills, alumniSkills);

      // Rule: Only recommend alumni with a valid skill match
      if (matchResult.matched_skills.length === 0 || matchResult.match_percentage <= 0) {
        continue;
      }

      const matchPercentage = matchResult.match_percentage;
      const isDeptMatch = isDepartmentMatch(req.user?.department, alumnus.department);

      let rankingTier = 'Skill Match 👍';
      if (matchPercentage >= 80) {
        rankingTier = 'Top Match ⭐';
      } else if (matchPercentage >= 50) {
        rankingTier = 'Strong Match 🚀';
      }

      eligibleRecommendations.push({
        id: alumnus.id || alumnus.alumni_id,
        alumni_id: alumnus.alumni_id || alumnus.id,
        name: alumnus.name,
        company: alumnus.company || 'Industry Partner',
        designation: alumnus.experience || alumnus.department || 'Alumni Mentor',
        department: alumnus.department,
        graduation_year: alumnus.graduation_year,
        skills: alumniSkills,
        match_percentage: matchPercentage,
        ranking_tier: rankingTier,
        matched_skills: matchResult.matched_skills,
        missing_skills: matchResult.missing_skills,
        skills_to_learn: matchResult.skills_to_learn || [],
        breakdown: {
          skill_match_score: matchPercentage,
          department_match: isDeptMatch
        }
      });
    }

    // 5. Sort recommendations by:
    //    1) Highest Match Percentage
    //    2) Highest number of matched skills
    //    3) Alphabetical order by name
    eligibleRecommendations.sort((a, b) => {
      if (b.match_percentage !== a.match_percentage) {
        return b.match_percentage - a.match_percentage;
      }
      if (b.matched_skills.length !== a.matched_skills.length) {
        return b.matched_skills.length - a.matched_skills.length;
      }
      return (a.name || '').localeCompare(b.name || '');
    });

    return res.status(200).json({
      status: 'success',
      message: 'Eligible alumni recommendations calculated successfully based on verified skill matching',
      data: {
        has_analysis: true,
        has_passed_assessment: true,
        latest_passed: latestPassedRecord,
        student_skills: studentSkills,
        total_matches: eligibleRecommendations.length,
        recommendations: eligibleRecommendations
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAlumniRecommendations,
  isDepartmentMatch
};


