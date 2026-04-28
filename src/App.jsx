import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { FiHome, FiUsers, FiCalendar, FiLogOut, FiClock } from 'react-icons/fi';
import Dashboard from './pages/Dashboard';
import EmployeeDetails from './pages/EmployeeDetails';
import InterviewManagement from './pages/InterviewManagement';
import LoginPage from './pages/LoginPage';
import AttendanceDashboard from './pages/AttendanceDashboard';

const Sidebar = ({ onLogout }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <FiUsers /> HR System
      </div>
      <ul className="nav-links">
        <li>
          <Link to="/" className={`nav-link ${isActive('/')}`}>
            <FiHome /> Dashboard
          </Link>
        </li>
        <li>
          <Link to="/employees" className={`nav-link ${isActive('/employees')}`}>
            <FiUsers /> Employees
          </Link>
        </li>
        <li>
          <Link to="/attendance" className={`nav-link ${isActive('/attendance')}`}>
            <FiClock /> Attendance
          </Link>
        </li>
        <li>
          <Link to="/interviews" className={`nav-link ${isActive('/interviews')}`}>
            <FiCalendar /> Interviews
          </Link>
        </li>
      </ul>
      <div className="logout-container">
        <button className="nav-link" onClick={onLogout} style={{width: '100%', color: 'var(--danger-color)', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center'}}>
          <FiLogOut /> Logout
        </button>
      </div>
    </div>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  const handleLoginSuccess = (username, role) => {
    setIsAuthenticated(true);
    setUser({ username, role });
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
  };

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <Router>
      <div className="app-layout">
        <Sidebar onLogout={handleLogout} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div className="topbar" style={{ justifyContent: 'flex-end', backgroundColor: 'white', padding: '1rem 2rem', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-dark)' }}>
                Welcome, {user?.username} <span className="badge" style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>{user?.role}</span>
              </span>
          </div>
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/employees" element={<EmployeeDetails />} />
              <Route path="/attendance" element={<AttendanceDashboard />} />
              <Route path="/interviews" element={<InterviewManagement />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
};

export default App;
