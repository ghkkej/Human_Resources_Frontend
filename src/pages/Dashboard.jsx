import React, { useEffect, useState } from 'react';
import { FiUsers, FiCalendar, FiTrendingUp } from 'react-icons/fi';
import { employeeAPI, interviewAPI } from '../services/api';

const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [interviews, setInterviews] = useState([]);

  useEffect(() => {
    employeeAPI.getEmployees()
      .then(res => setEmployees(res.data))
      .catch(err => console.log("Backend offline or no data yet"));

    interviewAPI.getInterviews()
      .then(res => setInterviews(res.data))
      .catch(err => console.log("Backend offline or no data yet"));
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Dashboard Overview</h1>
        <p className="page-subtitle">Welcome to the Human Resources Management System</p>
      </div>

      <div className="grid-3">
        <div className="stat-card">
          <div className="stat-icon primary">
            <FiUsers />
          </div>
          <div className="stat-content">
            <p>Total Employees</p>
            <h3>{employees.length > 0 ? employees.length : '0'}</h3>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon secondary">
            <FiCalendar />
          </div>
          <div className="stat-content">
            <p>Upcoming Interviews</p>
            <h3>{interviews.filter(i => i.status === 'Scheduled').length}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon warning">
            <FiTrendingUp />
          </div>
          <div className="stat-content">
            <p>Recent Offers</p>
            <h3>{interviews.filter(i => i.status === 'Selected').length}</h3>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: '2rem' }}>
        <div className="card">
          <h3 className="card-title">Recent Employees</h3>
          {employees.length === 0 ? (
            <p style={{ color: 'var(--text-light)' }}>No employees found.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.slice(0, 5).map(emp => (
                    <tr key={emp.id}>
                      <td>{emp.name}</td>
                      <td>{emp.assigned_role || emp.department}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="card-title">Today's Interviews</h3>
          {interviews.length === 0 ? (
            <p style={{ color: 'var(--text-light)' }}>No interviews scheduled today.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.slice(0, 5).map(int => (
                    <tr key={int.id}>
                      <td>{int.candidate_name}</td>
                      <td>
                        <span className={`badge badge-${int.status.toLowerCase()}`}>
                          {int.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
