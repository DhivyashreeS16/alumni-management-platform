/**
 * @desc    Health check endpoint
 * @route   GET /api/health
 * @access  Public
 */
const getHealthStatus = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Alumni Nexus AI backend is running'
  });
};

module.exports = {
  getHealthStatus
};
