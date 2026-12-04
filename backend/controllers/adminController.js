const { getAllUsers } = require('../models/userModel');
const { getAllAssessments } = require('../models/assessmentModel');
const { getAllConnections } = require('../models/connectionModel');
const { getAllAlumniProfiles } = require('../models/alumniModel');
const { findAnalysisByUserId } = require('../models/analysisModel');
const { calculateSkillMatch } = require('../utils/skillMatcher');

/**
 * @desc    Get all registered users for Admin User Management
 * @route   GET /api/admin/users
 * @access  Private (Admin Role Only)
 */
const getAdminUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers();

    const counts = {
      total_users: users.length,
      total_students: users.filter((u) => u.role === 'student').length,
      total_alumni: users.filter((u) => u.role === 'alumni').length,
      total_admins: users.filter((u) => u.role === 'admin').length
    };

    res.status(200).json({
      status: 'success',
      data: {
        users,
        counts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all student skill assessment results for Admin oversight
 * @route   GET /api/admin/assessments
 * @access  Private (Admin Role Only)
 */
const getAdminAssessments = async (req, res, next) => {
  try {
    const assessments = await getAllAssessments();

    const stats = {
      total_assessments: assessments.length,
      passed_count: assessments.filter((a) => a.passed).length,
      failed_count: assessments.filter((a) => !a.passed).length,
      pass_rate_percentage: assessments.length > 0
        ? Math.round((assessments.filter((a) => a.passed).length / assessments.length) * 100)
        : 0
    };

    res.status(200).json({
      status: 'success',
      data: {
        assessments,
        stats
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all connection requests and student-alumni relationships for Admin oversight
 * @route   GET /api/admin/connections
 * @access  Private (Admin Role Only)
 */
const getAdminConnections = async (req, res, next) => {
  try {
    const connections = await getAllConnections();

    const stats = {
      total_connections: connections.length,
      pending_count: connections.filter((c) => c.status === 'pending').length,
      accepted_count: connections.filter((c) => c.status === 'accepted').length,
      rejected_count: connections.filter((c) => c.status === 'rejected').length
    };

    res.status(200).json({
      status: 'success',
      data: {
        connections,
        stats
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get real student-alumni skill matching information for Admin oversight
 * @route   GET /api/admin/matches
 * @access  Private (Admin Role Only)
 */
const getAdminMatches = async (req, res, next) => {
  try {
    const users = await getAllUsers();
    const students = users.filter((u) => u.role === 'student');
    const alumniList = await getAllAlumniProfiles();

    const matchOverview = [];

    for (const student of students) {
      const analysis = await findAnalysisByUserId(student.id);
      const studentSkills = analysis?.detected_skills || [];

      const studentMatches = [];
      for (const alumnus of alumniList) {
        const alumniSkills = Array.isArray(alumnus.skills) ? alumnus.skills : [];
        if (alumniSkills.length > 0 && studentSkills.length > 0) {
          const matchResult = calculateSkillMatch(studentSkills, alumniSkills);
          if (matchResult.match_percentage > 0) {
            studentMatches.push({
              alumni_id: alumnus.id || alumnus.alumni_id,
              alumni_name: alumnus.name,
              alumni_company: alumnus.company,
              alumni_skills: alumniSkills,
              match_percentage: matchResult.match_percentage,
              matched_skills: matchResult.matched_skills
            });
          }
        }
      }

      studentMatches.sort((a, b) => b.match_percentage - a.match_percentage);

      matchOverview.push({
        student_id: student.id,
        student_name: student.name,
        student_email: student.email,
        student_department: student.department,
        has_resume_analysis: studentSkills.length > 0,
        student_skills: studentSkills,
        total_eligible_alumni_matches: studentMatches.length,
        top_matches: studentMatches.slice(0, 5)
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        total_students_evaluated: students.length,
        total_alumni_in_system: alumniList.length,
        match_overview: matchOverview
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminUsers,
  getAdminAssessments,
  getAdminConnections,
  getAdminMatches
};

