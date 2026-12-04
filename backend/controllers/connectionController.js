const {
  findExistingRequest,
  findRequestById,
  createConnectionRequest,
  getSentRequests: fetchSentRequests,
  getReceivedRequests: fetchReceivedRequests,
  updateRequestStatus
} = require('../models/connectionModel');
const { findById } = require('../models/userModel');
const { hasStudentPassedAssessment } = require('../models/assessmentModel');
const { findAnalysisByUserId } = require('../models/analysisModel');
const { getAlumniSkillsByUserId } = require('../models/alumniModel');
const { calculateSkillMatch } = require('../utils/skillMatcher');

/**
 * @desc    Send a connection request to an alumnus
 *          Strict Backend Gate:
 *          A. Current user is a student
 *          B. Student has PASSED the skill assessment (score >= 70%)
 *          C. Target user is an eligible alumni
 *          D. Alumni is a valid matched recommendation (has real matching skills)
 *          E. No duplicate pending connection request exists
 * @route   POST /api/connections/request
 * @access  Private (Student role only)
 */
const sendRequest = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { alumni_id } = req.body;

    if (!alumni_id) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid alumni_id in request body'
      });
    }

    const targetAlumniId = Number(alumni_id);
    if (isNaN(targetAlumniId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid alumni_id format'
      });
    }

    // Prevent sending request to yourself
    if (studentId === targetAlumniId) {
      return res.status(400).json({
        status: 'error',
        message: 'You cannot send a connection request to yourself'
      });
    }

    // GATE 1: Student must have completed and passed the single 20-question skill assessment
    const hasPassed = await hasStudentPassedAssessment(studentId);
    if (!hasPassed) {
      return res.status(403).json({
        status: 'error',
        message: 'Pass the 20-question skill assessment before requesting a connection.'
      });
    }

    // GATE 2: Verify target alumnus exists and has alumni role
    const alumniUser = await findById(targetAlumniId);
    if (!alumniUser || alumniUser.role !== 'alumni') {
      return res.status(404).json({
        status: 'error',
        message: 'Target alumni user profile not found.'
      });
    }

    // GATE 3: Verify target alumnus has real saved skills that match student's resume skills
    const analysis = await findAnalysisByUserId(studentId);
    const studentSkills = analysis && Array.isArray(analysis.detected_skills)
      ? analysis.detected_skills
      : [];
    const alumniSkills = await getAlumniSkillsByUserId(targetAlumniId);

    if (studentSkills.length === 0 || !Array.isArray(alumniSkills) || alumniSkills.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot send connection request: Alumni has no registered skills matching your resume.'
      });
    }

    const matchResult = calculateSkillMatch(studentSkills, alumniSkills);
    if (matchResult.matched_skills.length === 0 || matchResult.match_percentage <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot send connection request: Target alumni has no matching skills with your resume profile.'
      });
    }

    // GATE 4: Prevent duplicate request
    const existing = await findExistingRequest(studentId, targetAlumniId);
    if (existing) {
      return res.status(400).json({
        status: 'error',
        message: `A connection request to this alumni already exists with status '${existing.status}'.`,
        data: { request: existing }
      });
    }

    const newRequest = await createConnectionRequest(studentId, targetAlumniId);

    // Notify targeted alumnus about incoming request
    const { createNotification } = require('../models/notificationModel');
    await createNotification({
      userId: targetAlumniId,
      type: 'connection',
      message: `${req.user.name || 'A student'} sent you a connection request.`,
      relatedId: newRequest.id
    }).catch(() => {});

    res.status(201).json({
      status: 'success',
      message: 'Connection request sent successfully',
      data: {
        request: newRequest
      }
    });
  } catch (error) {
    next(error);
  }
};


/**
 * @desc    Get sent connection requests for authenticated student
 * @route   GET /api/connections/sent
 * @access  Private (Student role only)
 */
const getSentRequests = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const requests = await fetchSentRequests(studentId);

    res.status(200).json({
      status: 'success',
      data: {
        count: requests.length,
        requests
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get received connection requests for authenticated alumnus
 * @route   GET /api/connections/received
 * @access  Private (Alumni role only)
 */
const getReceivedRequests = async (req, res, next) => {
  try {
    const alumniId = req.user.id;
    const requests = await fetchReceivedRequests(alumniId);

    res.status(200).json({
      status: 'success',
      data: {
        count: requests.length,
        requests
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Accept a received connection request
 * @route   PUT /api/connections/:id/accept
 * @access  Private (Alumni role only)
 */
const acceptRequest = async (req, res, next) => {
  try {
    const requestId = Number(req.params.id);
    const alumniId = req.user.id;

    if (isNaN(requestId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid request ID parameter'
      });
    }

    const requestRecord = await findRequestById(requestId);
    if (!requestRecord) {
      return res.status(404).json({
        status: 'error',
        message: 'Connection request not found'
      });
    }

    // Security check: Only the targeted alumni can accept the request
    if (requestRecord.alumni_id !== alumniId) {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden. You are not authorized to accept this connection request.'
      });
    }

    const updatedRecord = await updateRequestStatus(requestId, 'accepted');

    // Notify student that request was accepted
    const { createNotification } = require('../models/notificationModel');
    await createNotification({
      userId: requestRecord.student_id,
      type: 'connection',
      message: `${req.user.name || 'An alumnus'} accepted your connection request.`,
      relatedId: requestId
    }).catch(() => {});

    res.status(200).json({
      status: 'success',
      message: 'Connection request accepted successfully',
      data: {
        request: updatedRecord
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject a received connection request
 * @route   PUT /api/connections/:id/reject
 * @access  Private (Alumni role only)
 */
const rejectRequest = async (req, res, next) => {
  try {
    const requestId = Number(req.params.id);
    const alumniId = req.user.id;

    if (isNaN(requestId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid request ID parameter'
      });
    }

    const requestRecord = await findRequestById(requestId);
    if (!requestRecord) {
      return res.status(404).json({
        status: 'error',
        message: 'Connection request not found'
      });
    }

    // Security check: Only the targeted alumni can reject the request
    if (requestRecord.alumni_id !== alumniId) {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden. You are not authorized to reject this connection request.'
      });
    }

    const updatedRecord = await updateRequestStatus(requestId, 'rejected');

    // Notify student that request was declined
    const { createNotification } = require('../models/notificationModel');
    await createNotification({
      userId: requestRecord.student_id,
      type: 'connection',
      message: `${req.user.name || 'An alumnus'} declined your connection request.`,
      relatedId: requestId
    }).catch(() => {});

    res.status(200).json({
      status: 'success',
      message: 'Connection request rejected successfully',
      data: {
        request: updatedRecord
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest
};
