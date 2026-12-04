import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { registerUser } from '../services/authService';
import { FaUserGraduate, FaUserTie, FaUserPlus, FaExclamationCircle, FaCheckCircle, FaArrowLeft, FaShieldAlt } from 'react-icons/fa';

function RegisterPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const roleParam = (searchParams.get('role') || 'student').toLowerCase();
  const activeRole = ['student', 'alumni'].includes(roleParam) ? roleParam : 'student';
  const isAdminAttempt = roleParam === 'admin';

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department: 'Computer Science',
    graduation_year: '2025',
    company: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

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
      const res = await registerUser({
        ...form,
        role: activeRole
      });
      setSuccess(`Account registered successfully! Welcome, ${res.data.user.name}.`);

      setTimeout(() => {
        navigate(`/login?role=${activeRole}`);
      }, 1500);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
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
          <div className="col-md-9 col-lg-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="card card-custom p-4 p-md-5 bg-white shadow-sm border-0"
            >
              {/* Header */}
              <div className="text-center mb-4">
                {activeRole === 'alumni' ? (
                  <FaUserTie className="fs-1 text-success mb-2" />
                ) : (
                  <FaUserGraduate className="fs-1 text-primary mb-2" />
                )}
                <h2 className="fw-bold text-dark m-0">
                  {activeRole === 'alumni' ? 'Alumni Registration' : 'Student Registration'}
                </h2>
                <p className="text-muted small mt-1">
                  Create your {activeRole} account on Alumni Nexus AI
                </p>

                {/* Role Switcher Tabs */}
                <div className="btn-group w-100 mt-3 p-1 bg-light rounded-3 border">
                  <button
                    type="button"
                    className={`btn btn-sm fw-bold ${activeRole === 'student' ? 'btn-primary shadow-sm' : 'btn-light text-muted'}`}
                    onClick={() => handleRoleSwitch('student')}
                  >
                    Student Register
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm fw-bold ${activeRole === 'alumni' ? 'btn-success shadow-sm' : 'btn-light text-muted'}`}
                    onClick={() => handleRoleSwitch('alumni')}
                  >
                    Alumni Register
                  </button>
                </div>
              </div>

              {/* Admin Registration Restricted Warning */}
              {isAdminAttempt && (
                <div className="alert alert-warning d-flex align-items-center gap-2 small py-3 mb-4">
                  <FaShieldAlt className="fs-4 flex-shrink-0 text-warning" />
                  <div>
                    <strong>Public Admin Registration Restricted:</strong> Public registration is available for Student and Alumni accounts only. System Admin accounts are initialized via setup script (`npm run seed:admin`).
                  </div>
                </div>
              )}

              {/* Feedback Alerts */}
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

              {/* Registration Form */}
              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-secondary">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Alex Johnson"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold text-secondary">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="alex@nexus.edu"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-12">
                  <label className="form-label small fw-bold text-secondary">Password (min. 6 characters)</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold text-secondary">Department</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  {activeRole === 'alumni' ? (
                    <>
                      <label className="form-label small fw-bold text-secondary">Current Company / Position</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Google / Senior Engineer"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                      />
                    </>
                  ) : (
                    <>
                      <label className="form-label small fw-bold text-secondary">Graduation Year</label>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="2025"
                        value={form.graduation_year}
                        onChange={(e) => setForm({ ...form, graduation_year: e.target.value })}
                      />
                    </>
                  )}
                </div>

                <div className="col-12 mt-4">
                  <button
                    type="submit"
                    className={`btn btn-lg w-100 fw-bold py-2.5 ${activeRole === 'alumni' ? 'btn-success' : 'btn-primary'}`}
                    disabled={loading}
                  >
                    {loading ? 'Creating Account...' : `Register as ${activeRole.toUpperCase()}`}
                  </button>
                </div>
              </form>

              {/* Login Link */}
              <div className="text-center mt-4 pt-3 border-top small text-muted">
                Already have an account?{' '}
                <Link to={`/login?role=${activeRole}`} className="fw-bold text-primary text-decoration-none">
                  Login Here
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
