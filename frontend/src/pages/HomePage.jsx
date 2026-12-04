import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaUserGraduate,
  FaUserTie,
  FaUserShield,
  FaArrowRight,
  FaDatabase,
  FaUserLock,
  FaFileAlt,
  FaLightbulb,
  FaNetworkWired,
  FaCogs,
  FaCheckCircle,
  FaRocket,
  FaLayerGroup,
  FaHandsHelping,
  FaChartLine
} from 'react-icons/fa';

function HomePage() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* 1. HERO SECTION */}
      <section className="hero-section py-5 py-lg-6 text-center text-lg-start">
        <div className="container py-4">
          <div className="row align-items-center g-5">
            <motion.div
              className="col-lg-7"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="hero-badge mb-3">
                <FaRocket className="text-info" /> Next-Gen Centralized Alumni Platform
              </div>
              <h1 className="display-4 fw-bold text-white mb-3 lh-sm">
                Digital Platform for <span className="text-info">Centralized Alumni Management</span>
              </h1>
              <p className="lead text-white-50 mb-4 pe-lg-4">
                <strong>Alumni Nexus AI</strong> bridges students, alumni, and institution administrators into one unified ecosystem for mentorship, career discovery, and centralized data management.
              </p>

              <div className="d-flex flex-wrap gap-3 justify-content-center justify-content-lg-start">
                <a href="#roles" className="btn btn-teal btn-lg px-4 py-3 fw-bold rounded-3 d-flex align-items-center gap-2 shadow-lg">
                  Get Started <FaArrowRight />
                </a>
                <button
                  onClick={() => navigate('/login')}
                  className="btn btn-outline-light btn-lg px-4 py-3 fw-bold rounded-3"
                >
                  Login to Portal
                </button>
              </div>

              <div className="d-flex align-items-center gap-4 mt-5 text-white-50 small justify-content-center justify-content-lg-start">
                <span className="d-flex align-items-center gap-1"><FaCheckCircle className="text-info" /> Role-Based Control</span>
                <span className="d-flex align-items-center gap-1"><FaCheckCircle className="text-info" /> MySQL Backed</span>
                <span className="d-flex align-items-center gap-1"><FaCheckCircle className="text-info" /> JWT Authenticated</span>
              </div>
            </motion.div>

            {/* Hero Visual Card */}
            <motion.div
              className="col-lg-5"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="p-4 p-md-5 rounded-4 shadow-lg" style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom border-secondary border-opacity-25">
                  <div className="d-flex align-items-center gap-2 text-white fw-bold">
                    <FaLayerGroup className="text-info fs-4" /> System Architecture
                  </div>
                  <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-25">Active Hub</span>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div className="p-3 rounded-3 bg-dark bg-opacity-50 border border-secondary border-opacity-25 text-white d-flex align-items-center gap-3">
                    <div className="p-2 rounded bg-primary bg-opacity-25 text-primary fs-4"><FaUserGraduate /></div>
                    <div>
                      <h6 className="m-0 fw-bold">Student Module</h6>
                      <small className="text-white-50">Mentorship & AI Matching</small>
                    </div>
                  </div>
                  <div className="p-3 rounded-3 bg-dark bg-opacity-50 border border-secondary border-opacity-25 text-white d-flex align-items-center gap-3">
                    <div className="p-2 rounded bg-success bg-opacity-25 text-success fs-4"><FaUserTie /></div>
                    <div>
                      <h6 className="m-0 fw-bold">Alumni Network</h6>
                      <small className="text-white-50">Profile & Giving Back</small>
                    </div>
                  </div>
                  <div className="p-3 rounded-3 bg-dark bg-opacity-50 border border-secondary border-opacity-25 text-white d-flex align-items-center gap-3">
                    <div className="p-2 rounded bg-purple bg-opacity-25 text-info fs-4"><FaUserShield /></div>
                    <div>
                      <h6 className="m-0 fw-bold">Admin Portal</h6>
                      <small className="text-white-50">Central Data Governance</small>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. THREE ROLE SELECTION CARDS SECTION */}
      <section id="roles" className="py-5 bg-light">
        <div className="container py-4">
          <div className="text-center max-w-700 mx-auto mb-5">
            <span className="text-primary fw-bold text-uppercase tracking-wider small">Portal Selection</span>
            <h2 className="display-6 fw-bold text-dark mt-1">Select Your Role to Access Portal</h2>
            <p className="text-muted">Choose your access level to enter the tailored portal experience.</p>
          </div>

          <motion.div
            className="row g-4"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {/* STUDENT CARD */}
            <motion.div className="col-lg-4" variants={itemVariants}>
              <div className="card role-card role-card-student h-100 p-4 shadow-sm text-center">
                <div className="icon-wrapper-student mx-auto p-4 rounded-circle mb-4" style={{ width: '80px', height: '80px', display: 'grid', placeItems: 'center' }}>
                  <FaUserGraduate className="display-6" />
                </div>
                <span className="badge bg-primary bg-opacity-10 text-primary fw-bold align-self-center mb-2 px-3 py-2 rounded-pill">Student Portal</span>
                <h3 className="fw-bold text-dark mb-3">STUDENT</h3>
                <p className="text-muted mb-4 small flex-grow-1">
                  Connect with experienced alumni, upload resumes, discover opportunities, and get personalized recommendations.
                </p>
                <button
                  onClick={() => navigate('/login?role=student')}
                  className="btn btn-primary btn-lg w-100 fw-bold py-2.5 rounded-3 d-flex align-items-center justify-content-center gap-2"
                >
                  Enter as Student <FaArrowRight />
                </button>
              </div>
            </motion.div>

            {/* ALUMNI CARD */}
            <motion.div className="col-lg-4" variants={itemVariants}>
              <div className="card role-card role-card-alumni h-100 p-4 shadow-sm text-center">
                <div className="icon-wrapper-alumni mx-auto p-4 rounded-circle mb-4" style={{ width: '80px', height: '80px', display: 'grid', placeItems: 'center' }}>
                  <FaUserTie className="display-6" />
                </div>
                <span className="badge bg-success bg-opacity-10 text-success fw-bold align-self-center mb-2 px-3 py-2 rounded-pill">Alumni Portal</span>
                <h3 className="fw-bold text-dark mb-3">ALUMNI</h3>
                <p className="text-muted mb-4 small flex-grow-1">
                  Build your alumni profile, connect with students, mentor them, and contribute to the alumni network.
                </p>
                <button
                  onClick={() => navigate('/login?role=alumni')}
                  className="btn btn-success btn-lg w-100 fw-bold py-2.5 rounded-3 d-flex align-items-center justify-content-center gap-2"
                >
                  Enter as Alumni <FaArrowRight />
                </button>
              </div>
            </motion.div>

            {/* ADMIN CARD */}
            <motion.div className="col-lg-4" variants={itemVariants}>
              <div className="card role-card role-card-admin h-100 p-4 shadow-sm text-center">
                <div className="icon-wrapper-admin mx-auto p-4 rounded-circle mb-4" style={{ width: '80px', height: '80px', display: 'grid', placeItems: 'center' }}>
                  <FaUserShield className="display-6" />
                </div>
                <span className="badge bg-purple bg-opacity-10 text-purple fw-bold align-self-center mb-2 px-3 py-2 rounded-pill" style={{ color: '#7c3aed', background: '#f5f3ff' }}>Admin Portal</span>
                <h3 className="fw-bold text-dark mb-3">ADMIN</h3>
                <p className="text-muted mb-4 small flex-grow-1">
                  Manage students, alumni, users, platform activities, and centralized alumni data.
                </p>
                <button
                  onClick={() => navigate('/login?role=admin')}
                  className="btn btn-dark btn-lg w-100 fw-bold py-2.5 rounded-3 d-flex align-items-center justify-content-center gap-2"
                  style={{ backgroundColor: '#0f172a' }}
                >
                  Enter as Admin <FaArrowRight />
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 4. FEATURES SECTION */}
      <section id="features" className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center max-w-700 mx-auto mb-5">
            <span className="text-info fw-bold text-uppercase tracking-wider small">Platform Capabilities</span>
            <h2 className="display-6 fw-bold text-dark mt-1">Core Features</h2>
            <p className="text-muted">Designed to streamline centralized alumni management across all institutional workflows.</p>
          </div>

          <div className="row g-4">
            <div className="col-md-6 col-lg-4">
              <div className="feature-card h-100">
                <div className="p-3 rounded-3 bg-primary bg-opacity-10 text-primary d-inline-block mb-3">
                  <FaDatabase className="fs-3" />
                </div>
                <h5 className="fw-bold mb-2">Centralized Alumni Database</h5>
                <p className="text-muted small mb-0">Unified MySQL database storing verified student, alumni, and administrative records cleanly.</p>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="feature-card h-100">
                <div className="p-3 rounded-3 bg-success bg-opacity-10 text-success d-inline-block mb-3">
                  <FaUserLock className="fs-3" />
                </div>
                <h5 className="fw-bold mb-2">Role-Based Access</h5>
                <p className="text-muted small mb-0">Secure JWT & bcrypt password hashing enforcing explicit role boundaries (Student, Alumni, Admin).</p>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="feature-card h-100">
                <div className="p-3 rounded-3 bg-info bg-opacity-10 text-info d-inline-block mb-3">
                  <FaFileAlt className="fs-3" />
                </div>
                <h5 className="fw-bold mb-2">Resume & Skill Analysis</h5>
                <p className="text-muted small mb-0">Future-ready parsing module architecture for evaluating student skills and match scores.</p>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="feature-card h-100">
                <div className="p-3 rounded-3 bg-warning bg-opacity-10 text-warning d-inline-block mb-3">
                  <FaLightbulb className="fs-3" />
                </div>
                <h5 className="fw-bold mb-2">Alumni Recommendations</h5>
                <p className="text-muted small mb-0">Smart recommendation pipeline suggesting domain-relevant alumni mentors to students.</p>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="feature-card h-100">
                <div className="p-3 rounded-3 bg-danger bg-opacity-10 text-danger d-inline-block mb-3">
                  <FaNetworkWired className="fs-3" />
                </div>
                <h5 className="fw-bold mb-2">Student-Alumni Networking</h5>
                <p className="text-muted small mb-0">Direct communication and engagement channels connecting institution graduates with current students.</p>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="feature-card h-100">
                <div className="p-3 rounded-3 bg-dark bg-opacity-10 text-dark d-inline-block mb-3">
                  <FaCogs className="fs-3" />
                </div>
                <h5 className="fw-bold mb-2">Admin Management</h5>
                <p className="text-muted small mb-0">Central dashboard capabilities for institutional governance, data audits, and user controls.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-5 bg-light">
        <div className="container py-4">
          <div className="text-center max-w-700 mx-auto mb-5">
            <span className="text-primary fw-bold text-uppercase tracking-wider small">Simple Workflow</span>
            <h2 className="display-6 fw-bold text-dark mt-1">How It Works</h2>
            <p className="text-muted">4 quick steps to join and engage with the Alumni Nexus AI network.</p>
          </div>

          <div className="row g-4 text-center">
            <div className="col-md-6 col-lg-3">
              <div className="p-4 bg-white rounded-4 border shadow-sm h-100">
                <div className="step-number">1</div>
                <h5 className="fw-bold mb-2">Register / Login</h5>
                <p className="text-muted small mb-0">Select your role as Student or Alumni, or sign in as Admin with secure JWT authentication.</p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="p-4 bg-white rounded-4 border shadow-sm h-100">
                <div className="step-number">2</div>
                <h5 className="fw-bold mb-2">Create Profile</h5>
                <p className="text-muted small mb-0">Complete your details including department, graduation year, or current company.</p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="p-4 bg-white rounded-4 border shadow-sm h-100">
                <div className="step-number">3</div>
                <h5 className="fw-bold mb-2">Connect & Discover</h5>
                <p className="text-muted small mb-0">Students discover industry alumni mentors; alumni offer guidance and networking.</p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="p-4 bg-white rounded-4 border shadow-sm h-100">
                <div className="step-number">4</div>
                <h5 className="fw-bold mb-2">Grow Together</h5>
                <p className="text-muted small mb-0">Foster institutional growth, career acceleration, and strong alumni connections.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
