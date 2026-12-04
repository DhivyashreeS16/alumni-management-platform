import React from 'react';
import { Link } from 'react-router-dom';
import { FaGraduationCap, FaGithub, FaLinkedin, FaTwitter } from 'react-icons/fa';

function Footer() {
  return (
    <footer className="footer-custom py-5 mt-auto">
      <div className="container">
        <div className="row g-4 mb-4">
          <div className="col-lg-5">
            <Link className="d-flex align-items-center gap-2 text-decoration-none fw-bold fs-4 text-white mb-3" to="/">
              <FaGraduationCap className="fs-2 text-info" />
              <span>Alumni Nexus <span className="text-info">AI</span></span>
            </Link>
            <p className="text-muted pe-lg-4">
              Digital Platform for Centralized Alumni Management connecting students, alumni, and institution administrators with modern AI-driven insights and networking.
            </p>
            <div className="d-flex gap-3 text-muted fs-5">
              <a href="#" className="text-muted hover-text-white"><FaGithub /></a>
              <a href="#" className="text-muted hover-text-white"><FaLinkedin /></a>
              <a href="#" className="text-muted hover-text-white"><FaTwitter /></a>
            </div>
          </div>

          <div className="col-lg-2 col-6">
            <h6 className="text-white fw-bold mb-3">Role Portals</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/login?role=student" className="text-muted text-decoration-none">Student Portal</Link></li>
              <li><Link to="/login?role=alumni" className="text-muted text-decoration-none">Alumni Portal</Link></li>
              <li><Link to="/login?role=admin" className="text-muted text-decoration-none">Admin Portal</Link></li>
            </ul>
          </div>

          <div className="col-lg-2 col-6">
            <h6 className="text-white fw-bold mb-3">Platform</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><a href="#features" className="text-muted text-decoration-none">Key Features</a></li>
              <li><a href="#how-it-works" className="text-muted text-decoration-none">How It Works</a></li>
              <li><Link to="/register" className="text-muted text-decoration-none">Create Account</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="text-white fw-bold mb-3">Centralized Management</h6>
            <p className="small text-muted mb-2">
              Empowering institutions with unified user profiles, mentorship channels, and automated networking pipeline.
            </p>
            <span className="badge bg-secondary bg-opacity-25 text-info border border-info border-opacity-25 px-3 py-2">
              System Ready v1.0
            </span>
          </div>
        </div>

        <hr className="border-secondary opacity-25 my-4" />

        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between text-muted small gap-2">
          <div>Alumni Nexus AI &copy; {new Date().getFullYear()} - Digital Platform for Centralized Alumni Management. All rights reserved.</div>
          <div className="d-flex gap-3">
            <a href="#" className="text-muted text-decoration-none">Privacy Policy</a>
            <a href="#" className="text-muted text-decoration-none">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
