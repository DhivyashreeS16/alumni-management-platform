import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './layouts/Navbar';
import Footer from './layouts/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import StudentOpportunitiesPage from './pages/StudentOpportunities';
import AlumniDashboard from './pages/AlumniDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AuthTester from './components/AuthTester';

function App() {
  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <Routes>
        {/* Main Home Landing Page */}
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <HomePage />
              <Footer />
            </>
          }
        />

        {/* Role-Aware Login Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Role-Aware Register Route */}
        <Route path="/register" element={<RegisterPage />} />

        {/* Post-Login Role Dashboards */}
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/student-opportunities" element={<StudentOpportunitiesPage />} />
        <Route path="/student/opportunities" element={<StudentOpportunitiesPage />} />
        <Route path="/alumni-dashboard" element={<AlumniDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />


        {/* Developer Integration Verification Route */}
        <Route
          path="/dev-auth"
          element={
            <>
              <Navbar />
              <main className="container my-5">
                <AuthTester />
              </main>
              <Footer />
            </>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
