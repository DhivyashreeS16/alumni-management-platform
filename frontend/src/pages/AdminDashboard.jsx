import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getMe, removeToken } from '../services/authService';
import { getAdminUsers } from '../services/adminService';
import {
  FaUserShield,
  FaSignOutAlt,
  FaGraduationCap,
  FaEnvelope,
  FaUsers,
  FaUserGraduate,
  FaUserTie,
  FaSearch,
  FaTimes,
  FaRedo,
  FaExclamationCircle,
  FaBuilding,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';

// Soft pastel color palette for user initial avatars
const PASTEL_PALETTE = [
  { bg: '#EFF6FF', color: '#1D4ED8', border: '#DBEAFE' }, // Soft Blue
  { bg: '#F5F3FF', color: '#6D28D9', border: '#DDD6FE' }, // Soft Lavender/Purple
  { bg: '#F0FDF4', color: '#15803D', border: '#BBF7D0' }, // Soft Mint/Green
  { bg: '#FFF7ED', color: '#C2410C', border: '#FFEDD5' }, // Soft Peach/Orange
  { bg: '#FDF2F8', color: '#BE185D', border: '#FBCFE8' }, // Soft Pink/Rose
  { bg: '#ECFEFF', color: '#0E7490', border: '#CFFAFE' }, // Soft Cyan/Teal
  { bg: '#FEFCE8', color: '#A16207', border: '#FEF08A' }, // Soft Amber/Yellow
  { bg: '#EEF2FF', color: '#4338CA', border: '#C7D2FE' }  // Soft Indigo
];

const getAvatarStyle = (name, id) => {
  let hash = 0;
  const str = (name || '') + (id || '');
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PASTEL_PALETTE.length;
  return PASTEL_PALETTE[index];
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'assessments' | 'matches' | 'connections'
  
  // Data states
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({ total_users: 0, total_students: 0, total_alumni: 0, total_admins: 0 });
  const [assessmentsData, setAssessmentsData] = useState({ assessments: [], stats: {} });
  const [connectionsData, setConnectionsData] = useState({ connections: [], stats: {} });
  const [matchesData, setMatchesData] = useState({ match_overview: [], total_students_evaluated: 0, total_alumni_in_system: 0 });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const meRes = await getMe();
      setAdminUser(meRes.data.user);

      const [usersRes, assessRes, connRes, matchRes] = await Promise.all([
        getAdminUsers(),
        getAdminAssessments().catch(() => ({ data: { assessments: [], stats: {} } })),
        getAdminConnections().catch(() => ({ data: { connections: [], stats: {} } })),
        getAdminMatches().catch(() => ({ data: { match_overview: [], total_students_evaluated: 0, total_alumni_in_system: 0 } }))
      ]);

      if (usersRes && usersRes.data) {
        setUsers(usersRes.data.users || []);
        setCounts(usersRes.data.counts || { total_users: 0, total_students: 0, total_alumni: 0, total_admins: 0 });
      }
      if (assessRes && assessRes.data) {
        setAssessmentsData(assessRes.data);
      }
      if (connRes && connRes.data) {
        setConnectionsData(connRes.data);
      }
      if (matchRes && matchRes.data) {
        setMatchesData(matchRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load admin dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate('/');
  };

  // Filtered users list
  const filteredUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      (u.name && u.name.toLowerCase().includes(query)) ||
      (u.email && u.email.toLowerCase().includes(query));

    const matchesRole = roleFilter === 'ALL' || (u.role && u.role.toLowerCase() === roleFilter.toLowerCase());

    return matchesQuery && matchesRole;
  });

  // Pagination logic for users
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getRoleBadge = (role) => {
    switch ((role || '').toLowerCase()) {
      case 'admin':
        return (
          <span className="badge px-2.5 py-1 rounded-pill extra-small fw-semibold d-inline-flex align-items-center gap-1" style={{ backgroundColor: '#F5F3FF', color: '#6D28D9', border: '1px solid #DDD6FE' }}>
            <FaUserShield className="extra-small" /> Admin
          </span>
        );
      case 'alumni':
        return (
          <span className="badge px-2.5 py-1 rounded-pill extra-small fw-semibold d-inline-flex align-items-center gap-1" style={{ backgroundColor: '#F0FDF4', color: '#15803D', border: '1px solid #BBF7D0' }}>
            <FaGraduationCap className="extra-small" /> Alumni
          </span>
        );
      case 'student':
      default:
        return (
          <span className="badge px-2.5 py-1 rounded-pill extra-small fw-semibold d-inline-flex align-items-center gap-1" style={{ backgroundColor: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' }}>
            <FaGraduationCap className="extra-small" /> Student
          </span>
        );
    }
  };

  const allAssessments = assessmentsData.assessments || [];
  const allConnections = connectionsData.connections || [];
  const matchOverview = matchesData.match_overview || [];

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: '#F8FAFC', fontFamily: "'Inter', sans-serif" }}>
      {/* 1. Top Header Navbar */}
      <header className="bg-white border-bottom shadow-sm sticky-top py-3" style={{ borderColor: '#E2E8F0' }}>
        <div className="container d-flex align-items-center justify-content-between">
          <Link className="d-flex align-items-center gap-2.5 text-decoration-none" to="/">
            <div className="p-2 rounded-3 text-white d-flex align-items-center justify-content-center shadow-sm" style={{ backgroundColor: '#2563EB' }}>
              <FaGraduationCap className="fs-4" />
            </div>
            <div>
              <span className="fw-bold fs-5 text-dark">Alumni Nexus <span style={{ color: '#2563EB' }}>AI</span></span>
            </div>
          </Link>

          <div className="d-flex align-items-center gap-3">
            <span className="badge px-3 py-2 rounded-pill fw-semibold d-none d-sm-inline-block" style={{ backgroundColor: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' }}>
              🛡️ System Admin Portal
            </span>
            {adminUser && (
              <div className="d-flex align-items-center gap-2 text-dark small me-2">
                <div className="rounded-circle text-white fw-bold d-flex align-items-center justify-content-center shadow-sm" style={{ width: '36px', height: '36px', fontSize: '0.85rem', backgroundColor: '#2563EB' }}>
                  {adminUser.name ? adminUser.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <div>
                  <div className="fw-semibold lh-1" style={{ color: '#0F172A' }}>{adminUser.name}</div>
                  <div className="extra-small text-muted">Administrator</div>
                </div>
              </div>
            )}
            <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1.5 fw-semibold rounded-3 px-3 py-1.5" onClick={handleLogout} style={{ borderColor: '#CBD5E1', color: '#475569' }}>
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <main className="container py-4 flex-grow-1">
        {/* 2. Admin Dashboard Header Card */}
        <div className="card border shadow-sm rounded-3 p-4 bg-white mb-4" style={{ borderColor: '#E2E8F0' }}>
          <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="p-3 rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ backgroundColor: '#EFF6FF', color: '#2563EB', width: '52px', height: '52px' }}>
                <FaUserShield className="fs-4" />
              </div>
              <div>
                <h3 className="fw-bold text-dark m-0" style={{ color: '#0F172A', fontSize: '1.35rem' }}>Admin Control Center</h3>
                <p className="small m-0 mt-0.5" style={{ color: '#64748B' }}>
                  Complete administrative visibility into registered users, skill assessments, matching, and connections.
                </p>
              </div>
            </div>

            <button
              onClick={fetchData}
              className="btn btn-outline-primary btn-sm fw-semibold px-3 py-2 rounded-3 d-flex align-items-center gap-2"
              style={{ borderColor: '#2563EB', color: '#2563EB' }}
            >
              <FaRedo /> Refresh Data
            </button>
          </div>
        </div>

        {/* 3. Navigation Tabs */}
        <div className="d-flex align-items-center gap-2 mb-4 flex-wrap">
          <button
            onClick={() => setActiveTab('users')}
            className={`btn btn-sm px-3 py-2 rounded-3 fw-semibold transition-all ${
              activeTab === 'users' ? 'btn-primary text-white shadow-sm' : 'btn-outline-secondary bg-white'
            }`}
          >
            👥 System Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('assessments')}
            className={`btn btn-sm px-3 py-2 rounded-3 fw-semibold transition-all ${
              activeTab === 'assessments' ? 'btn-primary text-white shadow-sm' : 'btn-outline-secondary bg-white'
            }`}
          >
            📝 Skill Assessments ({allAssessments.length})
          </button>
          <button
            onClick={() => setActiveTab('matches')}
            className={`btn btn-sm px-3 py-2 rounded-3 fw-semibold transition-all ${
              activeTab === 'matches' ? 'btn-primary text-white shadow-sm' : 'btn-outline-secondary bg-white'
            }`}
          >
            🎯 Skill Matches ({matchOverview.length})
          </button>
          <button
            onClick={() => setActiveTab('connections')}
            className={`btn btn-sm px-3 py-2 rounded-3 fw-semibold transition-all ${
              activeTab === 'connections' ? 'btn-primary text-white shadow-sm' : 'btn-outline-secondary bg-white'
            }`}
          >
            🤝 Connections ({allConnections.length})
          </button>
        </div>

        {loading ? (
          <div className="card border shadow-sm rounded-3 p-5 text-center bg-white" style={{ borderColor: '#E2E8F0' }}>
            <div className="spinner-border text-primary mx-auto mb-3" style={{ width: '2.5rem', height: '2.5rem' }} role="status"></div>
            <p className="small fw-semibold m-0" style={{ color: '#64748B' }}>Fetching real database records from MySQL...</p>
          </div>
        ) : error ? (
          <div className="card border shadow-sm rounded-3 p-4 bg-white" style={{ borderColor: '#E2E8F0' }}>
            <div className="alert alert-danger d-flex align-items-center justify-content-between p-4 rounded-3 m-0">
              <div className="d-flex align-items-center gap-3">
                <FaExclamationCircle className="fs-2 text-danger flex-shrink-0" />
                <div>
                  <h5 className="fw-bold text-dark mb-1">Access or Data Fetch Error</h5>
                  <div className="small text-muted">{error}</div>
                </div>
              </div>
              <button onClick={fetchData} className="btn btn-outline-danger btn-sm fw-bold px-3 py-2 rounded-3 d-flex align-items-center gap-1.5">
                <FaRedo /> Retry
              </button>
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-4">
            {/* TAB 1: USERS */}
            {activeTab === 'users' && (
              <>
                {/* Statistics Cards */}
                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <div className="card border shadow-sm p-4 bg-white h-100" style={{ borderColor: '#E2E8F0', borderRadius: '14px' }}>
                      <div className="d-flex align-items-center justify-content-between">
                        <div>
                          <span className="extra-small fw-bold text-uppercase d-block mb-1" style={{ color: '#64748B', letterSpacing: '0.5px' }}>Total Users</span>
                          <h2 className="fw-bold m-0" style={{ color: '#0F172A', fontSize: '2rem' }}>{counts.total_users}</h2>
                        </div>
                        <div className="p-3 rounded-circle d-flex align-items-center justify-content-center" style={{ backgroundColor: '#EFF6FF', color: '#2563EB', width: '52px', height: '52px' }}>
                          <FaUsers className="fs-4" />
                        </div>
                      </div>
                      <div className="mt-2 extra-small" style={{ color: '#64748B' }}>All registered users</div>
                    </div>
                  </div>

                  <div className="col-12 col-md-4">
                    <div className="card border shadow-sm p-4 bg-white h-100" style={{ borderColor: '#E2E8F0', borderRadius: '14px' }}>
                      <div className="d-flex align-items-center justify-content-between">
                        <div>
                          <span className="extra-small fw-bold text-uppercase d-block mb-1" style={{ color: '#64748B', letterSpacing: '0.5px' }}>Total Students</span>
                          <h2 className="fw-bold m-0" style={{ color: '#0F172A', fontSize: '2rem' }}>{counts.total_students}</h2>
                        </div>
                        <div className="p-3 rounded-circle d-flex align-items-center justify-content-center" style={{ backgroundColor: '#EFF6FF', color: '#2563EB', width: '52px', height: '52px' }}>
                          <FaUserGraduate className="fs-4" />
                        </div>
                      </div>
                      <div className="mt-2 extra-small" style={{ color: '#64748B' }}>Registered student accounts</div>
                    </div>
                  </div>

                  <div className="col-12 col-md-4">
                    <div className="card border shadow-sm p-4 bg-white h-100" style={{ borderColor: '#E2E8F0', borderRadius: '14px' }}>
                      <div className="d-flex align-items-center justify-content-between">
                        <div>
                          <span className="extra-small fw-bold text-uppercase d-block mb-1" style={{ color: '#64748B', letterSpacing: '0.5px' }}>Total Alumni</span>
                          <h2 className="fw-bold m-0" style={{ color: '#2563EB', fontSize: '2rem' }}>{counts.total_alumni}</h2>
                        </div>
                        <div className="p-3 rounded-circle d-flex align-items-center justify-content-center" style={{ backgroundColor: '#EFF6FF', color: '#2563EB', width: '52px', height: '52px' }}>
                          <FaUserTie className="fs-4" />
                        </div>
                      </div>
                      <div className="mt-2 extra-small" style={{ color: '#64748B' }}>Registered alumni accounts</div>
                    </div>
                  </div>
                </div>

                {/* Users Table */}
                <div className="card border shadow-sm rounded-3 p-4 bg-white" style={{ borderColor: '#E2E8F0' }}>
                  <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4 pb-3 border-bottom" style={{ borderColor: '#E2E8F0' }}>
                    <div className="d-flex align-items-center gap-2.5">
                      <div className="p-2 rounded-3 bg-light text-primary border border-light-subtle">
                        <FaUsers className="fs-5" />
                      </div>
                      <div>
                        <h5 className="fw-bold mb-0.5" style={{ color: '#0F172A' }}>Registered Platform Users</h5>
                        <span className="small" style={{ color: '#64748B' }}>
                          Showing <strong style={{ color: '#0F172A' }}>{filteredUsers.length}</strong> of <strong style={{ color: '#0F172A' }}>{users.length}</strong> registered users
                        </span>
                      </div>
                    </div>

                    <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-2 w-100 w-md-auto">
                      <div className="input-group input-group-sm" style={{ minWidth: '240px' }}>
                        <span className="input-group-text bg-light border-end-0 text-muted" style={{ borderColor: '#CBD5E1' }}>
                          <FaSearch />
                        </span>
                        <input
                          type="text"
                          className="form-control bg-light border-start-0 ps-0 focus-ring-none"
                          style={{ borderColor: '#CBD5E1', color: '#0F172A' }}
                          placeholder="Search by name or email..."
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                          }}
                        />
                        {searchQuery && (
                          <button className="btn btn-light border" style={{ borderColor: '#CBD5E1' }} onClick={() => setSearchQuery('')}>
                            <FaTimes className="text-muted" />
                          </button>
                        )}
                      </div>

                      <select
                        className="form-select form-select-sm bg-light text-dark fw-semibold"
                        style={{ minWidth: '150px', borderColor: '#CBD5E1' }}
                        value={roleFilter}
                        onChange={(e) => {
                          setRoleFilter(e.target.value);
                          setCurrentPage(1);
                        }}
                      >
                        <option value="ALL">All Roles</option>
                        <option value="student">Student Only</option>
                        <option value="alumni">Alumni Only</option>
                        <option value="admin">Admin Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="text-uppercase extra-small fw-bold" style={{ backgroundColor: '#F8FAFC', color: '#64748B' }}>
                        <tr>
                          <th scope="col" className="py-3 ps-3 border-bottom">USER NAME</th>
                          <th scope="col" className="py-3 border-bottom">EMAIL ADDRESS</th>
                          <th scope="col" className="py-3 border-bottom">ROLE</th>
                          <th scope="col" className="py-3 border-bottom">DEPARTMENT</th>
                          <th scope="col" className="py-3 border-bottom">GRAD YEAR / COMPANY</th>
                          <th scope="col" className="py-3 pe-3 text-end border-bottom">REGISTERED DATE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedUsers.map((u, idx) => {
                          const avatarStyle = getAvatarStyle(u.name, u.id || idx);
                          return (
                            <tr key={u.id}>
                              <td className="ps-3 py-3 border-bottom">
                                <div className="d-flex align-items-center gap-2.5">
                                  <div
                                    className="rounded-circle fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{
                                      width: '36px',
                                      height: '36px',
                                      fontSize: '0.85rem',
                                      backgroundColor: avatarStyle.bg,
                                      color: avatarStyle.color,
                                      border: `1px solid ${avatarStyle.border}`
                                    }}
                                  >
                                    {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                                  </div>
                                  <div className="small" style={{ color: '#0F172A', fontWeight: 600 }}>{u.name}</div>
                                </div>
                              </td>
                              <td className="py-3 border-bottom small" style={{ color: '#475569' }}>
                                <span className="d-flex align-items-center gap-1.5">
                                  <FaEnvelope className="extra-small text-muted" /> {u.email}
                                </span>
                              </td>
                              <td className="py-3 border-bottom">{getRoleBadge(u.role)}</td>
                              <td className="py-3 border-bottom small" style={{ color: '#475569' }}>
                                {u.department || <span className="opacity-50">—</span>}
                              </td>
                              <td className="py-3 border-bottom small" style={{ color: '#475569' }}>
                                {u.company ? (
                                  <span className="fw-semibold" style={{ color: '#0F172A' }}>
                                    <FaBuilding className="me-1 text-muted" /> {u.company}
                                  </span>
                                ) : u.graduation_year ? (
                                  <span>Class of {u.graduation_year}</span>
                                ) : (
                                  <span className="opacity-50">—</span>
                                )}
                              </td>
                              <td className="pe-3 py-3 text-end border-bottom extra-small" style={{ color: '#64748B' }}>
                                {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {totalPages > 1 && (
                    <div className="d-flex align-items-center justify-content-between pt-3 mt-3 border-top">
                      <div className="small text-muted">
                        Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <button
                          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                          disabled={currentPage === 1}
                          className="btn btn-outline-secondary btn-sm rounded-3 d-flex align-items-center gap-1 px-3 py-1.5"
                        >
                          <FaChevronLeft className="extra-small" /> Previous
                        </button>
                        <button
                          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          className="btn btn-outline-secondary btn-sm rounded-3 d-flex align-items-center gap-1 px-3 py-1.5"
                        >
                          Next <FaChevronRight className="extra-small" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* TAB 2: SKILL ASSESSMENTS */}
            {activeTab === 'assessments' && (
              <div className="card border shadow-sm rounded-3 p-4 bg-white" style={{ borderColor: '#E2E8F0' }}>
                <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
                  <div>
                    <h5 className="fw-bold mb-1" style={{ color: '#0F172A' }}>Student Skill Assessment Records</h5>
                    <span className="small text-muted">
                      Passing Threshold: <strong>70%</strong> | Total Attempts: <strong>{allAssessments.length}</strong> | Pass Rate: <strong>{assessmentsData.stats?.pass_rate_percentage ?? 0}%</strong>
                    </span>
                  </div>
                </div>

                {allAssessments.length === 0 ? (
                  <div className="p-5 text-center bg-light rounded-3 border border-dashed">
                    <p className="text-muted m-0">No student assessment records found in database.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="text-uppercase extra-small fw-bold" style={{ backgroundColor: '#F8FAFC', color: '#64748B' }}>
                        <tr>
                          <th className="py-3 ps-3">STUDENT</th>
                          <th className="py-3">SKILL / TEST</th>
                          <th className="py-3">SCORE</th>
                          <th className="py-3">ACCURACY</th>
                          <th className="py-3">STATUS</th>
                          <th className="py-3 pe-3 text-end">COMPLETED DATE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allAssessments.map((a) => (
                          <tr key={a.id}>
                            <td className="ps-3 py-3 small fw-semibold text-dark">
                              <div>{a.student_name}</div>
                              <div className="extra-small text-muted">{a.student_email}</div>
                            </td>
                            <td className="py-3 small">{a.skill}</td>
                            <td className="py-3 small fw-bold">
                              <span className={a.passed ? 'text-success' : 'text-danger'}>
                                {a.score}%
                              </span>
                            </td>
                            <td className="py-3 small text-muted">
                              {a.correct_answers} / {a.total_questions}
                            </td>
                            <td className="py-3">
                              {a.passed ? (
                                <span className="badge bg-success bg-opacity-15 text-success border border-success border-opacity-25 px-2.5 py-1 rounded-pill small fw-bold">
                                  ✓ PASSED
                                </span>
                              ) : (
                                <span className="badge bg-danger bg-opacity-15 text-danger border border-danger border-opacity-25 px-2.5 py-1 rounded-pill small fw-bold">
                                  ✕ FAILED
                                </span>
                              )}
                            </td>
                            <td className="pe-3 py-3 text-end extra-small text-muted">
                              {a.completed_at ? new Date(a.completed_at).toLocaleString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: SKILL MATCHING OVERVIEW */}
            {activeTab === 'matches' && (
              <div className="card border shadow-sm rounded-3 p-4 bg-white" style={{ borderColor: '#E2E8F0' }}>
                <div className="mb-4 pb-3 border-bottom">
                  <h5 className="fw-bold mb-1" style={{ color: '#0F172A' }}>Student ↔ Alumni Skill Matching Overview</h5>
                  <span className="small text-muted">
                    Evaluates real extracted resume skills against registered alumni saved skills.
                  </span>
                </div>

                {matchOverview.length === 0 ? (
                  <div className="p-5 text-center bg-light rounded-3 border border-dashed">
                    <p className="text-muted m-0">No student resume analysis or skill matches available yet.</p>
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {matchOverview.map((item) => (
                      <div key={item.student_id} className="p-3 bg-light rounded-3 border">
                        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-2 mb-2">
                          <div>
                            <span className="fw-bold text-dark">{item.student_name}</span>
                            <span className="text-muted extra-small ms-2">({item.student_email})</span>
                          </div>
                          <span className="badge bg-primary bg-opacity-10 text-primary border px-2.5 py-1 rounded-pill extra-small fw-bold">
                            {item.total_eligible_alumni_matches} Matched Alumni Candidates
                          </span>
                        </div>

                        {/* Student Skills */}
                        <div className="mb-2">
                          <span className="extra-small text-muted fw-bold text-uppercase d-block mb-1">Resume Detected Skills:</span>
                          <div className="d-flex flex-wrap gap-1">
                            {item.student_skills.length > 0 ? (
                              item.student_skills.map((s, idx) => (
                                <span key={idx} className="badge bg-white text-dark border extra-small">{s}</span>
                              ))
                            ) : (
                              <span className="extra-small text-muted fst-italic">No resume analysis uploaded</span>
                            )}
                          </div>
                        </div>

                        {/* Top Matches */}
                        {item.top_matches.length > 0 && (
                          <div className="mt-2 pt-2 border-top">
                            <span className="extra-small text-muted fw-bold text-uppercase d-block mb-1">Top Alumni Matches:</span>
                            <div className="d-flex flex-wrap gap-2">
                              {item.top_matches.map((m) => (
                                <span key={m.alumni_id} className="badge bg-white text-secondary border p-2 extra-small text-start">
                                  <strong className="text-dark d-block">{m.alumni_name} ({m.match_percentage}%)</strong>
                                  <span className="extra-small text-muted">{m.matched_skills.join(', ')}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: CONNECTIONS & RELATIONSHIPS */}
            {activeTab === 'connections' && (
              <div className="card border shadow-sm rounded-3 p-4 bg-white" style={{ borderColor: '#E2E8F0' }}>
                <div className="mb-4 pb-3 border-bottom">
                  <h5 className="fw-bold mb-1" style={{ color: '#0F172A' }}>Student-Alumni Connection Requests</h5>
                  <span className="small text-muted">
                    Total: <strong>{allConnections.length}</strong> | Pending: <strong>{connectionsData.stats?.pending_count ?? 0}</strong> | Accepted: <strong>{connectionsData.stats?.accepted_count ?? 0}</strong> | Rejected: <strong>{connectionsData.stats?.rejected_count ?? 0}</strong>
                  </span>
                </div>

                {allConnections.length === 0 ? (
                  <div className="p-5 text-center bg-light rounded-3 border border-dashed">
                    <p className="text-muted m-0">No connection requests recorded yet.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="text-uppercase extra-small fw-bold" style={{ backgroundColor: '#F8FAFC', color: '#64748B' }}>
                        <tr>
                          <th className="py-3 ps-3">STUDENT</th>
                          <th className="py-3">TARGET ALUMNI</th>
                          <th className="py-3">ALUMNI COMPANY</th>
                          <th className="py-3">STATUS</th>
                          <th className="py-3 pe-3 text-end">DATE REQUESTED</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allConnections.map((c) => (
                          <tr key={c.id}>
                            <td className="ps-3 py-3 small fw-semibold text-dark">
                              <div>{c.student_name}</div>
                              <div className="extra-small text-muted">{c.student_email}</div>
                            </td>
                            <td className="py-3 small fw-semibold text-primary">
                              <div>{c.alumni_name}</div>
                              <div className="extra-small text-muted">{c.alumni_email}</div>
                            </td>
                            <td className="py-3 small text-muted">
                              {c.alumni_company || 'Industry Partner'}
                            </td>
                            <td className="py-3">
                              {c.status === 'accepted' ? (
                                <span className="badge bg-success bg-opacity-15 text-success border border-success border-opacity-25 px-2.5 py-1 rounded-pill small fw-bold">
                                  ✓ Connected
                                </span>
                              ) : c.status === 'pending' ? (
                                <span className="badge bg-warning bg-opacity-15 text-warning border border-warning border-opacity-25 px-2.5 py-1 rounded-pill small fw-bold">
                                  ⏳ Pending
                                </span>
                              ) : (
                                <span className="badge bg-secondary bg-opacity-15 text-secondary border px-2.5 py-1 rounded-pill small fw-bold">
                                  Declined
                                </span>
                              )}
                            </td>
                            <td className="pe-3 py-3 text-end extra-small text-muted">
                              {c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;

