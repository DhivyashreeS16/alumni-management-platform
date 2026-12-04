import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaGraduationCap, FaSignInAlt, FaUserPlus } from 'react-icons/fa';

function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-custom sticky-top py-3">
      <div className="container">
        {/* Brand */}
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold fs-4 text-white" to="/">
          <FaGraduationCap className="fs-2 text-info" />
          <span>Alumni Nexus <span className="text-info">AI</span></span>
        </Link>

        {/* Toggle Button for Mobile */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation items */}
        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-3">
            <li className="nav-item">
              <Link className="nav-link text-white-50 active" to="/">Home</Link>
            </li>
            <li className="nav-item">
              <a className="nav-link text-white-50" href="#roles">Portals</a>
            </li>
            <li className="nav-item">
              <a className="nav-link text-white-50" href="#features">Features</a>
            </li>
            <li className="nav-item">
              <a className="nav-link text-white-50" href="#how-it-works">How It Works</a>
            </li>
          </ul>

          {/* Action CTAs */}
          <div className="d-flex align-items-center gap-2">
            <button
              onClick={() => navigate('/login?role=student')}
              className="btn btn-outline-light btn-sm px-3 d-flex align-items-center gap-1"
            >
              <FaSignInAlt /> Login
            </button>
            <button
              onClick={() => navigate('/register?role=student')}
              className="btn btn-teal btn-sm px-3 fw-bold d-flex align-items-center gap-1"
            >
              <FaUserPlus /> Register
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
