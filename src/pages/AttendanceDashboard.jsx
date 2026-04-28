import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiXCircle, FiClock, FiEdit2, FiSave, FiX } from 'react-icons/fi';
import { employeeAPI, attendanceAPI } from '../services/api';

const AttendanceDashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState('daily');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));
  const [isGlobalEdit, setIsGlobalEdit] = useState(false);
  const [editModes, setEditModes] = useState({});
  const [editValues, setEditValues] = useState({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const empRes = await employeeAPI.getEmployees();
      setEmployees(empRes.data);

      const attRes = await attendanceAPI.getAttendances();
      setAttendances(attRes.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEditClick = (employeeId, currentStatus) => {
    setEditModes(prev => ({ ...prev, [employeeId]: true }));
    setEditValues(prev => ({ ...prev, [employeeId]: currentStatus || 'Present' }));
  };

  const handleCancelClick = (employeeId) => {
    setEditModes(prev => ({ ...prev, [employeeId]: false }));
  };

  const handleSaveAttendance = async (employeeId) => {
    try {
      if (!editValues[employeeId]) return;
      await attendanceAPI.markAttendance({
        employee_id: employeeId,
        status: editValues[employeeId],
        date: selectedDate
      });
      setEditModes(prev => ({ ...prev, [employeeId]: false }));
      
      const attRes = await attendanceAPI.getAttendances();
      setAttendances(attRes.data);
    } catch (err) {
      console.error("Error saving attendance:", err);
      alert('Failed to save attendance');
    }
  };

  const handleMarkAllPresent = async (e) => {
    const isChecked = e.target.checked;
    const targetStatus = isChecked ? 'Present' : 'Absent';
    
    if (!isChecked && !window.confirm(`Are you sure you want to mark ALL employees as Absent for ${selectedDate}?`)) {
      return;
    }

    try {
      const promises = employees.map(emp => {
        const current = getAttendanceStatus(emp.id);
        if (current !== targetStatus) {
          return attendanceAPI.markAttendance({
            employee_id: emp.id,
            status: targetStatus,
            date: selectedDate
          });
        }
        return Promise.resolve();
      });
      
      await Promise.all(promises);
      
      const attRes = await attendanceAPI.getAttendances();
      setAttendances(attRes.data);
    } catch (err) {
      console.error("Error updating all attendance:", err);
      alert('Failed to update all attendance');
    }
  };

  const handleEditGlobal = () => {
    const initialValues = {};
    employees.forEach(emp => {
      const status = getAttendanceStatus(emp.id);
      if (status) initialValues[emp.id] = status;
    });
    setEditValues(initialValues);
    setIsGlobalEdit(true);
  };

  const handleCancelGlobal = () => {
    setIsGlobalEdit(false);
    setEditValues({});
  };

  const handleSaveAll = async () => {
    try {
      const promises = Object.entries(editValues)
        .filter(([_, status]) => status)
        .map(([empId, status]) => {
          return attendanceAPI.markAttendance({
            employee_id: empId,
            status: status,
            date: selectedDate
          });
        });
      
      if (promises.length > 0) {
        await Promise.all(promises);
      }
      
      setIsGlobalEdit(false);
      setEditValues({});
      
      const attRes = await attendanceAPI.getAttendances();
      setAttendances(attRes.data);
    } catch (err) {
      console.error("Error saving all attendance:", err);
      alert('Failed to save all attendance');
    }
  };

  const getAttendanceStatus = (employeeId) => {
    const record = attendances.find(
      (a) => a.employee === employeeId && a.date === selectedDate
    );
    return record ? record.status : null;
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading attendance data...</div>;
  }

  const todayAttendances = attendances.filter(a => a.date === selectedDate);
  const presentCount = todayAttendances.filter(a => a.status === 'Present').length;
  const absentCount = todayAttendances.filter(a => a.status === 'Absent').length;

  return (
    <div className="animate-fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h1 className="page-title">Attendance Dashboard</h1>
          <p className="page-subtitle">Track and manage employee attendance</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', backgroundColor: '#f1f5f9', padding: '0.25rem', borderRadius: '8px' }}>
            <button 
              className={`btn ${viewMode === 'daily' ? 'btn-primary' : ''}`}
              style={{ padding: '0.4rem 1rem', border: 'none', background: viewMode === 'daily' ? 'var(--primary-color)' : 'transparent', color: viewMode === 'daily' ? 'white' : 'var(--text-light)', boxShadow: 'none' }}
              onClick={() => setViewMode('daily')}
            >
              Daily View
            </button>
            <button 
              className={`btn ${viewMode === 'monthly' ? 'btn-primary' : ''}`}
              style={{ padding: '0.4rem 1rem', border: 'none', background: viewMode === 'monthly' ? 'var(--primary-color)' : 'transparent', color: viewMode === 'monthly' ? 'white' : 'var(--text-light)', boxShadow: 'none' }}
              onClick={() => setViewMode('monthly')}
            >
              Monthly Report
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontWeight: '500', color: 'var(--text-dark)' }}>
              {viewMode === 'daily' ? 'Date:' : 'Month:'}
            </label>
            {viewMode === 'daily' ? (
              <input 
                type="date" 
                className="form-input" 
                value={selectedDate} 
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{ width: 'auto', marginBottom: 0 }}
              />
            ) : (
              <input 
                type="month" 
                className="form-input" 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                style={{ width: 'auto', marginBottom: 0 }}
              />
            )}
          </div>
        </div>
      </div>

      {viewMode === 'daily' ? (
        <>
          <div className="grid-3" style={{ marginBottom: '2rem' }}>
            <div className="stat-card">
              <div className="stat-icon primary">
                <FiClock />
          </div>
          <div className="stat-content">
            <p>Total Employees</p>
            <h3>{employees.length}</h3>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <FiCheckCircle />
          </div>
          <div className="stat-content">
            <p>Present Today</p>
            <h3>{presentCount}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
            <FiXCircle />
          </div>
          <div className="stat-content">
            <p>Absent Today</p>
            <h3>{absentCount}</h3>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>Mark Attendance: {selectedDate}</h3>
        {employees.length === 0 ? (
          <p style={{ color: 'var(--text-light)' }}>No employees found.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'space-between' }}>
                      <span>Actions</span>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', fontWeight: '500', cursor: 'pointer', backgroundColor: '#f1f5f9', padding: '0.3rem 0.5rem', borderRadius: '4px', color: '#334155' }}>
                        <input 
                          type="checkbox" 
                          checked={employees.length > 0 && employees.every(emp => getAttendanceStatus(emp.id) === 'Present')}
                          onChange={handleMarkAllPresent}
                        />
                        Present All
                      </label>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => {
                  const currentStatus = getAttendanceStatus(emp.id);
                  return (
                    <tr key={emp.id}>
                      <td style={{ fontWeight: '500' }}>{emp.name}</td>
                      <td>{emp.department}</td>
                      <td>
                        {currentStatus ? (
                          <span className={`badge`} style={{ 
                            backgroundColor: currentStatus === 'Present' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: currentStatus === 'Present' ? '#10b981' : '#ef4444'
                          }}>
                            {currentStatus}
                          </span>
                        ) : (
                          <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}>
                            Not Marked
                          </span>
                        )}
                      </td>
                      <td>
                        {(isGlobalEdit || editModes[emp.id]) ? (
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <button 
                              className="btn" 
                              style={{ 
                                padding: '0.3rem 0.6rem', 
                                backgroundColor: (editValues[emp.id] || currentStatus) === 'Present' ? '#10b981' : '#f1f5f9',
                                color: (editValues[emp.id] || currentStatus) === 'Present' ? 'white' : '#1e293b',
                                border: '1px solid #e2e8f0',
                                fontSize: '0.85rem',
                                borderRadius: '4px'
                              }}
                              onClick={() => setEditValues(prev => ({ ...prev, [emp.id]: 'Present' }))}
                            >
                              Present
                            </button>
                            <button 
                              className="btn" 
                              style={{ 
                                padding: '0.3rem 0.6rem', 
                                backgroundColor: (editValues[emp.id] || currentStatus) === 'Absent' ? '#ef4444' : '#f1f5f9',
                                color: (editValues[emp.id] || currentStatus) === 'Absent' ? 'white' : '#1e293b',
                                border: '1px solid #e2e8f0',
                                fontSize: '0.85rem',
                                borderRadius: '4px'
                              }}
                              onClick={() => setEditValues(prev => ({ ...prev, [emp.id]: 'Absent' }))}
                            >
                              Absent
                            </button>
                            
                            {!isGlobalEdit && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.5rem', borderLeft: '1px solid #cbd5e1', paddingLeft: '0.5rem' }}>
                                <button 
                                  className="btn" 
                                  style={{ padding: '0.3rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                                  onClick={() => handleSaveAttendance(emp.id)}
                                  title="Save"
                                >
                                  <FiSave size={16} />
                                </button>
                                <button 
                                  className="btn" 
                                  style={{ padding: '0.3rem', backgroundColor: '#e2e8f0', color: '#64748b', border: 'none', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                                  onClick={() => handleCancelClick(emp.id)}
                                  title="Cancel"
                                >
                                  <FiX size={16} />
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <span style={{ color: 'var(--text-light)', fontSize: '0.85rem', minWidth: '60px' }}>
                              {currentStatus ? 'Recorded' : 'Pending'}
                            </span>
                            <button 
                              style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.2rem', display: 'flex', alignItems: 'center' }}
                              onClick={() => handleEditClick(emp.id, currentStatus)}
                              title="Edit"
                            >
                              <FiEdit2 size={16} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Overall Static Bottom Right Layout */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
        {isGlobalEdit ? (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              className="btn"
              style={{ padding: '0.6rem 1.5rem', backgroundColor: '#fff', color: '#64748b', border: '1px solid #cbd5e1', borderRadius: '6px', fontWeight: 'bold' }}
              onClick={handleCancelGlobal}
            >
              Cancel Edit
            </button>
            <button 
              className="btn"
              style={{ padding: '0.6rem 2rem', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              onClick={handleSaveAll}
            >
              <FiSave /> Save All
            </button>
          </div>
        ) : (
          <button 
            className="btn"
            style={{ padding: '0.6rem 2rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            onClick={handleEditGlobal}
          >
            <FiEdit2 /> Edit Overall
          </button>
        )}
      </div>
      </>
      ) : (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>Monthly Report: {new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
          {employees.length === 0 ? (
            <p style={{ color: 'var(--text-light)' }}>No employees found.</p>
          ) : (
            <div className="table-container" style={{ overflowX: 'auto' }}>
              <table style={{ minWidth: 'max-content', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ position: 'sticky', left: 0, backgroundColor: '#f8fafc', zIndex: 1, borderRight: '1px solid #e2e8f0' }}>Employee Name</th>
                    {Array.from({ length: new Date(selectedMonth.split('-')[0], selectedMonth.split('-')[1], 0).getDate() }, (_, i) => i + 1).map(day => (
                      <th key={day} style={{ textAlign: 'center', padding: '0.5rem', width: '30px' }}>{day}</th>
                    ))}
                    <th style={{ textAlign: 'center', borderLeft: '1px solid #e2e8f0', backgroundColor: '#f8fafc', position: 'sticky', right: 0 }}>Total Present</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(emp => {
                    let totalPresent = 0;
                    const daysInMonth = new Date(selectedMonth.split('-')[0], selectedMonth.split('-')[1], 0).getDate();
                    
                    return (
                      <tr key={emp.id}>
                        <td style={{ position: 'sticky', left: 0, backgroundColor: '#ffffff', fontWeight: '500', borderRight: '1px solid #e2e8f0' }}>{emp.name}</td>
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                          const dateStr = `${selectedMonth}-${String(day).padStart(2, '0')}`;
                          const att = attendances.find(a => a.employee === emp.id && a.date === dateStr);
                          if (att?.status === 'Present') totalPresent++;
                          
                          return (
                            <td key={day} style={{ textAlign: 'center', padding: '0.2rem', borderBottom: '1px solid #e2e8f0' }}>
                              {att?.status === 'Present' ? (
                                 <span style={{ color: '#10b981', fontWeight: 'bold' }}>P</span>
                              ) : att?.status === 'Absent' ? (
                                 <span style={{ color: '#ef4444', fontWeight: 'bold' }}>A</span>
                              ) : (
                                 <span style={{ color: '#cbd5e1' }}>-</span>
                              )}
                            </td>
                          );
                        })}
                        <td style={{ textAlign: 'center', fontWeight: 'bold', backgroundColor: '#f8fafc', borderLeft: '1px solid #e2e8f0', position: 'sticky', right: 0 }}>{totalPresent}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default AttendanceDashboard;
