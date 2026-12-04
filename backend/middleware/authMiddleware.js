const jwt = require('jsonwebtoken');
const { findById } = require('../models/userModel');

/**
 * Middleware to protect routes via JWT Bearer Token
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'alumni_nexus_ai_jwt_secret_key_change_in_production'
      );

      const user = await findById(decoded.id);
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'Not authorized, user account not found'
        });
      }

      req.user = user;
      return next();
    } catch (error) {
      return res.status(401).json({
        status: 'error',
        message: 'Not authorized, invalid or expired token'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Not authorized, no token provided'
    });
  }
};

/**
 * Middleware to restrict route access to specific roles
 * @param  {...string} roles Allowed user roles e.g. 'admin', 'alumni', 'student'
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `Access denied. Role '${req.user ? req.user.role : 'unauthenticated'}' is not authorized to access this resource.`
      });
    }
    next();
  };
};

module.exports = {
  protect,
  authorizeRoles
};
