const jwt = require('jsonwebtoken');

/**
 * Generate signed JWT token
 * @param {Object} user - User object containing id, email, role
 * @returns {string} JWT Token
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET || 'alumni_nexus_ai_jwt_secret_key_change_in_production',
    {
      expiresIn: process.env.JWT_EXPIRE || '30d'
    }
  );
};

module.exports = generateToken;
