const { getAlumniSkillsByUserId, updateAlumniSkillsByUserId } = require('../models/alumniModel');

/**
 * GET /api/alumni/skills
 * Fetch authenticated alumni's skills
 */
const getSkills = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const skills = await getAlumniSkillsByUserId(userId);
    return res.status(200).json({
      status: 'success',
      data: {
        skills
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/alumni/skills
 * Update authenticated alumni's skills
 */
const updateSkills = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { skills } = req.body;

    if (!Array.isArray(skills)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Skills must be an array of string values.'
      });
    }

    const updatedSkills = await updateAlumniSkillsByUserId(userId, skills);
    return res.status(200).json({
      status: 'success',
      message: 'Skills updated successfully.',
      data: {
        skills: updatedSkills
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSkills,
  updateSkills
};
