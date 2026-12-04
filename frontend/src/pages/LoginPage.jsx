import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { loginUser } from '../services/authService';
import { FaUserGraduate, FaUserTie, FaUserShield, FaSignInAlt, FaExclamationCircle, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';

function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const roleParam = (searchParams.get('role') || 'student').toLowerCase();
  const activeRole = ['student', 'alumni', 'admin'].includes(roleParam) ? roleParam : 'student';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Pre-fill default admin email if admin role selected for easy testing
  useEffect(() => {
    if (activeRole === 'admin' && !email) {
      setEmail('admin@alumninexus.ai');
    }
  }, [activeRole]);

  const handleRoleSwitch = (newRole) => {
    setError(null);
    setSuccess(null);
    setSearchParams({ role: newRole });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await loginUser({ email, password });
      const authenticatedRole = (res.data?.user?.role || activeRole).toLowerCase();
      setSuccess(`Welcome back, ${res.data.user.name}! Redirecting to ${authenticatedRole.toUpperCase()} dashboard...`);

      setTimeout(() => {
        if (authenticatedRole === 'alumni') {
          navigate('/alumni-dashboard');
        } else if (authenticatedRole === 'admin') {
          navigate('/admin-dashboard');
        } else {
          navigate('/student-dashboard');
        }
      }, 1000);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const getRoleTitle = () => {
    switch (activeRole) {
      case 'alumni':
        return 'Alumni Login';
      case 'admin':
        return 'Admin Login';
      default:
        return 'Student Login';
    }
  };

  const getRoleIcon = () => {
    switch (activeRole) {
      case 'alumni':
        return <FaUserTie className="fs-1 text-success mb-2" />;
      case 'admin':
        return <FaUserShield className="fs-1 text-purple mb-2" style={{ color: '#7c3aed' }} />;
      default:
        return <FaUserGraduate className="fs-1 text-primary mb-2" />;
    }
  };

  return (
    <div className="min-vh-100 bg-light d-flex flex-column justify-content-center py-5">
      <div className="container">
        <div className="mb-4">
          <Link to="/" className="text-decoration-none text-muted d-inline-flex align-items-center gap-2 small fw-bold">
            <FaArrowLeft /> Back to Home Page
          </Link>
        </div>

        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="card card-custom p-4 p-md-5 bg-white shadow-sm border-0"
            >
              {/* Header */}
              <div className="text-center mb-4">
                {getRoleIcon()}
                <h2 className="fw-bold text-dark m-0">{getRoleTitle()}</h2>
                <p className="text-muted small mt-1">
                  Access your {activeRole} account on Alumni Nexus AI
                </p>

                {/* Role Switcher Tabs */}
                <div className="btn-group w-100 mt-3 p-1 bg-light rounded-3 border">
                  <button
                    type="button"
                    className={`btn btn-sm fw-bold ${activeRole === 'student' ? 'btn-primary shadow-sm' : 'btn-light text-muted'}`}
                    onClick={() => handleRoleSwitch('student')}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm fw-bold ${activeRole === 'alumni' ? 'btn-success shadow-sm' : 'btn-light text-muted'}`}
                    onClick={() => handleRoleSwitch('alumni')}
                  >
                    Alumni
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm fw-bold ${activeRole === 'admin' ? 'btn-dark shadow-sm' : 'btn-light text-muted'}`}
                    onClick={() => handleRoleSwitch('admin')}
                  >
                    Admin
                  </button>
                </div>
              </div>

              {/* Alert Feedback */}
              {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2 small py-2 mb-3">
                  <FaExclamationCircle className="fs-5 flex-shrink-0" />
                  <div>{error}</div>
                </div>
              )}

              {success && (
                <div className="alert alert-success d-flex align-items-center gap-2 small py-2 mb-3">
                  <FaCheckCircle className="fs-5 flex-shrink-0" />
                  <div>{success}</div>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label small fw-bold text-secondary">Email Address</label>
                  <input
                    type="email"
                    className="form-control form-control-lg fs-6"
                    placeholder={activeRole === 'admin' ? 'admin@alumninexus.ai' : 'name@example.com'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label small fw-bold text-secondary">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-lg fs-6"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className={`btn btn-lg w-100 fw-bold py-2.5 mt-2 ${
                    activeRole === 'alumni'
                      ? 'btn-success'
                      : activeRole === 'admin'
                      ? 'btn-dark'
                      : 'btn-primary'
                  }`}
                  disabled={loading}
                >
                  {loading ? 'Authenticating...' : `Login as ${activeRole.toUpperCase()}`}
                </button>
              </form>

              {/* Notice & Registration Link */}
              <div className="text-center mt-4 pt-3 border-top small text-muted">
                {activeRole === 'admin' ? (
                  <span className="fst-italic text-secondary">
                    Admin accounts are restricted and created via system seeding (`npm run seed:admin`).
                  </span>
                ) : (
                  <div>
                    Don't have a {activeRole} account?{' '}
                    <Link to={`/register?role=${activeRole}`} className="fw-bold text-primary text-decoration-none">
                      Register Here
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
