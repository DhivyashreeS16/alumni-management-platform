const bcrypt = require('bcryptjs');
const { findByEmail, createUser } = require('../models/userModel');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register new user (Student or Alumni only)
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, graduation_year, company } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide name, email, and password'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 6 characters long'
      });
    }

    const targetRole = (role || 'student').toLowerCase();

    // Restrict public registration of admin accounts
    if (targetRole === 'admin') {
      return res.status(400).json({
        status: 'error',
        message: 'Public registration for Admin role is restricted. Admin accounts must be initialized via seed script or system administration.'
      });
    }

    if (!['student', 'alumni'].includes(targetRole)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid role specified. Public registration permits student or alumni roles.'
      });
    }

    // Check duplicate email
    const existingUser = await findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await createUser({
      name,
      email,
      password: hashedPassword,
      role: targetRole,
      department: department || null,
      graduation_year: graduation_year ? Number(graduation_year) : null,
      company: company || null
    });

    const token = generateToken(newUser);

    res.status(201).json({
      status: 'success',
      message: 'Registration successful',
      data: {
        token,
        user: newUser
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide email and password'
      });
    }

    // Check for user
    const user = await findByEmail(email);
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // Compare bcrypt password hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    const { password: _, ...userWithoutPassword } = user;
    const token = generateToken(userWithoutPassword);

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        token,
        user: userWithoutPassword
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private (JWT Protected)
 */
const getMe = async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user
    }
  });
};

/**
 * @desc    Admin privilege test route
 * @route   GET /api/auth/admin-only
 * @access  Private (Admin Role Protected)
 */
const getAdminData = async (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome System Admin! Access granted to protected admin operations.',
    data: {
      requestedBy: req.user.email,
      timestamp: new Date().toISOString()
    }
  });
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  getAdminData
};
