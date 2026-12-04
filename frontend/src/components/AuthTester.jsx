import React, { useState } from 'react';
import { registerUser, loginUser, getMe, getAdminData, getToken, removeToken } from '../services/authService';
import { FaUserPlus, FaSignInAlt, FaUserCheck, FaLock, FaShieldAlt, FaSignOutAlt, FaExclamationCircle } from 'react-icons/fa';

function AuthTester() {
  const [activeTab, setActiveTab] = useState('register');
  const [regForm, setRegForm] = useState({
    name: 'Alex Johnson',
    email: 'alex.student@nexus.edu',
    password: 'Password123!',
    role: 'student',
    department: 'Computer Science',
    graduation_year: '2025',
    company: ''
  });

  const [loginForm, setLoginForm] = useState({
    email: 'alex.student@nexus.edu',
    password: 'Password123!'
  });

  const [apiResponse, setApiResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const token = getToken();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setApiResponse(null);
    try {
      const res = await registerUser(regForm);
      setApiResponse({ type: 'success', data: res });
      if (res.data?.user) setCurrentUser(res.data.user);
    } catch (err) {
      setApiResponse({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setApiResponse(null);
    try {
      const res = await loginUser(loginForm);
      setApiResponse({ type: 'success', data: res });
      if (res.data?.user) setCurrentUser(res.data.user);
    } catch (err) {
      setApiResponse({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleFetchMe = async () => {
    setLoading(true);
    setApiResponse(null);
    try {
      const res = await getMe();
      setApiResponse({ type: 'success', data: res });
      if (res.data?.user) setCurrentUser(res.data.user);
    } catch (err) {
      setApiResponse({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleTestAdminOnly = async () => {
    setLoading(true);
    setApiResponse(null);
    try {
      const res = await getAdminData();
      setApiResponse({ type: 'success', data: res });
    } catch (err) {
      setApiResponse({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    setCurrentUser(null);
    setApiResponse({ type: 'success', data: { message: 'Logged out successfully' } });
  };

  return (
    <div className="card card-custom p-4 bg-white shadow-sm mt-4 text-start">
      <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-3">
        <div>
          <h4 className="fw-bold m-0 d-flex align-items-center gap-2">
            <FaShieldAlt className="text-primary" /> Multi-Role Auth & API Verification
          </h4>
          <small className="text-muted">Student & Alumni Registration | Bcrypt & JWT Security | Restricted Admin Seed</small>
        </div>
        {token && (
          <button className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </button>
        )}
      </div>

      {/* Tabs */}
      <ul className="nav nav-pills mb-3 gap-2">
        <li className="nav-item">
          <button
            className={`nav-item btn btn-sm ${activeTab === 'register' ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setActiveTab('register')}
          >
            <FaUserPlus className="me-1" /> Public Registration
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-item btn btn-sm ${activeTab === 'login' ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setActiveTab('login')}
          >
            <FaSignInAlt className="me-1" /> Login
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-item btn btn-sm ${activeTab === 'protected' ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setActiveTab('protected')}
          >
            <FaLock className="me-1" /> Protected Routes Test
          </button>
        </li>
      </ul>

      {/* Register Tab */}
      {activeTab === 'register' && (
        <form onSubmit={handleRegister} className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-bold">Full Name</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={regForm.name}
              onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-bold">Email Address</label>
            <input
              type="email"
              className="form-control form-control-sm"
              value={regForm.email}
              onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-bold">Password</label>
            <input
              type="password"
              className="form-control form-control-sm"
              value={regForm.password}
              onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-bold">Role (Public Restricted)</label>
            <select
              className="form-select form-select-sm"
              value={regForm.role}
              onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
            >
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
              <option value="admin">Admin (Will trigger 400 error)</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-bold">Department</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={regForm.department}
              onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-bold">Graduation Year / Company</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder={regForm.role === 'alumni' ? 'Google Inc.' : '2025'}
              value={regForm.role === 'alumni' ? regForm.company : regForm.graduation_year}
              onChange={(e) =>
                regForm.role === 'alumni'
                  ? setRegForm({ ...regForm, company: e.target.value })
                  : setRegForm({ ...regForm, graduation_year: e.target.value })
              }
            />
          </div>
          <div className="col-12">
            <button type="submit" className="btn btn-success btn-sm w-100 fw-bold" disabled={loading}>
              {loading ? 'Processing...' : 'Register User'}
            </button>
          </div>
        </form>
      )}

      {/* Login Tab */}
      {activeTab === 'login' && (
        <form onSubmit={handleLogin} className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-bold">Email Address</label>
            <input
              type="email"
              className="form-control form-control-sm"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-bold">Password</label>
            <input
              type="password"
              className="form-control form-control-sm"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              required
            />
          </div>
          <div className="col-12 d-flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm flex-grow-1 fw-bold" disabled={loading}>
              {loading ? 'Authenticating...' : 'Login'}
            </button>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              onClick={() => setLoginForm({ email: 'admin@alumninexus.ai', password: 'AdminPass123!' })}
            >
              Fill Seed Admin Credentials
            </button>
          </div>
        </form>
      )}

      {/* Protected Routes Tab */}
      {activeTab === 'protected' && (
        <div className="d-flex flex-column gap-3">
          <div className="p-3 bg-light rounded border">
            <h6 className="fw-bold mb-1">Active Authentication Token</h6>
            <div className="small font-monospace text-break text-primary">
              {token ? token : '<No token stored in localStorage. Please login or register first.>'}
            </div>
          </div>

          <div className="d-flex gap-2">
            <button className="btn btn-info text-white btn-sm flex-grow-1" onClick={handleFetchMe} disabled={!token || loading}>
              <FaUserCheck className="me-1" /> GET /api/auth/me (User Profile)
            </button>
            <button className="btn btn-warning btn-sm flex-grow-1 fw-bold" onClick={handleTestAdminOnly} disabled={!token || loading}>
              <FaShieldAlt className="me-1" /> GET /api/auth/admin-only (Admin Restricted)
            </button>
          </div>
        </div>
      )}

      {/* Response Box */}
      {apiResponse && (
        <div className={`mt-4 p-3 rounded border ${apiResponse.type === 'success' ? 'border-success bg-success bg-opacity-10' : 'border-danger bg-danger bg-opacity-10'}`}>
          <div className="fw-bold d-flex align-items-center gap-1 mb-1">
            {apiResponse.type === 'success' ? (
              <span className="text-success"><FaUserCheck /> Response (Success):</span>
            ) : (
              <span className="text-danger"><FaExclamationCircle /> Response (Error):</span>
            )}
          </div>
          <pre className="m-0 p-2 bg-dark text-white rounded font-monospace small" style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {JSON.stringify(apiResponse.data || apiResponse.message, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default AuthTester;
