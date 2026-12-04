import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getOpportunities } from '../services/opportunityService';
import { getMe, removeToken } from '../services/authService';
import { useNavigate, Link } from 'react-router-dom';
import {
  FaBriefcase,
  FaBuilding,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaSearch,
  FaFilter,
  FaCheckCircle,
  FaStar,
  FaBrain,
  FaInfoCircle,
  FaRedo,
  FaExclamationCircle,
  FaTimes,
  FaGraduationCap,
  FaTachometerAlt,
  FaUser,
  FaFileAlt,
  FaUserGraduate,
  FaUserFriends,
  FaBell,
  FaSignOutAlt,
  FaBars,
  FaChevronRight,
  FaLightbulb
} from 'react-icons/fa';

export function OpportunitiesContent({ embed = false }) {
  const [opportunities, setOpportunities] = useState([]);
  const [studentSkills, setStudentSkills] = useState([]);
  const [hasAnalysis, setHasAnalysis] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [minMatchFilter, setMinMatchFilter] = useState(0);

  // Selected Opportunity for Details Modal
  const [selectedOpp, setSelectedOpp] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getOpportunities();
      if (res && res.data) {
        setOpportunities(res.data.opportunities || []);
        setStudentSkills(res.data.student_skills || []);
        setHasAnalysis(res.data.has_analysis || false);
      }
    } catch (err) {
      setError(err.message || 'Failed to load opportunities.');
    } finally {
      setLoading(false);
    }
  };

  // Filter logic
  const filteredOpportunities = opportunities.filter((opp) => {
    // 1. Keyword search (title, company, description, or required skills)
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      opp.title.toLowerCase().includes(query) ||
      opp.company.toLowerCase().includes(query) ||
      opp.description.toLowerCase().includes(query) ||
      opp.location.toLowerCase().includes(query) ||
      opp.required_skills.some((s) => s.toLowerCase().includes(query));

    // 2. Opportunity Type filter
    const matchesType = typeFilter === 'ALL' || opp.opportunity_type === typeFilter;

    // 3. Min Skill Match filter
    const matchesScore = (opp.match_percentage || 0) >= minMatchFilter;

    return matchesQuery && matchesType && matchesScore;
  });

  const topMatchCount = opportunities.filter((o) => (o.match_percentage || 0) >= 50).length;
  const internshipCount = opportunities.filter((o) => o.opportunity_type === 'Internship').length;
  const fullTimeCount = opportunities.filter((o) => o.opportunity_type === 'Full-time').length;

  const getTypeBadgeClass = (type) => {
    switch (type) {
      case 'Full-time':
        return 'bg-primary bg-opacity-10 text-primary border-primary border-opacity-25';
      case 'Internship':
        return 'bg-light text-dark border-secondary border-opacity-25';
      case 'Referral':
        return 'bg-primary bg-opacity-10 text-primary border-primary border-opacity-25';
      case 'Contract':
        return 'bg-light text-secondary border-secondary border-opacity-25';
      default:
        return 'bg-light text-secondary border-secondary border-opacity-25';
    }
  };

  if (loading) {
    return (
      <div className="card border border-light-subtle shadow-sm rounded-3 p-5 text-center bg-white">
        <div className="spinner-border text-primary mx-auto mb-3" style={{ width: '2.5rem', height: '2.5rem' }} role="status"></div>
        <p className="text-muted small fw-semibold m-0">Loading dynamic opportunities & matching skills...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card border border-light-subtle shadow-sm rounded-3 p-4 p-md-5 bg-white">
        <div className="alert alert-danger d-flex align-items-center justify-content-between p-4 rounded-3 m-0">
          <div className="d-flex align-items-center gap-3">
            <FaExclamationCircle className="fs-2 text-danger flex-shrink-0" />
            <div>
              <h5 className="fw-bold text-dark mb-1">Unable to Load Opportunities</h5>
              <div className="small text-muted">{error}</div>
            </div>
          </div>
          <button onClick={fetchData} className="btn btn-outline-danger btn-sm fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-1.5">
            <FaRedo /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header Banner */}
      <div className="card border border-light-subtle shadow-sm rounded-3 p-4 p-md-5 bg-white">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4 pb-3 border-bottom border-light-subtle">
          <div className="d-flex align-items-center gap-3">
            <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
              <FaBriefcase className="fs-3" />
            </div>
            <div>
              <h3 className="fw-bold text-dark m-0">Alumni Opportunities & Job Portal</h3>
              <p className="text-muted small m-0">
                Discover job postings, internships, and referral opportunities prioritized by your skill profile
              </p>
            </div>
          </div>

          <button
            onClick={fetchData}
            className="btn btn-outline-secondary btn-sm fw-semibold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
          >
            <FaRedo /> Refresh List
          </button>
        </div>

        {/* Skill Relevance Context Banner */}
        <div className="p-3.5 bg-primary bg-opacity-10 rounded-3 border border-primary border-opacity-20 d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
          <div className="d-flex align-items-start gap-3">
            <div className="p-2 bg-primary text-white rounded-3 mt-0.5">
              <FaBrain className="fs-5" />
            </div>
            <div>
              <div className="fw-bold text-dark small mb-1">
                {hasAnalysis ? '⚡ AI Skill-Matched Relevance Active' : 'ℹ️ Default Skill Matching Active'}
              </div>
              <p className="text-muted extra-small m-0" style={{ maxWidth: '650px' }}>
                Opportunities are dynamically ranked based on match count with your extracted skills:{' '}
                <strong className="text-dark">
                  {studentSkills.length > 0 ? studentSkills.join(', ') : 'No skills recorded'}
                </strong>
                .
              </p>
            </div>
          </div>
          <span className="badge bg-primary text-white px-3 py-2 rounded-pill small fw-bold">
            {opportunities.length} Total Positions
          </span>
        </div>

        {/* Stat Summary Cards */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="p-3 bg-light rounded-3 border border-light-subtle">
              <span className="text-muted extra-small fw-bold text-uppercase d-block mb-1">Available Jobs</span>
              <h4 className="fw-bold text-dark m-0">{opportunities.length}</h4>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 bg-primary bg-opacity-10 rounded-3 border border-primary border-opacity-20">
              <span className="text-primary extra-small fw-bold text-uppercase d-block mb-1">Top Skill Matches</span>
              <h4 className="fw-bold text-primary m-0">{topMatchCount}</h4>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 bg-light rounded-3 border border-light-subtle">
              <span className="text-muted extra-small fw-bold text-uppercase d-block mb-1">Internships</span>
              <h4 className="fw-bold text-dark m-0">{internshipCount}</h4>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 bg-light rounded-3 border border-light-subtle">
              <span className="text-muted extra-small fw-bold text-uppercase d-block mb-1">Full-Time Roles</span>
              <h4 className="fw-bold text-dark m-0">{fullTimeCount}</h4>
            </div>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <FaSearch />
              </span>
              <input
                type="text"
                className="form-control bg-light border-start-0 ps-0 text-dark focus-ring-none"
                placeholder="Search by job title, company, skill, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="btn btn-light border" onClick={() => setSearchQuery('')}>
                  <FaTimes className="text-muted" />
                </button>
              )}
            </div>
          </div>

          <div className="col-6 col-md-3">
            <select
              className="form-select bg-light text-dark fw-semibold"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All Opportunity Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
              <option value="Referral">Alumni Referral</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <div className="col-6 col-md-3">
            <select
              className="form-select bg-light text-dark fw-semibold"
              value={minMatchFilter}
              onChange={(e) => setMinMatchFilter(Number(e.target.value))}
            >
              <option value={0}>All Relevance Levels</option>
              <option value={50}>⚡ 50%+ Skill Match</option>
              <option value={75}>🔥 75%+ Skill Match</option>
            </select>
          </div>
        </div>
      </div>

      {/* Opportunity Cards Grid */}
      {filteredOpportunities.length === 0 ? (
        <div className="card border border-light-subtle shadow-sm rounded-3 p-5 text-center bg-white">
          <FaBriefcase className="display-4 text-muted mb-3 mx-auto" />
          <h4 className="fw-bold text-dark mb-2">No Matching Opportunities Found</h4>
          <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: '450px' }}>
            Try resetting your search query or filter settings to view all available listings.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('ALL');
              setMinMatchFilter(0);
            }}
            className="btn btn-primary fw-bold px-4 py-2.5 rounded-3 d-inline-flex align-items-center gap-2 mx-auto"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {filteredOpportunities.map((opp) => {
            const matchScore = opp.match_percentage || 0;

            return (
              <div key={opp.id} className="col-12 col-lg-6">
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="card border border-light-subtle shadow-sm rounded-3 bg-white h-100 p-4 d-flex flex-column justify-content-between position-relative overflow-hidden"
                >
                  <div>
                    {/* Card Top Row: Type & Match Badge */}
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                      <span className={`badge rounded-pill border px-3 py-1.5 extra-small fw-semibold ${getTypeBadgeClass(opp.opportunity_type)}`}>
                        {opp.opportunity_type}
                      </span>

                      <span className="badge rounded-pill px-3 py-1.5 extra-small fw-semibold border border-primary border-opacity-30 text-primary bg-primary bg-opacity-10 d-inline-flex align-items-center gap-1">
                        <FaStar className="small text-primary" /> {matchScore}% Match
                      </span>
                    </div>

                    {/* Job Title & Company */}
                    <h5 className="fw-bold text-dark mb-1">{opp.title}</h5>
                    <div className="d-flex align-items-center gap-2 text-primary fw-semibold small mb-3">
                      <FaBuilding /> {opp.company}
                    </div>

                    {/* Location & Application Deadline */}
                    <div className="d-flex flex-wrap align-items-center gap-3 text-muted extra-small mb-3 pb-3 border-bottom border-light-subtle">
                      <span className="d-flex align-items-center gap-1">
                        <FaMapMarkerAlt className="text-secondary" /> {opp.location}
                      </span>
                      <span>•</span>
                      <span className="d-flex align-items-center gap-1">
                        <FaCalendarAlt className="text-secondary" /> Deadline: {opp.deadline_date || 'Open'}
                      </span>
                    </div>

                    {/* Description Snippet */}
                    <p className="text-muted small mb-3 line-clamp-2" style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>
                      {opp.description}
                    </p>

                    {/* Required Skills Badges */}
                    <div className="mb-3">
                      <div className="text-uppercase extra-small text-muted fw-semibold mb-2">Required Skills:</div>
                      <div className="d-flex flex-wrap gap-1.5">
                        {opp.required_skills.map((skill, i) => {
                          const isMatched = (opp.matched_skills || []).some(
                            (ms) => ms.toLowerCase() === skill.toLowerCase()
                          );
                          return (
                            <span
                              key={i}
                              className={`badge rounded-2 px-2.5 py-1 extra-small border ${
                                isMatched
                                  ? 'bg-primary bg-opacity-10 text-primary border-primary border-opacity-25 fw-semibold'
                                  : 'bg-light text-secondary border-secondary border-opacity-20'
                              }`}
                            >
                              {isMatched && <FaCheckCircle className="me-1 text-primary extra-small" />}
                              {skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="pt-3 border-top border-light-subtle d-flex align-items-center justify-content-between mt-2">
                    <span className="text-muted extra-small">
                      Matched {opp.match_count || 0} of {opp.required_skills.length} skills
                    </span>
                    <button
                      onClick={() => setSelectedOpp(opp)}
                      className="btn btn-outline-primary btn-sm fw-semibold px-3 py-1.5 rounded-3 d-inline-flex align-items-center gap-1.5"
                    >
                      <FaInfoCircle /> View Details
                    </button>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      )}

      {/* Opportunity Details Modal */}
      <AnimatePresence>
        {selectedOpp && (
          <div
            className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-60 z-5 d-flex align-items-center justify-content-center p-3"
            style={{ backdropFilter: 'blur(4px)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="card border-0 shadow-lg rounded-3 bg-white overflow-hidden w-100"
              style={{ maxWidth: '650px', maxHeight: '90vh' }}
            >
              {/* Modal Header */}
              <div className="p-4 bg-primary text-white d-flex align-items-start justify-content-between">
                <div>
                  <span className="badge rounded-pill bg-white text-primary px-3 py-1 extra-small fw-bold mb-2">
                    {selectedOpp.opportunity_type}
                  </span>
                  <h4 className="fw-bold text-white mb-1">{selectedOpp.title}</h4>
                  <div className="d-flex align-items-center gap-2 text-white-75 small fw-semibold">
                    <FaBuilding /> {selectedOpp.company}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedOpp(null)}
                  className="btn btn-link text-white-50 p-0 fs-5 text-decoration-none"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 160px)' }}>
                {/* Meta details bar */}
                <div className="row g-3 p-3 bg-light rounded-3 border border-light-subtle mb-4 text-dark small">
                  <div className="col-6">
                    <div className="text-muted extra-small">Location</div>
                    <div className="fw-bold d-flex align-items-center gap-1.5 mt-0.5">
                      <FaMapMarkerAlt className="text-primary" /> {selectedOpp.location}
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="text-muted extra-small">Application Deadline</div>
                    <div className="fw-bold d-flex align-items-center gap-1.5 mt-0.5">
                      <FaCalendarAlt className="text-primary" /> {selectedOpp.deadline_date || 'Open until filled'}
                    </div>
                  </div>
                </div>

                {/* Skill Match Breakdown Box */}
                <div className="p-3 bg-primary bg-opacity-10 border border-primary border-opacity-20 rounded-3 mb-4">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="fw-semibold text-primary small d-flex align-items-center gap-1.5">
                      <FaStar /> Skill Match Analysis
                    </span>
                    <span className="badge bg-primary text-white px-2.5 py-1 rounded-pill small fw-bold">
                      {selectedOpp.match_percentage}% Match Score
                    </span>
                  </div>

                  <div className="mb-2">
                    <span className="text-dark extra-small fw-bold d-block mb-1">
                      Matched Skills ({selectedOpp.matched_skills ? selectedOpp.matched_skills.length : 0}):
                    </span>
                    <div className="d-flex flex-wrap gap-1.5">
                      {selectedOpp.matched_skills && selectedOpp.matched_skills.length > 0 ? (
                        selectedOpp.matched_skills.map((s, i) => (
                          <span key={i} className="badge bg-primary text-white px-2 py-1 extra-small">
                            <FaCheckCircle className="me-1" /> {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted extra-small italic">No direct skill match detected</span>
                      )}
                    </div>
                  </div>

                  {selectedOpp.missing_skills && selectedOpp.missing_skills.length > 0 && (
                    <div>
                      <span className="text-muted extra-small fw-bold d-block mb-1">
                        Recommended Additional Skills ({selectedOpp.missing_skills.length}):
                      </span>
                      <div className="d-flex flex-wrap gap-1.5">
                        {selectedOpp.missing_skills.map((s, i) => (
                          <span key={i} className="badge bg-white text-secondary border px-2 py-1 extra-small">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="mb-3">
                  <h6 className="fw-bold text-dark mb-2">Opportunity Overview</h6>
                  <p className="text-muted small leading-relaxed whitespace-pre-line" style={{ lineHeight: '1.6' }}>
                    {selectedOpp.description}
                  </p>
                </div>

                <div className="p-3 bg-light rounded-3 text-muted extra-small d-flex align-items-center gap-2">
                  <FaInfoCircle className="text-primary flex-shrink-0 fs-5" />
                  <div>
                    <strong>View Details Mode:</strong> Application submission and direct alumni referral requests will be activated in an upcoming platform release.
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-3 border-top bg-light d-flex align-items-center justify-content-end gap-2">
                <button
                  onClick={() => setSelectedOpp(null)}
                  className="btn btn-secondary fw-bold px-4 py-2 rounded-3"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function StudentOpportunitiesPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    getMe()
      .then((res) => {
        setUser(res.data.user);
        setLoading(false);
      })
      .catch(() => {
        setUser(null);
        setLoading(false);
      });
  }, []);

  const handleLogout = () => {
    removeToken();
    navigate('/');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaTachometerAlt />, path: '/student-dashboard' },
    { id: 'profile', label: 'My Profile', icon: <FaUser />, path: '/student-dashboard' },
    { id: 'resume', label: 'Resume', icon: <FaFileAlt />, path: '/student-dashboard' },
    { id: 'skills', label: 'Skill Analysis', icon: <FaBrain />, path: '/student-dashboard' },
    { id: 'recommendations', label: 'Alumni Recommendations', icon: <FaUserGraduate />, path: '/student-dashboard' },
    { id: 'connections', label: 'Connections', icon: <FaUserFriends />, path: '/student-dashboard' },
    { id: 'opportunities', label: 'Opportunities', icon: <FaBriefcase />, path: '/student-opportunities' },
    { id: 'notifications', label: 'Notifications', icon: <FaBell />, badge: 3, path: '/student-dashboard' }
  ];

  if (loading) {
    return (
      <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center bg-light">
        <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status"></div>
        <p className="mt-3 text-muted fw-semibold">Loading Student Portal...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center bg-light p-4">
        <div className="card shadow-sm border-0 p-4 p-md-5 text-center style-card" style={{ maxWidth: '500px' }}>
          <FaExclamationCircle className="display-3 text-danger mb-3 mx-auto" />
          <h4 className="fw-bold text-dark">Access Restricted</h4>
          <p className="text-muted small mb-4">Please log in with your student credentials to view opportunities.</p>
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
          <button className="btn btn-link text-white-50 d-lg-none p-0" onClick={() => setSidebarOpen(false)}>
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
              const isActive = item.id === 'opportunities';
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.path);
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

        {/* Sidebar Footer */}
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

      {/* Main Container */}
      <div className="flex-grow-1 d-flex flex-column min-w-0 student-dashboard-main">
        {/* Top Navbar Header */}
        <header className="bg-white border-bottom sticky-top py-2.5 px-3 px-lg-4 shadow-sm z-2">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <button className="btn btn-light d-lg-none border-0 p-2" onClick={() => setSidebarOpen(!sidebarOpen)}>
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

            <div className="d-flex align-items-center gap-3">
              <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold border border-primary border-opacity-25 d-none d-sm-inline-block">
                🎓 Student
              </span>

              <div className="d-flex align-items-center gap-2 p-1 pe-3 rounded-pill bg-light border cursor-pointer">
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

        {/* Content View */}
        <main className="p-3 p-md-4 p-lg-5 flex-grow-1">
          <OpportunitiesContent embed={false} />
        </main>
      </div>
    </div>
  );
}
