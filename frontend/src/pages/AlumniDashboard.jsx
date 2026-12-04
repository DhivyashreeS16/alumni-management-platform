import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getMe, removeToken } from '../services/authService';
import { getReceivedRequests, acceptConnectionRequest, rejectConnectionRequest } from '../services/connectionService';
import { getAlumniSkills, updateAlumniSkills } from '../services/alumniService';
import {
  FaUserTie,
  FaSignOutAlt,
  FaGraduationCap,
  FaEnvelope,
  FaBuilding,
  FaBriefcase,
  FaCheckCircle,
  FaUserFriends,
  FaCheck,
  FaTimes,
  FaSpinner,
  FaExclamationCircle,
  FaRedo,
  FaTimesCircle,
  FaTools,
  FaPlus,
  FaSave
} from 'react-icons/fa';

function AlumniDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Connection Requests State
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [requestsError, setRequestsError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [actionAlert, setActionAlert] = useState(null);

  // Alumni Profile Skills State
  const [skills, setSkills] = useState([]);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [savingSkills, setSavingSkills] = useState(false);
  const [skillsAlert, setSkillsAlert] = useState(null);

  useEffect(() => {
    getMe()
      .then((res) => {
        setUser(res.data.user);
        setLoading(false);
      })
      .catch((err) => {
        setUser(null);
        setError(err.message);
        setLoading(false);
      });

    fetchReceived();
    fetchSkills();
  }, []);

  const fetchReceived = async () => {
    setLoadingRequests(true);
    setRequestsError(null);
    try {
      const res = await getReceivedRequests();
      setReceivedRequests(res.data?.requests || []);
    } catch (err) {
      console.warn('Error loading received connection requests:', err.message);
      setRequestsError(err.message || 'Failed to load connection requests.');
    } finally {
      setLoadingRequests(false);
    }
  };

  const fetchSkills = async () => {
    setLoadingSkills(true);
    try {
      const res = await getAlumniSkills();
      setSkills(res.data?.skills || []);
    } catch (err) {
      console.warn('Error loading skills:', err.message);
    } finally {
      setLoadingSkills(false);
    }
  };

  const handleAddSkill = (e) => {
    if (e) e.preventDefault();
    const trimmed = newSkillInput.trim();
    if (!trimmed) return;

    const isDuplicate = skills.some(
      (s) => s.toLowerCase().trim() === trimmed.toLowerCase()
    );

    if (isDuplicate) {
      setSkillsAlert({
        type: 'warning',
        message: `Skill "${trimmed}" is already added.`
      });
      return;
    }

    setSkills((prev) => [...prev, trimmed]);
    setNewSkillInput('');
    setSkillsAlert(null);
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
    setSkillsAlert(null);
  };

  const handleSaveSkills = async () => {
    setSavingSkills(true);
    setSkillsAlert(null);
    try {
      const res = await updateAlumniSkills(skills);
      setSkills(res.data?.skills || skills);
      setSkillsAlert({
        type: 'success',
        message: 'Skills updated successfully.'
      });
    } catch (err) {
      setSkillsAlert({
        type: 'danger',
        message: err.message || 'Failed to update skills.'
      });
    } finally {
      setSavingSkills(false);
    }
  };

  const handleAccept = async (requestId) => {
    setUpdatingId(requestId);
    setActionAlert(null);
    try {
      const res = await acceptConnectionRequest(requestId);
      setReceivedRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, status: 'accepted' } : req))
      );
      setActionAlert({
        type: 'success',
        message: res.message || 'Connection request accepted successfully!'
      });
    } catch (err) {
      setActionAlert({
        type: 'danger',
        message: err.message || 'Failed to accept connection request.'
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReject = async (requestId) => {
    setUpdatingId(requestId);
    setActionAlert(null);
    try {
      const res = await rejectConnectionRequest(requestId);
      setReceivedRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, status: 'rejected' } : req))
      );
      setActionAlert({
        type: 'info',
        message: res.message || 'Connection request rejected.'
      });
    } catch (err) {
      setActionAlert({
        type: 'danger',
        message: err.message || 'Failed to reject connection request.'
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    removeToken();
    setUser(null);
    navigate('/');
  };

  const pendingRequests = receivedRequests.filter((r) => r.status === 'pending');
  const acceptedRequests = receivedRequests.filter((r) => r.status === 'accepted');

  return (
    <div className="min-vh-100 bg-light d-flex flex-column" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Top Header Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark py-3 shadow-sm sticky-top">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold text-white" to="/">
            <div className="p-2 rounded-3 bg-primary text-white d-flex align-items-center justify-content-center">
              <FaGraduationCap className="fs-4" />
            </div>
            <span>Alumni Nexus <span className="text-info">AI</span></span>
          </Link>
          <div className="d-flex align-items-center gap-3">
            <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-2 rounded-pill fw-semibold">
              🎓 Alumni Portal
            </span>
            {user && (
              <div className="d-flex align-items-center gap-2 text-white small me-2">
                <div className="rounded-circle bg-primary text-white fw-bold d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px', fontSize: '0.85rem' }}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <span className="fw-semibold d-none d-md-inline">{user.name}</span>
              </div>
            )}
            <button className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1.5 fw-semibold rounded-3 px-3 py-1.5" onClick={handleLogout}>
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container py-4 flex-grow-1">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="row justify-content-center g-4"
        >
          {/* Left Column: Alumni Profile Overview */}
          <div className="col-lg-10">
            <div className="card border border-light-subtle p-4 p-md-5 bg-white shadow-sm rounded-4 mb-4">
              <div className="d-flex align-items-center justify-content-between gap-3 mb-4 pb-3 border-bottom border-light-subtle">
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
                    <FaUserTie className="fs-3" />
                  </div>
                  <div>
                    <h3 className="fw-bold text-dark m-0">Alumni Dashboard</h3>
                    <p className="text-muted small m-0">
                      Welcome to your alumni networking & mentorship center.
                    </p>
                  </div>
                </div>

                {user && (
                  <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-2 rounded-pill fw-semibold">
                    Class of {user.graduation_year || 'Alumni'}
                  </span>
                )}
              </div>

              {loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status"></div>
                  <div className="mt-2 text-muted small">Loading user profile...</div>
                </div>
              ) : error ? (
                <div className="alert alert-danger rounded-3">
                  Error loading profile: {error}. Please <Link to="/login?role=alumni">Login</Link> again.
                </div>
              ) : user ? (
                <div>
                  <div className="alert alert-primary bg-primary bg-opacity-10 border-primary border-opacity-25 text-primary-emphasis d-flex align-items-center gap-2 mb-4 rounded-3">
                    <FaCheckCircle className="fs-4 flex-shrink-0 text-primary" />
                    <div>
                      <strong>Authentication Verified:</strong> Logged in successfully with JWT authorization as <strong>{user.name}</strong>.
                    </div>
                  </div>

                  <h5 className="fw-bold mb-3 text-dark">Alumni Profile Details</h5>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded-3 border border-light-subtle">
                        <small className="text-muted d-block mb-1">Full Name</small>
                        <div className="fw-bold text-dark">{user.name}</div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded-3 border border-light-subtle">
                        <small className="text-muted d-block mb-1"><FaEnvelope className="me-1 text-secondary" /> Email</small>
                        <div className="fw-bold text-dark">{user.email}</div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded-3 border border-light-subtle">
                        <small className="text-muted d-block mb-1"><FaBuilding className="me-1 text-secondary" /> Department</small>
                        <div className="fw-bold text-dark">{user.department || 'Not specified'}</div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded-3 border border-light-subtle">
                        <small className="text-muted d-block mb-1"><FaBriefcase className="me-1 text-secondary" /> Current Company / Role</small>
                        <div className="fw-bold text-dark">{user.company || 'Not specified'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Skills Section Card */}
            <div className="card border border-light-subtle p-4 p-md-5 bg-white shadow-sm rounded-4 mb-4">
              <div className="d-flex align-items-center justify-content-between gap-3 mb-3 pb-3 border-bottom border-light-subtle">
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
                    <FaTools className="fs-4" />
                  </div>
                  <div>
                    <h4 className="fw-bold text-dark m-0">Skills</h4>
                    <p className="text-muted small m-0">
                      Add your professional and technical skills to improve student-alumni matching.
                    </p>
                  </div>
                </div>
              </div>

              {skillsAlert && (
                <div className={`alert alert-${skillsAlert.type} alert-dismissible fade show rounded-3 small mb-3`} role="alert">
                  {skillsAlert.message}
                  <button type="button" className="btn-close" onClick={() => setSkillsAlert(null)}></button>
                </div>
              )}

              {loadingSkills ? (
                <div className="text-center py-3">
                  <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                  <span className="ms-2 text-muted small">Loading skills...</span>
                </div>
              ) : (
                <div>
                  {/* Skill Chips */}
                  <div className="mb-4">
                    {skills.length === 0 ? (
                      <div className="p-3 bg-light rounded-3 text-muted small border border-dashed">
                        No skills added yet.
                      </div>
                    ) : (
                      <div className="d-flex flex-wrap gap-2">
                        {skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-2 rounded-pill fs-6 fw-semibold d-inline-flex align-items-center gap-2"
                          >
                            <span>{skill}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(skill)}
                              className="border-0 bg-transparent p-0 m-0 d-inline-flex align-items-center text-primary"
                              aria-label={`Remove ${skill}`}
                              style={{ cursor: 'pointer', opacity: 0.7 }}
                              onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                              onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.7')}
                            >
                              <FaTimes style={{ fontSize: '0.75rem' }} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Input Row: [ Enter a skill... ] [ Add ] */}
                  <form onSubmit={handleAddSkill} className="d-flex gap-2 mb-4">
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Enter a skill..."
                      value={newSkillInput}
                      onChange={(e) => setNewSkillInput(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="btn btn-outline-primary fw-semibold rounded-3 px-4 flex-shrink-0 d-flex align-items-center gap-1.5"
                    >
                      <FaPlus /> Add
                    </button>
                  </form>

                  {/* Save Button */}
                  <div>
                    <button
                      type="button"
                      onClick={handleSaveSkills}
                      disabled={savingSkills}
                      className="btn btn-primary fw-semibold rounded-3 px-4 py-2 d-inline-flex align-items-center gap-2 shadow-sm"
                    >
                      {savingSkills ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-1" role="status"></span> Saving...
                        </>
                      ) : (
                        <>
                          <FaSave /> Save Skills
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Connection Requests Card Section */}
            <div className="card border border-light-subtle p-4 p-md-5 bg-white shadow-sm rounded-4">
              <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4 pb-3 border-bottom border-light-subtle">
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
                    <FaUserFriends className="fs-3" />
                  </div>
                  <div>
                    <h3 className="fw-bold text-dark m-0">Received Connection Requests</h3>
                    <p className="text-muted small m-0">
                      Manage student mentorship inquiries and connection requests
                    </p>
                  </div>
                </div>

                <button
                  onClick={fetchReceived}
                  className="btn btn-outline-secondary btn-sm fw-semibold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
                >
                  <FaRedo /> Refresh Requests
                </button>
              </div>

              {actionAlert && (
                <div className={`alert alert-${actionAlert.type} alert-dismissible fade show rounded-3 small mb-4`} role="alert">
                  {actionAlert.message}
                  <button type="button" className="btn-close" onClick={() => setActionAlert(null)}></button>
                </div>
              )}

              {/* Status Summary Cards */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                  <div className="p-3 bg-light rounded-3 border border-light-subtle d-flex align-items-center justify-content-between">
                    <span className="text-muted small fw-semibold">Total Requests Received</span>
                    <span className="fw-bold fs-5 text-dark">{receivedRequests.length}</span>
                  </div>
                </div>
                <div className="col-12 col-md-4">
                  <div className="p-3 bg-warning bg-opacity-10 rounded-3 border border-warning border-opacity-25 d-flex align-items-center justify-content-between">
                    <span className="text-dark small fw-semibold">Pending Review</span>
                    <span className="fw-bold fs-5 text-warning">{pendingRequests.length}</span>
                  </div>
                </div>
                <div className="col-12 col-md-4">
                  <div className="p-3 bg-primary bg-opacity-10 rounded-3 border border-primary border-opacity-25 d-flex align-items-center justify-content-between">
                    <span className="text-primary small fw-semibold">Accepted Connections</span>
                    <span className="fw-bold fs-5 text-primary">{acceptedRequests.length}</span>
                  </div>
                </div>
              </div>

              {loadingRequests ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                  <div className="mt-2 text-muted small">Loading received connection requests...</div>
                </div>
              ) : requestsError ? (
                <div className="alert alert-danger d-flex align-items-center justify-content-between gap-3 p-3.5 rounded-3 m-0">
                  <div className="d-flex align-items-center gap-3">
                    <FaExclamationCircle className="fs-4 flex-shrink-0" />
                    <div>
                      <div className="fw-bold">Unable to Load Requests</div>
                      <div className="small">{requestsError}</div>
                    </div>
                  </div>
                  <button onClick={fetchReceived} className="btn btn-outline-danger btn-sm fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-1.5">
                    <FaRedo /> Retry
                  </button>
                </div>
              ) : receivedRequests.length === 0 ? (
                <div className="p-5 bg-light rounded-3 text-center border border-dashed">
                  <FaUserFriends className="display-4 text-muted mb-3" />
                  <h5 className="fw-bold text-dark mb-2">No Connection Requests Received</h5>
                  <p className="text-muted small m-0">
                    When students reach out based on skill matching, their requests will appear here.
                  </p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {receivedRequests.map((req) => {
                    const isUpdating = updatingId === req.id;
                    const initials = req.student_name ? req.student_name[0].toUpperCase() : 'S';

                    return (
                      <motion.div
                        key={req.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-white rounded-3 border border-light-subtle shadow-sm d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3"
                      >
                        <div className="d-flex align-items-center gap-3">
                          <div
                            className="rounded-circle bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{ width: '44px', height: '44px', fontSize: '1rem' }}
                          >
                            {initials}
                          </div>
                          <div>
                            <h5 className="fw-bold text-dark mb-1">{req.student_name}</h5>
                            <div className="text-muted small mb-1"><FaEnvelope className="me-1 text-secondary" /> {req.student_email}</div>
                            <div className="d-flex flex-wrap gap-2 text-muted extra-small">
                              <span><FaGraduationCap className="me-1 text-primary" /> Department: <strong>{req.student_department || 'General'}</strong></span>
                              <span>•</span>
                              <span>Class of <strong>{req.student_graduation_year || 'N/A'}</strong></span>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons / Status Indicator */}
                        <div className="d-flex align-items-center gap-2 ms-auto ms-md-0">
                          {req.status === 'pending' ? (
                            <>
                              <button
                                onClick={() => handleAccept(req.id)}
                                disabled={isUpdating}
                                className="btn btn-primary btn-sm fw-semibold px-3 py-2 rounded-3 d-flex align-items-center gap-1.5 shadow-sm"
                              >
                                {isUpdating ? <FaSpinner className="spinner-border spinner-border-sm" /> : <FaCheck />} Accept
                              </button>
                              <button
                                onClick={() => handleReject(req.id)}
                                disabled={isUpdating}
                                className="btn btn-outline-secondary btn-sm fw-semibold px-3 py-2 rounded-3 d-flex align-items-center gap-1.5"
                              >
                                {isUpdating ? <FaSpinner className="spinner-border spinner-border-sm" /> : <FaTimes />} Reject
                              </button>
                            </>
                          ) : req.status === 'accepted' ? (
                            <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill fs-6 fw-semibold">
                              <FaCheckCircle className="me-1" /> Connection Accepted
                            </span>
                          ) : req.status === 'rejected' ? (
                            <span className="badge bg-secondary bg-opacity-10 text-secondary border border-secondary border-opacity-25 px-3 py-2 rounded-pill fs-6 fw-semibold">
                              <FaTimesCircle className="me-1" /> Request Declined
                            </span>
                          ) : null}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default AlumniDashboard;

