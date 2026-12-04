import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getMe, removeToken } from '../services/authService';
import { uploadResume, getMyResume, deleteMyResume, analyzeResume, getMyAnalysis } from '../services/resumeService';
import { getAlumniRecommendations } from '../services/recommendationService';
import { sendConnectionRequest, getSentRequests } from '../services/connectionService';
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../services/notificationService';
import { getAvailableAssessments, getResumeSkillsTest, getAssessmentQuestions, submitAssessment, getMyAssessmentResults } from '../services/assessmentService';
import { OpportunitiesContent } from './StudentOpportunities';


import {
  FaTachometerAlt,
  FaUser,
  FaFileAlt,
  FaBrain,
  FaUserGraduate,
  FaUserFriends,
  FaBriefcase,
  FaBell,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaGraduationCap,
  FaCheckCircle,
  FaArrowRight,
  FaUpload,
  FaSearch,
  FaLightbulb,
  FaEnvelope,
  FaBuilding,
  FaCalendarAlt,
  FaChevronRight,
  FaStar,
  FaRocket,
  FaExclamationCircle,
  FaLaptopCode,
  FaBullhorn,
  FaFilePdf,
  FaFolderOpen,
  FaTrash,
  FaRedo,
  FaPaperPlane,
  FaClock,
  FaUserPlus,
  FaTimesCircle,
  FaCheck,
  FaAward,
  FaQuestionCircle,
  FaCheckDouble,
  FaPlay
} from 'react-icons/fa';

function StudentDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // Active Sidebar / Tab state
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
  }, []);

  // Fetch real unread notification count
  useEffect(() => {
    if (user) {
      fetchUnreadCount();
    }
  }, [user, activeTab]);

  const fetchUnreadCount = async () => {
    try {
      const res = await getNotifications();
      if (res && res.data) {
        setUnreadCount(res.data.unread_count || 0);
      }
    } catch (err) {
      console.warn('Failed to fetch unread notification count:', err.message);
    }
  };

  const handleLogout = () => {
    removeToken();
    setUser(null);
    navigate('/');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
    { id: 'profile', label: 'My Profile', icon: <FaUser /> },
    { id: 'resume', label: 'Resume', icon: <FaFileAlt /> },
    { id: 'skills', label: 'Skill Analysis', icon: <FaBrain /> },
    { id: 'assessments', label: 'Skill Assessment', icon: <FaAward /> },
    { id: 'recommendations', label: 'Alumni Recommendations', icon: <FaUserGraduate /> },
    { id: 'connections', label: 'Connections', icon: <FaUserFriends /> },
    { id: 'opportunities', label: 'Opportunities', icon: <FaBriefcase /> },
    { id: 'notifications', label: 'Notifications', icon: <FaBell />, badge: unreadCount > 0 ? unreadCount : undefined }
  ];


  if (loading) {
    return (
      <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center bg-light">
        <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status"></div>
        <p className="mt-3 text-muted fw-semibold">Loading Student Portal...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center bg-light p-4">
        <div className="card shadow-sm border-0 p-4 p-md-5 text-center style-card" style={{ maxWidth: '500px' }}>
          <FaExclamationCircle className="display-3 text-danger mb-3 mx-auto" />
          <h4 className="fw-bold text-dark">Access Restricted</h4>
          <p className="text-muted small mb-4">
            {error || 'No active session token found. Please log in with your student credentials.'}
          </p>
          <Link to="/login?role=student" className="btn btn-primary fw-bold px-4 py-2 rounded-3">
            Go to Student Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex min-vh-100 bg-light" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 z-3 d-lg-none"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`bg-dark text-white d-flex flex-column position-fixed top-0 start-0 h-100 z-3 transition-all ${
          sidebarOpen ? 'd-flex' : 'd-none d-lg-flex'
        }`}
        style={{
          width: '260px',
          minWidth: '260px',
          backgroundColor: '#0f172a',
          borderRight: '1px solid #1e293b'
        }}
      >
        {/* Sidebar Header */}
        <div className="p-3 p-lg-4 border-bottom border-secondary border-opacity-25 d-flex align-items-center justify-content-between">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none text-white">
            <div className="p-2 rounded-3 bg-primary bg-gradient text-white d-flex align-items-center justify-content-center">
              <FaGraduationCap className="fs-4" />
            </div>
            <div>
              <div className="fw-bold fs-6 leading-tight">Alumni Nexus</div>
              <div className="text-info small fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>
                STUDENT PORTAL
              </div>
            </div>
          </Link>
          <button
            className="btn btn-link text-white-50 d-lg-none p-0"
            onClick={() => setSidebarOpen(false)}
          >
            <FaTimes className="fs-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="py-3 px-2 flex-grow-1 overflow-y-auto">
          <div className="text-uppercase px-3 mb-2 text-muted fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>
            Main Menu
          </div>
          <nav className="nav flex-column gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`nav-link d-flex align-items-center justify-content-between px-3 py-2.5 rounded-3 border-0 text-start transition-all ${
                    isActive
                      ? 'bg-primary text-white fw-bold shadow-sm'
                      : 'text-light text-opacity-75 hover-bg-dark'
                  }`}
                  style={{
                    backgroundColor: isActive ? '#2563eb' : 'transparent',
                    cursor: 'pointer'
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <span className={`fs-5 ${isActive ? 'text-white' : 'text-info'}`}>{item.icon}</span>
                    <span style={{ fontSize: '0.9rem' }}>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`badge rounded-pill ${isActive ? 'bg-white text-primary' : 'bg-danger'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer / User Quick Info & Logout */}
        <div className="p-3 border-top border-secondary border-opacity-25 bg-black bg-opacity-25">
          <div className="d-flex align-items-center gap-2 mb-3">
            <div
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
              style={{ width: '38px', height: '38px', fontSize: '0.9rem' }}
            >
              {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div className="overflow-hidden">
              <div className="fw-bold text-white text-truncate" style={{ fontSize: '0.85rem' }}>
                {user.name}
              </div>
              <div className="text-muted small text-truncate" style={{ fontSize: '0.75rem' }}>
                {user.email}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-outline-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2 py-2 fw-semibold rounded-3"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Dashboard Layout Area */}
      <div className="flex-grow-1 d-flex flex-column min-w-0 student-dashboard-main">
        {/* Top Navbar Header */}
        <header className="bg-white border-bottom sticky-top py-2.5 px-3 px-lg-4 shadow-sm z-2">
          <div className="d-flex align-items-center justify-content-between gap-3">
            {/* Left Header Controls */}
            <div className="d-flex align-items-center gap-3">
              <button
                className="btn btn-light d-lg-none border-0 p-2"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <FaBars className="fs-5 text-dark" />
              </button>

              <div className="d-none d-md-flex align-items-center gap-2 bg-light px-3 py-1.5 rounded-pill border">
                <FaSearch className="text-muted small" />
                <input
                  type="text"
                  placeholder="Search alumni, skills, opportunities..."
                  className="bg-transparent border-0 small text-dark focus-ring-none"
                  style={{ outline: 'none', width: '220px', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            {/* Right Header Info */}
            <div className="d-flex align-items-center gap-3">
              {/* Notification Bell */}
              <button
                onClick={() => setActiveTab('notifications')}
                className="btn btn-light position-relative rounded-circle p-2 border-0"
                title="Notifications"
              >
                <FaBell className="text-secondary fs-5" />
                {unreadCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
                    <span className="visually-hidden">New notifications</span>
                  </span>
                )}
              </button>

              {/* Student Role Badge */}
              <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold border border-primary border-opacity-25 d-none d-sm-inline-block">
                🎓 Student
              </span>

              {/* User Dropdown Profile Pill */}
              <div
                onClick={() => setActiveTab('profile')}
                className="d-flex align-items-center gap-2 p-1 pe-3 rounded-pill bg-light border cursor-pointer hover-shadow"
                style={{ cursor: 'pointer' }}
              >
                <div
                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold"
                  style={{ width: '32px', height: '32px', fontSize: '0.85rem' }}
                >
                  {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <span className="fw-semibold text-dark d-none d-md-inline" style={{ fontSize: '0.85rem' }}>
                  {user.name}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content View Container */}
        <main className="p-3 p-md-4 p-lg-5 flex-grow-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardOverviewTab user={user} setActiveTab={setActiveTab} />
              )}
              {activeTab === 'profile' && <ProfileTab user={user} />}
              {activeTab === 'resume' && <ResumeTab />}
              {activeTab === 'skills' && <SkillAnalysisTab setActiveTab={setActiveTab} />}
              {activeTab === 'assessments' && <SkillAssessmentTab setActiveTab={setActiveTab} />}
              {activeTab === 'recommendations' && <RecommendationsTab setActiveTab={setActiveTab} />}
              {activeTab === 'connections' && <ConnectionsTab setActiveTab={setActiveTab} />}
              {activeTab === 'opportunities' && <OpportunitiesTab />}
              {activeTab === 'notifications' && <NotificationsTab />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

/* ==========================================
 * 1. DASHBOARD OVERVIEW TAB COMPONENT
 * ========================================== */
/* ==========================================
 * 1. DASHBOARD OVERVIEW TAB COMPONENT
 * ========================================== */
function DashboardOverviewTab({ user, setActiveTab }) {
  const [resumeData, setResumeData] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(true);

  const [analysisData, setAnalysisData] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(true);

  const [connections, setConnections] = useState([]);
  const [connectionsLoading, setConnectionsLoading] = useState(true);

  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(true);

  useEffect(() => {
    loadOverviewData();
  }, []);

  const loadOverviewData = async () => {
    // 1. Fetch Resume
    setResumeLoading(true);
    try {
      const res = await getMyResume();
      setResumeData(res && res.resume ? res.resume : null);
    } catch (err) {
      console.warn('Overview Resume fetch error:', err.message);
      setResumeData(null);
    } finally {
      setResumeLoading(false);
    }

    // 2. Fetch Skill Analysis
    setAnalysisLoading(true);
    try {
      const res = await getMyAnalysis();
      setAnalysisData(res && res.analysis ? res.analysis : null);
    } catch (err) {
      console.warn('Overview Analysis fetch error:', err.message);
      setAnalysisData(null);
    } finally {
      setAnalysisLoading(false);
    }

    // 3. Fetch Connections
    setConnectionsLoading(true);
    try {
      const res = await getSentRequests();
      setConnections(res && res.data && res.data.requests ? res.data.requests : []);
    } catch (err) {
      console.warn('Overview Connections fetch error:', err.message);
      setConnections([]);
    } finally {
      setConnectionsLoading(false);
    }

    // 4. Fetch Recommendations
    setRecommendationsLoading(true);
    try {
      const res = await getAlumniRecommendations();
      setRecommendations(res && res.data && res.data.recommendations ? res.data.recommendations : []);
    } catch (err) {
      console.warn('Overview Recommendations fetch error:', err.message);
      setRecommendations([]);
    } finally {
      setRecommendationsLoading(false);
    }
  };

  const connectedCount = connections.filter((c) => c.status === 'accepted').length;
  const pendingCount = connections.filter((c) => c.status === 'pending').length;

  // Profile completion score calculation based on real user details
  const profileFields = [user.name, user.email, user.department, user.graduation_year, user.company];
  const filledFieldsCount = profileFields.filter(Boolean).length;
  let profilePercent = Math.round((filledFieldsCount / 5) * 60);
  if (resumeData) profilePercent += 20;
  if (analysisData) profilePercent += 20;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Welcome Banner */}
      <div
        className="card border-0 rounded-4 text-white shadow-sm p-4 p-md-5 overflow-hidden position-relative"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0d9488 100%)'
        }}
      >
        <div className="row align-items-center position-relative z-1">
          <div className="col-lg-8">
            <div className="d-inline-flex align-items-center gap-2 bg-white bg-opacity-15 text-white px-3 py-1 rounded-pill small fw-semibold mb-3 border border-white border-opacity-25">
              <FaRocket className="text-warning" /> AI-Powered Career Network
            </div>
            <h1 className="fw-bold text-white mb-2 display-6">
              Welcome back, {user.name}! 👋
            </h1>
            <p className="text-white-50 fs-6 mb-4" style={{ maxWidth: '600px' }}>
              {user.department || 'Student Portal'} {user.graduation_year ? `• Class of ${user.graduation_year}` : ''}.
              Explore AI alumni matches, parse your resume for skill gaps, and accelerate your career.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('recommendations')}
                className="btn btn-light text-primary fw-bold px-4 py-2.5 rounded-3 shadow-sm d-flex align-items-center gap-2"
              >
                Find Alumni Matches <FaArrowRight />
              </button>
              <button
                onClick={() => setActiveTab('resume')}
                className="btn btn-outline-light fw-bold px-4 py-2.5 rounded-3 d-flex align-items-center gap-2"
              >
                <FaUpload /> Upload Resume
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Metric / Stat Cards Grid */}
      <div className="row g-3">
        {/* Card 1: Profile Completion */}
        <div className="col-12 col-sm-6 col-xl-3">
          <motion.div
            whileHover={{ y: -4 }}
            className="card border-0 shadow-sm rounded-4 p-3.5 bg-white h-100"
          >
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="text-muted small fw-bold text-uppercase">Profile Completion</span>
              <div className="p-2.5 rounded-3 bg-primary bg-opacity-10 text-primary">
                <FaUser className="fs-5" />
              </div>
            </div>
            <h2 className="fw-bold text-dark mb-1">{profilePercent}%</h2>
            <div className="progress mb-2" style={{ height: '6px' }}>
              <div className="progress-bar bg-primary" role="progressbar" style={{ width: `${profilePercent}%` }}></div>
            </div>
            <button
              onClick={() => setActiveTab('profile')}
              className="btn btn-link text-primary p-0 text-decoration-none small fw-bold d-flex align-items-center gap-1 mt-2"
            >
              Complete Profile <FaChevronRight style={{ fontSize: '0.7rem' }} />
            </button>
          </motion.div>
        </div>

        {/* Card 2: Resume Status */}
        <div className="col-12 col-sm-6 col-xl-3">
          <motion.div
            whileHover={{ y: -4 }}
            className="card border-0 shadow-sm rounded-4 p-3.5 bg-white h-100 d-flex flex-column justify-content-between"
          >
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-muted small fw-bold text-uppercase">Resume Status</span>
                <div className={`p-2.5 rounded-3 ${resumeData ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary bg-opacity-10 text-secondary'}`}>
                  <FaFileAlt className="fs-5" />
                </div>
              </div>

              {resumeLoading ? (
                <div className="spinner-border spinner-border-sm text-primary my-2" role="status"></div>
              ) : resumeData ? (
                <>
                  <h2 className="fw-bold text-dark mb-1">Uploaded</h2>
                  <p className="text-muted small mb-2 text-truncate" title={resumeData.original_filename}>
                    {resumeData.original_filename}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="fw-bold text-secondary mb-1" style={{ fontSize: '1.4rem' }}>No Resume Uploaded</h2>
                  <p className="text-muted small mb-2">Upload PDF to unlock AI skill matching</p>
                </>
              )}
            </div>

            <button
              onClick={() => setActiveTab('resume')}
              className="btn btn-link text-success p-0 text-decoration-none small fw-bold d-flex align-items-center gap-1 mt-auto"
            >
              {resumeData ? 'View Resume Details' : 'Upload Resume'} <FaChevronRight style={{ fontSize: '0.7rem' }} />
            </button>
          </motion.div>
        </div>

        {/* Card 3: Skills Count */}
        <div className="col-12 col-sm-6 col-xl-3">
          <motion.div
            whileHover={{ y: -4 }}
            className="card border-0 shadow-sm rounded-4 p-3.5 bg-white h-100 d-flex flex-column justify-content-between"
          >
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-muted small fw-bold text-uppercase">Skills Identified</span>
                <div className={`p-2.5 rounded-3 ${analysisData ? 'bg-warning bg-opacity-10 text-warning' : 'bg-secondary bg-opacity-10 text-secondary'}`}>
                  <FaBrain className="fs-5" />
                </div>
              </div>

              {analysisLoading ? (
                <div className="spinner-border spinner-border-sm text-warning my-2" role="status"></div>
              ) : analysisData && analysisData.detected_skills && analysisData.detected_skills.length > 0 ? (
                <>
                  <h2 className="fw-bold text-dark mb-1">{analysisData.skills_count} Skills</h2>
                  <p className="text-muted small mb-2 text-truncate" title={analysisData.detected_skills.join(', ')}>
                    {analysisData.detected_skills.slice(0, 3).join(', ')}
                    {analysisData.detected_skills.length > 3 ? ` + ${analysisData.detected_skills.length - 3} more` : ''}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="fw-bold text-secondary mb-1" style={{ fontSize: '1.3rem' }}>Skills Analysis Pending</h2>
                  <p className="text-muted small mb-2">Analyze your resume to detect skills</p>
                </>
              )}
            </div>

            <button
              onClick={() => setActiveTab('skills')}
              className="btn btn-link text-warning text-darken p-0 text-decoration-none small fw-bold d-flex align-items-center gap-1 mt-auto"
            >
              {analysisData ? 'Analyze Skill Gaps' : 'Start Skill Analysis'} <FaChevronRight style={{ fontSize: '0.7rem' }} />
            </button>
          </motion.div>
        </div>

        {/* Card 4: Alumni Connections */}
        <div className="col-12 col-sm-6 col-xl-3">
          <motion.div
            whileHover={{ y: -4 }}
            className="card border-0 shadow-sm rounded-4 p-3.5 bg-white h-100 d-flex flex-column justify-content-between"
          >
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-muted small fw-bold text-uppercase">Alumni Connections</span>
                <div className="p-2.5 rounded-3 bg-info bg-opacity-10 text-info">
                  <FaUserFriends className="fs-5" />
                </div>
              </div>

              {connectionsLoading ? (
                <div className="spinner-border spinner-border-sm text-info my-2" role="status"></div>
              ) : (
                <>
                  <h2 className="fw-bold text-dark mb-1">{connectedCount} Connected</h2>
                  <p className="text-muted small mb-2">
                    {pendingCount > 0 ? `${pendingCount} Pending Request${pendingCount !== 1 ? 's' : ''}` : `${recommendations.length} AI Recommendations`}
                  </p>
                </>
              )}
            </div>

            <button
              onClick={() => setActiveTab('recommendations')}
              className="btn btn-link text-info p-0 text-decoration-none small fw-bold d-flex align-items-center gap-1 mt-auto"
            >
              Explore Alumni Matches <FaChevronRight style={{ fontSize: '0.7rem' }} />
            </button>
          </motion.div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="row g-4">
        {/* Recent Connections */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-3">
              <h6 className="fw-bold text-dark m-0 d-flex align-items-center gap-2">
                <FaUserFriends className="text-primary" /> Recent Connections
              </h6>
              <button
                onClick={() => setActiveTab('connections')}
                className="btn btn-link text-primary p-0 text-decoration-none small fw-bold"
              >
                View All
              </button>
            </div>

            {connectionsLoading ? (
              <div className="text-center py-4 text-muted">
                <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                <span className="small">Loading connection history...</span>
              </div>
            ) : connections.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <FaUserFriends className="fs-3 text-secondary mb-2 d-block mx-auto" />
                <div className="fw-bold text-dark small mb-1">No connections yet</div>
                <div className="extra-small text-muted mb-3">Connect with alumni aligned with your career goals.</div>
                <button
                  onClick={() => setActiveTab('recommendations')}
                  className="btn btn-outline-primary btn-sm fw-bold rounded-3"
                >
                  Find Alumni Matches
                </button>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {connections.slice(0, 3).map((item) => (
                  <div key={item.id} className="d-flex align-items-center justify-content-between p-2.5 rounded-3 bg-light">
                    <div className="d-flex align-items-center gap-3 overflow-hidden">
                      <div className="rounded-circle bg-primary bg-opacity-15 text-primary fw-bold p-2 text-center flex-shrink-0" style={{ width: '40px', height: '40px' }}>
                        {item.alumni_name ? item.alumni_name.charAt(0).toUpperCase() : 'A'}
                      </div>
                      <div className="overflow-hidden">
                        <div className="fw-bold text-dark small text-truncate">{item.alumni_name}</div>
                        <div className="text-muted extra-small text-truncate">
                          {item.alumni_department || 'Alumni'} {item.alumni_company ? `@ ${item.alumni_company}` : ''}
                        </div>
                      </div>
                    </div>
                    <span className={`badge px-2.5 py-1 rounded-pill extra-small fw-bold flex-shrink-0 ${
                      item.status === 'accepted' ? 'bg-success bg-opacity-15 text-success' : item.status === 'rejected' ? 'bg-danger bg-opacity-15 text-danger' : 'bg-warning bg-opacity-20 text-dark'
                    }`}>
                      {item.status === 'accepted' ? 'Connected' : item.status === 'rejected' ? 'Declined' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Alumni Matches */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-3">
              <h6 className="fw-bold text-dark m-0 d-flex align-items-center gap-2">
                <FaStar className="text-warning" /> AI Alumni Matches
              </h6>
              <button
                onClick={() => setActiveTab('recommendations')}
                className="btn btn-link text-primary p-0 text-decoration-none small fw-bold"
              >
                View Matches
              </button>
            </div>

            {recommendationsLoading ? (
              <div className="text-center py-4 text-muted">
                <div className="spinner-border spinner-border-sm text-warning me-2" role="status"></div>
                <span className="small">Calculating alumni skill matches...</span>
              </div>
            ) : recommendations.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <FaStar className="fs-3 text-warning mb-2 d-block mx-auto" />
                <div className="fw-bold text-dark small mb-1">No alumni matches available yet</div>
                <div className="extra-small text-muted mb-3">Upload your resume to generate skill-based recommendations.</div>
                <button
                  onClick={() => setActiveTab('resume')}
                  className="btn btn-outline-warning text-dark btn-sm fw-bold rounded-3"
                >
                  Upload Resume
                </button>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {recommendations.slice(0, 3).map((rec) => (
                  <div key={rec.id} className="d-flex align-items-center justify-content-between p-2.5 rounded-3 bg-light border border-opacity-50">
                    <div className="d-flex align-items-center gap-3 overflow-hidden">
                      <div className="rounded-circle bg-warning bg-opacity-20 text-dark fw-bold p-2 text-center flex-shrink-0" style={{ width: '40px', height: '40px' }}>
                        {rec.name ? rec.name.charAt(0).toUpperCase() : 'A'}
                      </div>
                      <div className="overflow-hidden">
                        <div className="fw-bold text-dark small text-truncate">{rec.name}</div>
                        <div className="text-muted extra-small text-truncate">
                          {rec.department || 'Alumni'} {rec.company ? `@ ${rec.company}` : ''}
                        </div>
                      </div>
                    </div>
                    <span className="badge bg-success px-2.5 py-1.5 rounded-pill flex-shrink-0">
                      {rec.match_percentage}% Match
                    </span>
                  </div>
                ))}

                <div className="p-3 rounded-3 bg-primary bg-opacity-10 text-primary small d-flex align-items-center gap-2 border border-primary border-opacity-20 mt-1">
                  <FaLightbulb className="fs-5 flex-shrink-0 text-warning" />
                  <div>
                    <strong>AI Insights:</strong> Update your resume or target skills to refresh real-time alumni recommendations.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================
 * 2. PLACEHOLDER SUB-TAB COMPONENTS
 * ========================================== */

function ProfileTab({ user }) {
  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
      <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
        <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
          <FaUser className="fs-3" />
        </div>
        <div>
          <h3 className="fw-bold text-dark m-0">My Student Profile</h3>
          <p className="text-muted small m-0">Manage your profile information and career targets</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <label className="form-label small fw-bold text-secondary">Full Name</label>
          <input type="text" className="form-control" defaultValue={user.name} readOnly />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-secondary">Email Address</label>
          <input type="email" className="form-control" defaultValue={user.email} readOnly />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-secondary">Department</label>
          <input type="text" className="form-control" defaultValue={user.department || 'Computer Science'} readOnly />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-secondary">Graduation Year</label>
          <input type="text" className="form-control" defaultValue={user.graduation_year || '2025'} readOnly />
        </div>
        <div className="col-12">
          <label className="form-label small fw-bold text-secondary">Target Career Goal</label>
          <input type="text" className="form-control" placeholder="e.g. Machine Learning Engineer / Software Developer" defaultValue="Full Stack & AI Developer" readOnly />
        </div>
      </div>
      <div className="mt-4 p-3 bg-light rounded-3 text-muted small">
        ℹ️ Profile updates and editable bio settings will be synchronized with backend profile services in upcoming releases.
      </div>
    </div>
  );
}

function ResumeTab() {
  const [activeResume, setActiveResume] = useState(null);
  const [fetchingResume, setFetchingResume] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);
  const [isReplacing, setIsReplacing] = useState(false);
  const fileInputRef = React.useRef(null);

  // Fetch authenticated student's active resume metadata on component load
  useEffect(() => {
    fetchCurrentResume();
  }, []);

  const fetchCurrentResume = async () => {
    setFetchingResume(true);
    setValidationError(null);
    try {
      const res = await getMyResume();
      if (res && res.resume) {
        setActiveResume(res.resume);
      } else {
        setActiveResume(null);
      }
    } catch (err) {
      console.warn('Error loading resume metadata:', err.message);
      setActiveResume(null);
    } finally {
      setFetchingResume(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setValidationError(null);
    setStatusMessage(null);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    // PDF MIME & extension validation check
    const isPdfType = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdfType) {
      setSelectedFile(null);
      setValidationError('Invalid file format. Only PDF documents (.pdf) are allowed.');
      if (e.target) e.target.value = '';
      return;
    }

    // 5 MB file size limit check
    if (file.size > 5 * 1024 * 1024) {
      setSelectedFile(null);
      setValidationError('File size exceeds the 5 MB limit. Please select a smaller PDF file.');
      if (e.target) e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleSelectButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setValidationError('Please select a PDF file before clicking Upload Resume.');
      return;
    }

    setUploading(true);
    setValidationError(null);
    setStatusMessage(null);

    try {
      const res = await uploadResume(selectedFile);
      setStatusMessage(res.message || 'Resume uploaded successfully');
      setActiveResume(res.resume);
      setSelectedFile(null);
      setIsReplacing(false);
    } catch (err) {
      setValidationError(err.message || 'Failed to upload resume. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!window.confirm('Are you sure you want to delete your active resume?')) {
      return;
    }

    setDeleting(true);
    setValidationError(null);
    setStatusMessage(null);

    try {
      const res = await deleteMyResume();
      setStatusMessage(res.message || 'Resume deleted successfully');
      setActiveResume(null);
      setSelectedFile(null);
      setIsReplacing(false);
    } catch (err) {
      setValidationError(err.message || 'Failed to delete resume.');
    } finally {
      setDeleting(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (fetchingResume) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
        <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
        <p className="text-muted small fw-semibold">Loading resume details...</p>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
      <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
        <div className="p-3 rounded-circle bg-success bg-opacity-10 text-success">
          <FaFileAlt className="fs-3" />
        </div>
        <div>
          <h3 className="fw-bold text-dark m-0">Resume Management</h3>
          <p className="text-muted small m-0">Upload and inspect your PDF resume for automated skill extraction</p>
        </div>
      </div>

      {/* Global Status Banner Messages */}
      {statusMessage && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-4 py-2.5 px-3 rounded-3 small">
          <FaCheckCircle className="fs-5 flex-shrink-0" />
          <div>{statusMessage}</div>
        </div>
      )}

      {validationError && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4 py-2.5 px-3 rounded-3 small">
          <FaExclamationCircle className="fs-5 flex-shrink-0" />
          <div>{validationError}</div>
        </div>
      )}

      {/* Active Resume Card View (When Resume Exists and Not Replacing) */}
      {activeResume && !isReplacing ? (
        <div className="p-4 bg-light rounded-4 border mb-4">
          <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3 pb-3 border-bottom">
            <div className="d-flex align-items-center gap-3">
              <div className="p-3 rounded-3 bg-danger bg-opacity-10 text-danger">
                <FaFilePdf className="fs-2" />
              </div>
              <div>
                <span className="badge bg-success bg-opacity-15 text-success mb-1 small fw-bold">Active Resume</span>
                <h5 className="fw-bold text-dark m-0">{activeResume.original_filename}</h5>
                <p className="text-muted extra-small m-0">
                  Size: <strong>{formatFileSize(activeResume.file_size)}</strong> • Uploaded on: <strong>{formatDate(activeResume.uploaded_at)}</strong>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="d-flex align-items-center gap-2 w-100 w-md-auto">
              <button
                type="button"
                onClick={() => {
                  setIsReplacing(true);
                  setSelectedFile(null);
                  setValidationError(null);
                  setStatusMessage(null);
                }}
                className="btn btn-outline-primary btn-sm fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
              >
                <FaRedo /> Replace Resume
              </button>
              <button
                type="button"
                onClick={handleDeleteSubmit}
                disabled={deleting}
                className="btn btn-outline-danger btn-sm fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
              >
                {deleting ? (
                  <span className="spinner-border spinner-border-sm" role="status"></span>
                ) : (
                  <FaTrash />
                )}
                Delete Resume
              </button>
            </div>
          </div>

          <div className="p-3 bg-white rounded-3 border small text-muted d-flex align-items-center gap-2">
            <FaCheckCircle className="text-success flex-shrink-0" />
            <div>
              <strong>Resume uploaded successfully.</strong> Your resume file is safely stored and registered with your student profile.
            </div>
          </div>
        </div>
      ) : (
        /* PDF Upload Dropzone / Box (When No Resume Exists OR User Clicks Replace) */
        <div className="p-4 p-md-5 border-2 border-dashed rounded-4 text-center bg-light mb-4">
          <FaFilePdf className="display-4 text-danger mb-3" />
          <h5 className="fw-bold text-dark mb-1">
            {isReplacing ? 'Replace your PDF Resume' : 'Select your PDF Resume'}
          </h5>
          <p className="text-muted small mb-4">Only PDF documents are supported (.pdf format, max 5 MB)</p>

          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            accept="application/pdf"
            onChange={handleFileChange}
            className="d-none"
          />

          {/* Action Buttons */}
          <div className="d-flex flex-column flex-sm-row justify-content-center align-items-center gap-3 mb-3">
            <button
              type="button"
              onClick={handleSelectButtonClick}
              className="btn btn-outline-primary fw-bold px-4 py-2.5 rounded-3 d-inline-flex align-items-center gap-2"
            >
              <FaFolderOpen /> Select PDF File
            </button>

            <button
              type="button"
              onClick={handleUploadSubmit}
              disabled={!selectedFile || uploading}
              className="btn btn-success fw-bold px-4 py-2.5 rounded-3 d-inline-flex align-items-center gap-2"
            >
              {uploading ? (
                <span className="spinner-border spinner-border-sm" role="status"></span>
              ) : (
                <FaUpload />
              )}
              {isReplacing ? 'Upload & Replace Resume' : 'Upload Resume'}
            </button>

            {isReplacing && (
              <button
                type="button"
                onClick={() => {
                  setIsReplacing(false);
                  setSelectedFile(null);
                  setValidationError(null);
                }}
                className="btn btn-link text-secondary small fw-bold"
              >
                Cancel Replace
              </button>
            )}
          </div>

          {/* Selected PDF Filename Display */}
          {selectedFile && (
            <div className="mt-3 p-3 bg-white rounded-3 border d-inline-flex align-items-center gap-2 shadow-sm text-dark fw-semibold">
              <FaFilePdf className="text-danger fs-5" />
              <span>Selected File: <strong>{selectedFile.name}</strong></span>
              <span className="badge bg-secondary ms-2 font-monospace">{formatFileSize(selectedFile.size)}</span>
            </div>
          )}
        </div>
      )}

      <div className="p-3 bg-success bg-opacity-10 text-success rounded-3 border border-success border-opacity-25 small d-flex align-items-center gap-2">
        <FaCheckCircle className="flex-shrink-0 fs-5" />
        <div>
          📄 <strong>Backend Integrated:</strong> Resume uploads persist to <code>backend/uploads/resumes/</code> with database tracking.
        </div>
      </div>
    </div>
  );
}

function SkillAnalysisTab({ setActiveTab }) {
  const [analysisData, setAnalysisData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    setFetching(true);
    setErrorMessage(null);
    try {
      const res = await getMyAnalysis();
      setAnalysisData(res);
    } catch (err) {
      console.warn('Error fetching skill analysis:', err.message);
      setErrorMessage('Unable to load skill analysis.');
    } finally {
      setFetching(false);
    }
  };

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const res = await analyzeResume();
      setStatusMessage(res.message || 'Resume skill analysis completed successfully.');
      await fetchAnalysis();
    } catch (err) {
      setErrorMessage(err.message || 'Skill analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (fetching) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
        <div className="spinner-border text-warning mx-auto mb-3" role="status"></div>
        <p className="text-muted small fw-semibold">Loading skill analysis...</p>
      </div>
    );
  }

  const hasResume = !!analysisData?.resume;
  const analysis = analysisData?.analysis;
  const detectedSkills = analysis?.detected_skills || [];

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4 pb-3 border-bottom">
        <div className="d-flex align-items-center gap-3">
          <div className="p-3 rounded-circle bg-warning bg-opacity-10 text-warning">
            <FaBrain className="fs-3" />
          </div>
          <div>
            <h3 className="fw-bold text-dark m-0">AI Skill Analysis Foundation</h3>
            <p className="text-muted small m-0">Extract and detect technical & professional skills from your PDF resume</p>
          </div>
        </div>

        {/* Action Button: Analyze Resume */}
        <div>
          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={analyzing || !hasResume}
            className="btn btn-primary fw-bold px-4 py-2.5 rounded-3 d-inline-flex align-items-center gap-2 shadow-sm"
          >
            {analyzing ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status"></span>
                <span>Extracting Skills...</span>
              </>
            ) : (
              <>
                <FaBrain />
                <span>{analysis ? 'Re-Analyze Resume' : 'Analyze Resume'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Global Status Banner Messages */}
      {statusMessage && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-4 py-2.5 px-3 rounded-3 small">
          <FaCheckCircle className="fs-5 flex-shrink-0" />
          <div>{statusMessage}</div>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4 py-2.5 px-3 rounded-3 small">
          <FaExclamationCircle className="fs-5 flex-shrink-0" />
          <div>{errorMessage}</div>
        </div>
      )}

      {/* Warning Card if Student has NOT uploaded a PDF Resume */}
      {!hasResume && (
        <div className="p-4 bg-warning bg-opacity-10 border border-warning border-opacity-25 rounded-4 text-center mb-4">
          <FaExclamationCircle className="display-5 text-warning mb-3" />
          <h5 className="fw-bold text-dark mb-2">No Active PDF Resume Found</h5>
          <p className="text-muted small mb-4" style={{ maxWidth: '500px', margin: '0 auto' }}>
            To perform skill extraction and analysis, please upload your PDF resume first in the Resume tab.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab && setActiveTab('resume')}
            className="btn btn-warning fw-bold px-4 py-2.5 rounded-3 text-dark d-inline-flex align-items-center gap-2 shadow-sm"
          >
            <FaUpload /> Go to Resume Upload
          </button>
        </div>
      )}

      {/* When Resume Exists but Not Analyzed Yet */}
      {hasResume && !analysis && (
        <div className="p-5 border-2 border-dashed rounded-4 text-center bg-light mb-4">
          <FaLightbulb className="display-4 text-warning mb-3" />
          <h5 className="fw-bold text-dark mb-1">Ready to Extract Skills</h5>
          <p className="text-muted small mb-4">
            Active Resume: <strong>{analysisData.resume.original_filename}</strong>. Click <strong>Analyze Resume</strong> above to extract skills.
          </p>
        </div>
      )}

      {/* Skill Analysis Results Card View */}
      {hasResume && analysis && (
        <div className="d-flex flex-column gap-4">
          {/* Header Metadata Bar */}
          <div className="p-3.5 bg-light rounded-4 border d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3">
            <div>
              <span className="text-muted small">Analyzed PDF Document:</span>
              <div className="fw-bold text-dark d-flex align-items-center gap-2">
                <FaFilePdf className="text-danger" /> {analysisData.resume.original_filename}
              </div>
            </div>
            <div className="text-sm-end">
              <span className="badge bg-success bg-opacity-15 text-success me-2 fs-6">
                {detectedSkills.length} Skills Detected
              </span>
              <span className="text-muted extra-small d-block mt-1">
                Last analyzed: {formatDate(analysis.analyzed_at)}
              </span>
            </div>
          </div>

          {/* Detected Skills Badges & Cards Section */}
          <div className="p-4 bg-white rounded-4 border shadow-sm">
            <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" /> Detected Skills ({detectedSkills.length})
            </h5>

            {detectedSkills.length > 0 ? (
              <div className="d-flex flex-wrap gap-2.5 py-2">
                {detectedSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="badge bg-primary bg-gradient px-3 py-2.5 fs-6 fw-semibold rounded-3 shadow-sm border border-primary border-opacity-25"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-muted small m-0">
                No matching skills detected from our technical skill dictionary in this resume text.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 p-3 bg-light rounded-3 text-muted small d-flex align-items-center gap-2">
        <FaCheckCircle className="text-primary flex-shrink-0 fs-5" />
        <div>
          ℹ️ <strong>Skill Analysis Foundation:</strong> Extracted text and detected skills are saved in MySQL table <code>resume_analyses</code>.
        </div>
      </div>
    </div>
  );
}

function RecommendationsTab({ setActiveTab }) {
  const [recommendationsData, setRecommendationsData] = useState(null);
  const [sentRequestsMap, setSentRequestsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sendingId, setSendingId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const fetchRecommendationsAndSent = async () => {
    setLoading(true);
    setError(null);
    try {
      const [recRes, sentRes] = await Promise.all([
        getAlumniRecommendations(),
        getSentRequests().catch(() => ({ data: { requests: [] } }))
      ]);
      setRecommendationsData(recRes.data || null);

      const map = {};
      if (sentRes.data && sentRes.data.requests) {
        sentRes.data.requests.forEach((req) => {
          const numId = Number(req.alumni_id);
          if (numId) {
            map[numId] = req.status;
            map[String(numId)] = req.status;
          }
        });
      }
      setSentRequestsMap(map);
    } catch (err) {
      console.warn('Error loading recommendations or sent requests:', err.message);
      setError(err.message || 'Failed to fetch recommendations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendationsAndSent();
  }, []);

  const handleSendRequest = async (alumniIdParam) => {
    const alumniId = Number(alumniIdParam);

    if (!alumniId || isNaN(alumniId)) {
      setActionFeedback({
        type: 'danger',
        message: 'Invalid alumni profile'
      });
      return;
    }

    setSendingId(alumniId);
    setActionFeedback(null);
    try {
      const res = await sendConnectionRequest(alumniId);
      setSentRequestsMap((prev) => ({
        ...prev,
        [alumniId]: 'pending',
        [String(alumniId)]: 'pending'
      }));
      setActionFeedback({
        type: 'success',
        message: res.message || 'Connection request sent successfully.'
      });
    } catch (err) {
      let errMsg = 'Unable to send request';
      if (err.status === 401 || err.message?.includes('token') || err.message?.includes('login')) {
        errMsg = 'Please login again';
      } else if (err.status === 403 || err.message?.includes('assessment') || err.message?.includes('Pass')) {
        errMsg = err.message || 'Pass the 20-question skill assessment before requesting a connection.';
      } else if (err.status === 400 && (err.message?.includes('already exists') || err.message?.includes('duplicate'))) {
        errMsg = 'Request already sent';
        setSentRequestsMap((prev) => ({
          ...prev,
          [alumniId]: 'pending',
          [String(alumniId)]: 'pending'
        }));
      } else if (err.message && err.status !== 0) {
        errMsg = err.message;
      }

      setActionFeedback({
        type: 'danger',
        message: errMsg
      });
    } finally {
      setSendingId(null);
    }
  };

  if (loading) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
        <div className="spinner-border text-primary mx-auto mb-3" style={{ width: '2.5rem', height: '2.5rem' }} role="status"></div>
        <h5 className="fw-bold text-dark mb-1">Loading Alumni Recommendations...</h5>
        <p className="text-muted small m-0">Matching your resume skills with registered alumni profiles</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
        <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
          <div className="p-3 rounded-circle bg-danger bg-opacity-10 text-danger">
            <FaExclamationCircle className="fs-4" />
          </div>
          <div>
            <h3 className="fw-bold text-dark m-0">Alumni Recommendations</h3>
            <p className="text-muted small m-0">Alumni matched with your skills and professional interests.</p>
          </div>
        </div>
        <div className="alert alert-danger d-flex align-items-center justify-content-between gap-3 p-3.5 rounded-3 m-0">
          <div>
            <div className="fw-bold">Unable to Load Recommendations</div>
            <div className="small">{error}</div>
          </div>
          <button
            onClick={fetchRecommendationsAndSent}
            className="btn btn-outline-danger btn-sm fw-bold px-3 py-1.5 rounded-3 flex-shrink-0"
          >
            <FaRedo /> Retry
          </button>
        </div>
      </div>
    );
  }

  const hasAnalysis = recommendationsData?.has_analysis;
  const studentSkills = recommendationsData?.student_skills || [];
  const recommendations = recommendationsData?.recommendations || [];
  const hasPassed = recommendationsData?.has_passed_assessment;

  // EMPTY STATE 1: Student has no resume analysis / skills
  if (!hasAnalysis || studentSkills.length === 0) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
        <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
          <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
            <FaUserGraduate className="fs-3" />
          </div>
          <div>
            <h3 className="fw-bold text-dark m-0">Alumni Recommendations</h3>
            <p className="text-muted small m-0">Alumni matched with your skills and professional interests.</p>
          </div>
        </div>

        <div className="p-5 bg-light rounded-4 text-center border">
          <FaFileAlt className="display-4 text-secondary opacity-50 mb-3" />
          <h5 className="fw-bold text-dark mb-2">No Resume Skills Found</h5>
          <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: '480px' }}>
            Upload and analyze your resume first to identify your technical skills and unlock recommendations.
          </p>
          <button
            onClick={() => setActiveTab && setActiveTab('resume')}
            className="btn btn-primary fw-semibold px-4 py-2 rounded-3 d-inline-flex align-items-center gap-2 shadow-sm"
          >
            <FaUpload /> Go to Resume
          </button>
        </div>
      </div>
    );
  }

  // EMPTY STATE 2: Student has not passed the skill assessment
  if (!hasPassed) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
        <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
          <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
            <FaAward className="fs-3" />
          </div>
          <div>
            <h3 className="fw-bold text-dark m-0">Alumni Recommendations</h3>
            <p className="text-muted small m-0">Alumni matched with your skills and professional interests.</p>
          </div>
        </div>

        <div className="p-5 bg-light rounded-4 text-center border">
          <FaAward className="display-4 text-primary opacity-50 mb-3" />
          <h5 className="fw-bold text-dark mb-2">Pass the skill assessment to request a connection.</h5>
          <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: '480px' }}>
            Complete the 20-question skill assessment based on your resume skills with a passing score of at least 70% to view and connect with matched alumni mentors.
          </p>
          <button
            onClick={() => setActiveTab && setActiveTab('assessments')}
            className="btn btn-primary fw-semibold px-4 py-2 rounded-3 d-inline-flex align-items-center gap-2 shadow-sm"
          >
            <FaAward /> Take Skill Assessment
          </button>
        </div>
      </div>
    );
  }

  // EMPTY STATE 3: No matching alumni found
  if (recommendations.length === 0) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
        <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
          <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
            <FaUserGraduate className="fs-3" />
          </div>
          <div>
            <h3 className="fw-bold text-dark m-0">Alumni Recommendations</h3>
            <p className="text-muted small m-0">Alumni matched with your skills and professional interests.</p>
          </div>
        </div>

        <div className="p-5 bg-light rounded-4 text-center border">
          <FaUserGraduate className="display-4 text-muted mb-3" />
          <h5 className="fw-bold text-dark mb-2">No matching alumni found yet.</h5>
          <p className="text-muted small m-0">No registered alumni currently share matching skills with your profile.</p>
        </div>
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return 'A';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold text-dark m-0">Alumni Recommendations</h3>
          <p className="text-muted small m-0">
            Alumni matched with your skills and professional interests.
          </p>
        </div>

        <button
          onClick={fetchRecommendationsAndSent}
          className="btn btn-outline-secondary btn-sm fw-semibold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
        >
          <FaRedo /> Refresh
        </button>
      </div>

      {actionFeedback && (
        <div className={`alert alert-${actionFeedback.type} alert-dismissible fade show rounded-3 small mb-4`} role="alert">
          {actionFeedback.message}
          <button type="button" className="btn-close" onClick={() => setActionFeedback(null)}></button>
        </div>
      )}

      {/* Recommendations Cards Grid */}
      <div className="row g-4">
        {recommendations.map((alumnus, idx) => {
          const rawAlumniId = alumnus.alumni_id ?? alumnus.id;
          const alumniId = Number(rawAlumniId);
          const matchPercentage = alumnus.match_percentage ?? 0;
          const matchedSkillsList = Array.isArray(alumnus.matched_skills) ? alumnus.matched_skills : [];
          const missingSkillsList = Array.isArray(alumnus.missing_skills) ? alumnus.missing_skills : [];
          const initials = getInitials(alumnus.name);
          const requestStatus = sentRequestsMap[alumniId] || sentRequestsMap[String(alumniId)];
          const isSending = sendingId === alumniId;

          return (
            <div key={alumniId || idx} className="col-12 col-md-6 col-xl-4">
              <div className="card border shadow-sm rounded-4 p-4 bg-white h-100 d-flex flex-column hover-shadow transition-all">
                {/* Header: Avatar, Name, Company / Designation */}
                <div className="d-flex align-items-start gap-3 mb-3">
                  <div
                    className="rounded-circle fw-bold d-flex align-items-center justify-content-center flex-shrink-0 bg-light text-primary border"
                    style={{
                      width: '46px',
                      height: '46px',
                      fontSize: '1rem'
                    }}
                  >
                    {initials}
                  </div>
                  <div className="overflow-hidden">
                    <h6 className="fw-bold text-dark m-0 text-truncate">{alumnus.name}</h6>
                    <div className="text-muted extra-small text-truncate mt-0.5">
                      {alumnus.company || 'Industry Partner'} {alumnus.designation ? `• ${alumnus.designation}` : ''}
                    </div>
                  </div>
                </div>

                {/* Match Percentage Indicator */}
                <div className="d-flex align-items-center justify-content-between p-2.5 bg-light rounded-3 mb-3 border">
                  <span className="small fw-semibold text-secondary">Match</span>
                  <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-2.5 py-1 rounded-pill small fw-bold">
                    {matchPercentage}%
                  </span>
                </div>

                {/* Matched Skills */}
                <div className="mb-3">
                  <div className="text-muted extra-small fw-semibold text-uppercase mb-1.5">
                    Matched Skills:
                  </div>
                  {matchedSkillsList.length > 0 ? (
                    <div className="d-flex flex-wrap gap-1.5">
                      {matchedSkillsList.map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-20 px-2.5 py-1.5 rounded-3 extra-small fw-medium"
                        >
                          ✓ {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted extra-small fst-italic">None</span>
                  )}
                </div>

                {/* Missing Skills */}
                <div className="mb-4">
                  <div className="text-muted extra-small fw-semibold text-uppercase mb-1.5">
                    Missing Skills:
                  </div>
                  {missingSkillsList.length > 0 ? (
                    <div className="d-flex flex-wrap gap-1.5">
                      {missingSkillsList.map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          className="badge bg-light text-secondary border px-2.5 py-1.5 rounded-3 extra-small fw-normal"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted extra-small">None</span>
                  )}
                </div>

                {/* Connect Action Footer */}
                <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-end">
                  {requestStatus === 'pending' ? (
                    <button
                      type="button"
                      disabled
                      className="btn btn-warning btn-sm disabled fw-semibold rounded-3 px-3 py-1.5 d-flex align-items-center gap-1.5 extra-small"
                    >
                      <FaClock /> Request Sent
                    </button>
                  ) : requestStatus === 'accepted' ? (
                    <button
                      type="button"
                      disabled
                      className="btn btn-success btn-sm disabled fw-semibold rounded-3 px-3 py-1.5 d-flex align-items-center gap-1.5 extra-small"
                    >
                      <FaCheck /> Connected
                    </button>
                  ) : requestStatus === 'rejected' ? (
                    <button
                      type="button"
                      disabled
                      className="btn btn-secondary btn-sm disabled fw-semibold rounded-3 px-3 py-1.5 extra-small"
                    >
                      Request Declined
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSendRequest(alumniId)}
                      disabled={isSending}
                      className="btn btn-primary btn-sm fw-semibold rounded-3 px-3.5 py-1.5 d-flex align-items-center gap-1.5 extra-small shadow-sm"
                    >
                      {isSending ? (
                        <span className="spinner-border spinner-border-sm" role="status"></span>
                      ) : (
                        <FaUserPlus />
                      )}
                      Request Connection
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


function ConnectionsTab({ setActiveTab }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSent = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getSentRequests();
      setRequests(res.data?.requests || []);
    } catch (err) {
      console.warn('Error loading sent connection requests:', err.message);
      setError(err.message || 'Failed to fetch connection requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSent();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="badge bg-warning text-dark px-3 py-1.5 rounded-pill"><FaClock className="me-1" /> Pending</span>;
      case 'accepted':
        return <span className="badge bg-success px-3 py-1.5 rounded-pill"><FaCheck className="me-1" /> Accepted</span>;
      case 'rejected':
        return <span className="badge bg-danger px-3 py-1.5 rounded-pill"><FaTimesCircle className="me-1" /> Rejected</span>;
      default:
        return <span className="badge bg-secondary px-3 py-1.5 rounded-pill">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
        <div className="spinner-border text-primary mx-auto mb-3" style={{ width: '3rem', height: '3rem' }} role="status"></div>
        <h5 className="fw-bold text-dark mb-1">Loading Connection Requests...</h5>
        <p className="text-muted small m-0">Retrieving sent connection status</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
        <div className="alert alert-danger d-flex align-items-center justify-content-between gap-3 p-3.5 rounded-4 m-0">
          <div className="d-flex align-items-center gap-3">
            <FaExclamationCircle className="fs-4 flex-shrink-0" />
            <div>
              <div className="fw-bold">Unable to Load Connection Requests</div>
              <div className="small">{error}</div>
            </div>
          </div>
          <button onClick={fetchSent} className="btn btn-outline-danger btn-sm fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-1.5">
            <FaRedo /> Retry
          </button>
        </div>
      </div>
    );
  }

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const acceptedCount = requests.filter((r) => r.status === 'accepted').length;

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4 pb-3 border-bottom">
        <div className="d-flex align-items-center gap-3">
          <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
            <FaUserFriends className="fs-3" />
          </div>
          <div>
            <h3 className="fw-bold text-dark m-0">My Sent Connection Requests</h3>
            <p className="text-muted small m-0">
              Track status of requests sent to alumni mentors
            </p>
          </div>
        </div>

        <button
          onClick={fetchSent}
          className="btn btn-outline-secondary btn-sm fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
        >
          <FaRedo /> Refresh Status
        </button>
      </div>

      {/* Summary Stat Pill Header */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="p-3 bg-light rounded-4 border d-flex align-items-center justify-content-between">
            <span className="text-muted small fw-semibold">Total Requests Sent</span>
            <span className="fw-bold fs-5 text-dark">{requests.length}</span>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="p-3 bg-warning bg-opacity-10 rounded-4 border border-warning border-opacity-25 d-flex align-items-center justify-content-between">
            <span className="text-dark small fw-semibold">Pending Approval</span>
            <span className="fw-bold fs-5 text-warning">{pendingCount}</span>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="p-3 bg-success bg-opacity-10 rounded-4 border border-success border-opacity-25 d-flex align-items-center justify-content-between">
            <span className="text-success small fw-semibold">Connected Alumni</span>
            <span className="fw-bold fs-5 text-success">{acceptedCount}</span>
          </div>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="p-5 bg-light rounded-4 text-center border border-dashed">
          <FaPaperPlane className="display-4 text-muted mb-3" />
          <h4 className="fw-bold text-dark mb-2">No Connection Requests Sent Yet</h4>
          <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: '480px' }}>
            Discover alumni aligned with your skill profile in Recommendations and send your first mentorship connection request.
          </p>
          <button
            onClick={() => setActiveTab && setActiveTab('recommendations')}
            className="btn btn-primary fw-bold px-4 py-2.5 rounded-3 d-inline-flex align-items-center gap-2 shadow-sm"
          >
            <FaUserGraduate /> Find Alumni to Connect
          </button>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {requests.map((req) => (
            <motion.div
              key={req.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-light rounded-4 border d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3"
            >
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle bg-primary text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                  style={{ width: '46px', height: '46px', fontSize: '1.1rem' }}
                >
                  {req.alumni_name ? req.alumni_name[0].toUpperCase() : 'A'}
                </div>
                <div>
                  <h5 className="fw-bold text-dark mb-1">{req.alumni_name}</h5>
                  <div className="d-flex flex-wrap gap-2 text-muted extra-small">
                    <span><FaBuilding className="me-1" /> {req.alumni_company || 'Not Specified'}</span>
                    <span>•</span>
                    <span><FaGraduationCap className="me-1" /> {req.alumni_department || 'General'} ({req.alumni_graduation_year || 'Alumni'})</span>
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3 ms-auto ms-md-0">
                <div className="text-muted extra-small text-end d-none d-sm-block">
                  <div>Sent on</div>
                  <div className="fw-semibold text-dark">
                    {new Date(req.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
                {getStatusBadge(req.status)}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function OpportunitiesTab() {
  return <OpportunitiesContent embed={true} />;
}

function NotificationsTab() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getNotifications();
      if (res && res.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unread_count || 0);
      }
    } catch (err) {
      setError(err.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.warn('Failed to mark notification as read:', err.message);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {
      console.warn('Failed to mark all notifications as read:', err.message);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
      <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 mb-4 pb-3 border-bottom">
        <div className="d-flex align-items-center gap-3">
          <div className="p-3 rounded-circle bg-danger bg-opacity-10 text-danger">
            <FaBell className="fs-3" />
          </div>
          <div>
            <h3 className="fw-bold text-dark m-0">System Notifications</h3>
            <p className="text-muted small m-0">Real system alerts, connection activity & resume analysis status</p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="btn btn-outline-primary btn-sm fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-1.5"
          >
            <FaCheck /> Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary mb-3" style={{ width: '2.5rem', height: '2.5rem' }} role="status"></div>
          <p className="text-muted small fw-semibold">Loading real notifications...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger d-flex align-items-center justify-content-between p-3.5 rounded-3">
          <div className="d-flex align-items-center gap-2">
            <FaExclamationCircle className="fs-5" />
            <span className="small">{error}</span>
          </div>
          <button onClick={fetchData} className="btn btn-outline-danger btn-sm fw-bold">
            <FaRedo /> Retry
          </button>
        </div>
      ) : notifications.length === 0 ? (
        <div className="p-5 bg-light rounded-4 text-center border border-dashed my-2">
          <FaBell className="display-4 text-muted mb-3 mx-auto" />
          <h5 className="fw-bold text-dark mb-1">No New Notifications</h5>
          <p className="text-muted small m-0">System events, connection updates, and analysis alerts will appear here in real-time.</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {notifications.map((item) => {
            const isRead = item.is_read === 1 || item.is_read === true;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-3.5 rounded-4 border d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 ${
                  isRead ? 'bg-light border-light' : 'bg-white border-primary border-opacity-30 shadow-sm'
                }`}
              >
                <div className="d-flex align-items-start gap-3">
                  <div
                    className={`p-2.5 rounded-circle flex-shrink-0 mt-0.5 ${
                      item.type === 'resume'
                        ? 'bg-success bg-opacity-10 text-success'
                        : item.type === 'connection'
                        ? 'bg-primary bg-opacity-10 text-primary'
                        : 'bg-warning bg-opacity-15 text-dark'
                    }`}
                  >
                    {item.type === 'resume' ? <FaCheckCircle /> : item.type === 'connection' ? <FaUserFriends /> : <FaBell />}
                  </div>
                  <div>
                    <div className={`small mb-1 ${isRead ? 'text-dark' : 'fw-bold text-dark'}`}>{item.message}</div>
                    <div className="text-muted extra-small d-flex align-items-center gap-2">
                      <FaClock /> {item.created_at ? new Date(item.created_at).toLocaleString() : 'Just now'}
                    </div>
                  </div>
                </div>

                {!isRead && (
                  <button
                    onClick={() => handleMarkAsRead(item.id)}
                    className="btn btn-sm btn-light border text-primary fw-bold px-3 py-1.5 rounded-3 flex-shrink-0"
                  >
                    Mark as Read
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ==========================================
 * 8. SKILL ASSESSMENT TAB COMPONENT
 * ========================================== */
function SkillAssessmentTab({ setActiveTab }) {
  const [assessmentData, setAssessmentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active Assessment State
  const [testStarted, setTestStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [validationWarning, setValidationWarning] = useState(null);

  useEffect(() => {
    fetchAssessmentInfo();
  }, []);

  const fetchAssessmentInfo = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAvailableAssessments();
      const data = res.data || null;
      setAssessmentData(data);

      const loadedQuestions = data?.questions || data?.assessment?.questions || [];
      if (loadedQuestions.length > 0) {
        setQuestions(loadedQuestions);
        // If student has not completed/attempted before, auto-start the 20-question test directly
        if (!data?.latest_assessment) {
          setTestStarted(true);
        }
      }
    } catch (err) {
      console.warn('Error loading assessment info:', err.message);
      setError(err.message || 'Failed to load skill assessment.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartAssessment = async () => {
    setError(null);
    setValidationWarning(null);
    setTestResult(null);
    setLoading(true);

    try {
      const res = await getResumeSkillsTest();
      const loadedQuestions = res.data?.questions || [];
      if (loadedQuestions.length === 0) {
        throw new Error('No assessment questions generated. Please ensure your resume is analyzed first.');
      }

      setQuestions(loadedQuestions);
      setCurrentIdx(0);
      setAnswers({});
      setTestStarted(true);
    } catch (err) {
      setError(err.message || 'Failed to start assessment.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId, optionIdx) => {
    setValidationWarning(null);
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx
    }));
  };

  const handleNext = () => {
    setValidationWarning(null);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    setValidationWarning(null);
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    // Check if student has answered all questions
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < questions.length) {
      setValidationWarning(`Please answer all ${questions.length} questions before submitting. (${answeredCount}/${questions.length} answered)`);
      return;
    }

    setSubmitting(true);
    setError(null);
    setValidationWarning(null);

    try {
      const question_ids = questions.map((q) => q.id);
      const res = await submitAssessment('Resume Skills Assessment', answers, question_ids);
      setTestResult(res.data || null);
      setTestStarted(false);
      // Refresh background assessment state
      fetchAssessmentInfo();
    } catch (err) {
      setError(err.message || 'Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setTestResult(null);
    setAnswers({});
    setCurrentIdx(0);
    handleStartAssessment();
  };

  // --- VIEW 1: ACTIVE 20-QUESTION ASSESSMENT PLAYER ---
  if (testStarted && questions.length > 0) {
    const currentQ = questions[currentIdx];
    const totalQ = questions.length;
    const answeredCount = Object.keys(answers).length;
    const selectedAnswer = answers[currentQ.id];
    const progressPercent = Math.round(((currentIdx + 1) / totalQ) * 100);

    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white" style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div className="mb-4 pb-3 border-bottom">
          <div className="d-flex align-items-center justify-content-between mb-1">
            <h4 className="fw-bold text-dark m-0">Skill Assessment</h4>
            <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-1.5 rounded-pill small fw-bold">
              Question {currentIdx + 1} of {totalQ}
            </span>
          </div>
          <p className="text-muted small m-0">
            Your assessment is based on the skills identified from your uploaded resume.
          </p>
        </div>

        {/* Progress Indicator Bar */}
        <div className="mb-4">
          <div className="progress" style={{ height: '6px' }}>
            <div
              className="progress-bar bg-primary"
              role="progressbar"
              style={{ width: `${progressPercent}%` }}
              aria-valuenow={progressPercent}
              aria-valuemin="0"
              aria-valuemax="100"
            ></div>
          </div>
        </div>

        {validationWarning && (
          <div className="alert alert-warning small rounded-3 mb-4 d-flex align-items-center gap-2">
            <FaExclamationCircle className="flex-shrink-0" />
            <div>{validationWarning}</div>
          </div>
        )}

        {/* Question Content Card */}
        <div className="p-4 bg-light rounded-4 border mb-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-2.5 py-1 rounded-pill extra-small fw-bold">
              {currentQ.skill || 'Technical Skill'}
            </span>
            <span className="text-muted extra-small">
              {selectedAnswer !== undefined ? '✓ Selected' : 'Not answered'}
            </span>
          </div>

          <h5 className="fw-bold text-dark mb-4 lh-base">
            {currentQ.question}
          </h5>

          {/* 4 Multiple Choice Options (A, B, C, D) with Radio Selection */}
          <div className="d-flex flex-column gap-2.5">
            {currentQ.options.map((optionText, optIdx) => {
              const isSelected = selectedAnswer === optIdx;
              return (
                <div
                  key={optIdx}
                  onClick={() => handleSelectOption(currentQ.id, optIdx)}
                  className={`p-3 rounded-3 border d-flex align-items-center gap-3 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-primary bg-opacity-10 border-primary text-primary-emphasis fw-semibold shadow-sm'
                      : 'bg-white border-light-subtle text-dark hover-shadow'
                  }`}
                  style={{ cursor: 'pointer' }}
                >
                  <div
                    className={`rounded-circle border d-flex align-items-center justify-content-center flex-shrink-0 ${
                      isSelected
                        ? 'bg-primary text-white border-primary fw-bold'
                        : 'bg-light text-muted border-secondary-subtle'
                    }`}
                    style={{ width: '28px', height: '28px', fontSize: '0.85rem' }}
                  >
                    {isSelected ? '●' : '○'}
                  </div>
                  <div className="flex-grow-1 small">
                    <strong className="me-1.5">{String.fromCharCode(65 + optIdx)}.</strong> {optionText}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation Footer: [ Previous ] [ Next ] / [ Submit Assessment ] */}
        <div className="d-flex align-items-center justify-content-between gap-3 pt-3 border-top">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentIdx === 0}
            className="btn btn-outline-secondary btn-sm fw-semibold px-4 py-2 rounded-3"
          >
            Previous
          </button>

          {currentIdx < totalQ - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn btn-primary btn-sm fw-semibold px-4 py-2 rounded-3"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="btn btn-primary btn-sm fw-bold px-4 py-2 rounded-3 shadow-sm"
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1.5" role="status"></span>
                  Submitting...
                </>
              ) : (
                'Submit Assessment'
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  // --- VIEW 2: ASSESSMENT RESULT SCREEN ---
  if (testResult || (assessmentData?.latest_assessment && !testStarted)) {
    const activeResult = testResult || assessmentData.latest_assessment;
    const isPassed = Boolean(activeResult.passed);
    const score = activeResult.score ?? 0;
    const totalQ = activeResult.total_questions || 20;
    const percentage = activeResult.percentage ?? Math.round((score / totalQ) * 100);

    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="text-center pb-4 mb-4 border-bottom">
          <div className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-1 rounded-pill small fw-bold mb-3">
            SKILL ASSESSMENT RESULT
          </div>
          <h3 className="fw-bold text-dark mb-1">Skill Assessment Result</h3>
          <p className="text-muted small mb-3">
            Your assessment is based on the skills identified from your uploaded resume.
          </p>
          
          <div className="p-4 bg-light rounded-4 border my-4">
            <div className="row g-3 align-items-center">
              <div className="col-4 border-end">
                <div className="text-muted extra-small text-uppercase fw-semibold">Score</div>
                <div className="fs-3 fw-bold text-dark mt-1">{score} / {totalQ}</div>
              </div>
              <div className="col-4 border-end">
                <div className="text-muted extra-small text-uppercase fw-semibold">Percentage</div>
                <div className={`fs-3 fw-bold mt-1 ${isPassed ? 'text-primary' : 'text-danger'}`}>
                  {percentage}%
                </div>
              </div>
              <div className="col-4">
                <div className="text-muted extra-small text-uppercase fw-semibold">Status</div>
                <div className="mt-1">
                  <span className={`badge px-3 py-1.5 rounded-pill small fw-bold ${
                    isPassed
                      ? 'bg-success bg-opacity-15 text-success border border-success border-opacity-25'
                      : 'bg-danger bg-opacity-15 text-danger border border-danger border-opacity-25'
                  }`}>
                    {isPassed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {isPassed ? (
            <div className="mb-4">
              <h5 className="fw-bold text-success mb-1">Congratulations! You passed the skill assessment.</h5>
              <p className="text-muted small m-0">
                You scored {score}/{totalQ} ({percentage}%). You can now view and request a connection with matched alumni.
              </p>
            </div>
          ) : (
            <div className="mb-4">
              <h5 className="fw-bold text-danger mb-1">Assessment Not Passed ({score}/{totalQ})</h5>
              <p className="text-muted small m-0">
                You need at least 70% to request a connection with matched alumni.
              </p>
            </div>
          )}

          <div className="d-flex justify-content-center gap-3">
            {isPassed ? (
              <button
                type="button"
                onClick={() => {
                  setTestResult(null);
                  if (setActiveTab) setActiveTab('recommendations');
                }}
                className="btn btn-primary fw-semibold px-4 py-2 rounded-3 shadow-sm"
              >
                View Alumni Recommendations
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRetake}
                className="btn btn-primary fw-semibold px-4 py-2 rounded-3 shadow-sm"
              >
                Retake Assessment
              </button>
            )}
            {isPassed && (
              <button
                type="button"
                onClick={handleRetake}
                className="btn btn-outline-secondary fw-semibold px-4 py-2 rounded-3"
              >
                Retake Assessment
              </button>
            )}
          </div>
        </div>

        {/* Detailed Question Review (if available from fresh submission) */}
        {testResult && Array.isArray(testResult.review) && testResult.review.length > 0 && (
          <div>
            <h5 className="fw-bold text-dark mb-3">Question Review</h5>
            <div className="d-flex flex-column gap-3">
              {testResult.review.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-3 border ${
                    item.isCorrect ? 'bg-light border-light-subtle' : 'bg-light border-danger-subtle'
                  }`}
                >
                  <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                    <div className="small fw-bold text-dark">
                      <span className="badge bg-secondary me-2">{idx + 1}</span>
                      {item.question}
                    </div>
                    <span className={`badge px-2 py-1 rounded-pill extra-small fw-bold flex-shrink-0 ${
                      item.isCorrect ? 'bg-success text-white' : 'bg-danger text-white'
                    }`}>
                      {item.isCorrect ? '✓ Correct' : '✕ Incorrect'}
                    </span>
                  </div>

                  <div className="d-flex flex-column gap-1 ms-2 my-2">
                    {item.options.map((opt, oIdx) => {
                      const isChosen = item.selectedAnswer === oIdx;
                      const isCorrectOpt = item.correctAnswer === oIdx;

                      return (
                        <div
                          key={oIdx}
                          className={`p-1.5 px-2 rounded-2 extra-small d-flex align-items-center gap-2 ${
                            isCorrectOpt
                              ? 'bg-success bg-opacity-10 text-success fw-bold border border-success border-opacity-25'
                              : isChosen && !isCorrectOpt
                              ? 'bg-danger bg-opacity-10 text-danger fw-semibold border border-danger border-opacity-25'
                              : 'text-secondary'
                          }`}
                        >
                          <span>{String.fromCharCode(65 + oIdx)}.</span>
                          <span>{opt}</span>
                          {isCorrectOpt && <span className="ms-auto badge bg-success text-white">Correct Answer</span>}
                          {isChosen && !isCorrectOpt && <span className="ms-auto badge bg-danger text-white">Your Choice</span>}
                        </div>
                      );
                    })}
                  </div>

                  {item.explanation && (
                    <div className="p-2.5 bg-white rounded-2 border extra-small text-muted mt-2">
                      <strong className="text-dark">Explanation: </strong>
                      {item.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- VIEW 3: INITIAL LANDING / RESUME STATE ---
  const hasResumeAnalysis = assessmentData?.has_analysis ?? assessmentData?.has_resume_analysis;
  const detectedSkills = assessmentData?.student_skills || assessmentData?.detected_skills || [];

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white" style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold text-dark m-0">Skill Assessment</h3>
          <p className="text-muted small m-0">
            Your assessment is based on the skills identified from your uploaded resume.
          </p>
        </div>
        <button
          onClick={fetchAssessmentInfo}
          className="btn btn-outline-secondary btn-sm fw-semibold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
        >
          <FaRedo /> Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger small rounded-3 mb-4 d-flex align-items-center gap-2">
          <FaExclamationCircle className="flex-shrink-0" />
          <div>{error}</div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <div className="mt-2 text-muted small">Loading assessment details...</div>
        </div>
      ) : !hasResumeAnalysis || detectedSkills.length === 0 ? (
        /* State: No Resume Uploaded / Analyzed in Resume Module */
        <div className="p-5 bg-light rounded-4 text-center border">
          <FaFileAlt className="display-4 text-secondary opacity-50 mb-3" />
          <h5 className="fw-bold text-dark mb-2">Please upload and analyze your resume first to take the skill assessment.</h5>
          <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: '480px' }}>
            Your 20-question skill assessment is generated automatically from the skills extracted from your uploaded resume.
          </p>
          <button
            onClick={() => setActiveTab && setActiveTab('resume')}
            className="btn btn-primary fw-semibold px-4 py-2 rounded-3 shadow-sm d-inline-flex align-items-center gap-2"
          >
            Go to Resume
          </button>
        </div>
      ) : (
        /* State: Resume Skills Present - Start assessment */
        <div className="p-4 p-md-5 rounded-4 border bg-white shadow-sm mb-4">
          <div className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-2.5 py-1 rounded-pill extra-small fw-bold mb-3">
            20-QUESTION ASSESSMENT
          </div>
          <h4 className="fw-bold text-dark mb-2">Skill Assessment</h4>
          <p className="text-muted small mb-4">
            Your assessment is based on the skills identified from your uploaded resume:
          </p>

          <div className="d-flex flex-wrap gap-2 mb-4">
            {detectedSkills.map((skill, idx) => (
              <span
                key={idx}
                className="badge bg-light text-dark border px-3 py-2 rounded-pill small fw-medium"
              >
                ✓ {skill}
              </span>
            ))}
          </div>

          <div className="p-3 bg-light rounded-3 small text-secondary mb-4 border">
            <div className="fw-semibold text-dark mb-1">Assessment Rules:</div>
            <ul className="m-0 ps-3">
              <li>Total Questions: <strong>20 Questions</strong></li>
              <li>Passing Score: <strong>70% (14/20 or higher)</strong></li>
              <li>Passing unlocks matched alumni connection requests</li>
            </ul>
          </div>

          <div className="d-flex gap-3">
            <button
              type="button"
              onClick={handleStartAssessment}
              className="btn btn-primary fw-bold px-4 py-2.5 rounded-3 shadow-sm d-flex align-items-center gap-2"
            >
              <FaPlay style={{ fontSize: '0.8rem' }} />
              Start Skill Assessment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
