const express = require('express');
const router = express.Router();
const {
  sendRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest
} = require('../controllers/connectionController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

/**
 * Connection request management endpoints
 */

// Student endpoints
router.post('/request', protect, authorizeRoles('student'), sendRequest);
router.get('/sent', protect, authorizeRoles('student'), getSentRequests);

// Alumni endpoints
router.get('/received', protect, authorizeRoles('alumni'), getReceivedRequests);
router.put('/:id/accept', protect, authorizeRoles('alumni'), acceptRequest);
router.put('/:id/reject', protect, authorizeRoles('alumni'), rejectRequest);

module.exports = router;
