const { getAllOpportunities, getOpportunityById } = require('../models/opportunityModel');
const { findAnalysisByUserId } = require('../models/analysisModel');

/**
 * Helper to compute skill match between student skills and required skills
 */
const calculateSkillMatch = (studentSkills = [], requiredSkills = []) => {
  if (!Array.isArray(requiredSkills) || requiredSkills.length === 0) {
    return {
      match_count: 0,
      match_percentage: 0,
      matched_skills: [],
      missing_skills: []
    };
  }

  const normalizedStudentSkills = studentSkills.map((s) => String(s).trim().toLowerCase());
  const matched = [];
  const missing = [];

  requiredSkills.forEach((reqSkill) => {
    const normalizedReq = String(reqSkill).trim().toLowerCase();
    if (normalizedStudentSkills.some((stSkill) => stSkill === normalizedReq || stSkill.includes(normalizedReq) || normalizedReq.includes(stSkill))) {
      matched.push(reqSkill);
    } else {
      missing.push(reqSkill);
    }
  });

  const matchCount = matched.length;
  const matchPercentage = Math.round((matchCount / requiredSkills.length) * 100);

  return {
    match_count: matchCount,
    match_percentage: matchPercentage,
    matched_skills: matched,
    missing_skills: missing
  };
};

/**
 * @desc    Get all opportunities prioritized by student skill relevance
 * @route   GET /api/opportunities
 * @access  Private (JWT Protected)
 */
const getOpportunities = async (req, res, next) => {
  try {
    const studentUserId = req.user ? req.user.id : null;

    // Fetch student's resume analysis skills if available
    let studentSkills = [];
    let hasAnalysis = false;

    if (studentUserId) {
      const analysis = await findAnalysisByUserId(studentUserId);
      if (analysis && Array.isArray(analysis.detected_skills) && analysis.detected_skills.length > 0) {
        studentSkills = analysis.detected_skills;
        hasAnalysis = true;
      }
    }

    // Default fallback skills if student hasn't analyzed a resume yet
    if (!hasAnalysis && studentSkills.length === 0) {
      studentSkills = ['JavaScript', 'React', 'Node.js', 'Python', 'SQL'];
    }

    // Fetch base opportunities from database
    const rawOpportunities = await getAllOpportunities();

    // Enrich opportunities with calculated skill matching data
    const enrichedOpportunities = rawOpportunities.map((opp) => {
      const matchResult = calculateSkillMatch(studentSkills, opp.required_skills);
      return {
        ...opp,
        ...matchResult
      };
    });

    // Sort descending by match_percentage then match_count so top matches appear first
    enrichedOpportunities.sort((a, b) => b.match_percentage - a.match_percentage || b.match_count - a.match_count);

    res.status(200).json({
      status: 'success',
      message: 'Opportunities fetched successfully with skill relevance matching',
      data: {
        total_count: enrichedOpportunities.length,
        has_analysis: hasAnalysis,
        student_skills: studentSkills,
        opportunities: enrichedOpportunities
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single opportunity by ID
 * @route   GET /api/opportunities/:id
 * @access  Private (JWT Protected)
 */
const getOpportunityByIdHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const opp = await getOpportunityById(id);

    if (!opp) {
      return res.status(404).json({
        status: 'error',
        message: `Opportunity with ID ${id} not found`
      });
    }

    // Retrieve student skills for match computation
    let studentSkills = [];
    if (req.user && req.user.id) {
      const analysis = await findAnalysisByUserId(req.user.id);
      if (analysis && Array.isArray(analysis.detected_skills)) {
        studentSkills = analysis.detected_skills;
      }
    }
    if (studentSkills.length === 0) {
      studentSkills = ['JavaScript', 'React', 'Node.js', 'Python', 'SQL'];
    }

    const matchResult = calculateSkillMatch(studentSkills, opp.required_skills);

    res.status(200).json({
      status: 'success',
      message: 'Opportunity details fetched successfully',
      data: {
        opportunity: {
          ...opp,
          ...matchResult
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOpportunities,
  getOpportunityByIdHandler
};
