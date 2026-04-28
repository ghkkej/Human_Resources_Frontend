import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';
import { FiPlus, FiBriefcase, FiEdit2, FiTrash2, FiX, FiCalendar, FiFileText } from 'react-icons/fi';

const EmployeeDetails = () => {
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    experience: '',
    department: '',
    previous_company: '',
    skills: '',
    requested_salary: '',
    joining_date: new Date().toISOString().split('T')[0],
    personal_details: ''
  });

  const fetchEmployees = () => {
    employeeAPI.getEmployees()
      .then(res => setEmployees(res.data))
      .catch(err => console.error("Error fetching employees", err));
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      employeeAPI.updateEmployee(editingId, formData)
        .then(res => {
          alert("Employee updated successfully!");
          resetForm();
          fetchEmployees();
        })
        .catch(err => {
          alert("Error updating employee.");
          console.error(err);
        });
    } else {
      employeeAPI.createEmployee(formData)
        .then(res => {
          alert("Employee added successfully! Roles and Salary auto-calculated.");
          resetForm();
          fetchEmployees();
        })
        .catch(err => {
          alert("Error adding employee: backend may be offline.");
          console.error(err);
        });
    }
  };

  const resetForm = () => {
    setFormData({ name: '', experience: '', department: '', previous_company: '', skills: '', requested_salary: '', joining_date: new Date().toISOString().split('T')[0], personal_details: '' });
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (emp) => {
    setFormData({
      name: emp.name,
      experience: emp.experience,
      department: emp.department || '',
      previous_company: emp.previous_company || '',
      skills: emp.skills,
      requested_salary: emp.requested_salary || emp.assigned_salary || '',
      joining_date: emp.joining_date || new Date().toISOString().split('T')[0],
      personal_details: emp.personal_details || ''
    });
    setEditingId(emp.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if(window.confirm('Delete this employee?')) {
      employeeAPI.deleteEmployee(id)
        .then(() => {
          fetchEmployees();
        })
        .catch(err => {
          console.error("Error deleting", err);
          alert("Failed to delete employee");
        });
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Employee Details</h1>
          <p className="page-subtitle">Manage HR records and personnel data</p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          if (showForm) {
            resetForm();
          } else {
            setShowForm(true);
          }
        }}>
          <FiPlus /> {showForm ? 'Cancel' : 'Add Employee'}
        </button>
      </div>

      {showForm && (
        <div className="card animate-fade-in">
          <h3 className="card-title">{editingId ? 'Edit Employee' : 'Add New Employee'}</h3>
          <form onSubmit={handleSubmit} className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" name="name" className="form-input" required value={formData.name} onChange={handleChange} />
            </div>
            
            <div className="form-group">
              <label className="form-label">Experience (Years)</label>
              <input type="number" step="0.1" name="experience" className="form-input" required value={formData.experience} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <select name="department" className="form-select" required value={formData.department} onChange={handleChange}>
                <option value="">Select Department...</option>
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
                <option value="Arts&Science">Arts&Science</option>
                <option value="Accounting">Accounting</option>

              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Previous Company</label>
              <input type="text" name="previous_company" className="form-input" value={formData.previous_company} onChange={handleChange} />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Skills (Comma separated)</label>
              <input type="text" name="skills" className="form-input" placeholder="e.g. React, Django, Python" required value={formData.skills} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Requested Salary</label>
              <input type="number" name="requested_salary" className="form-input" required value={formData.requested_salary} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Joining Date</label>
              <input type="date" name="joining_date" className="form-input" required value={formData.joining_date} onChange={handleChange} />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Personal Details / Address</label>
              <textarea name="personal_details" className="form-input" rows="3" value={formData.personal_details} onChange={handleChange}></textarea>
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <button type="submit" className="btn btn-primary">{editingId ? 'Update Employee' : 'Save Employee Record'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <h3 className="card-title">Current Employees</h3>
        {employees.length === 0 ? (
          <p style={{ color: 'var(--text-light)' }}>No employees to display. Start by adding one!</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Experience</th>
                  <th>Skills</th>
                  <th>Assigned Role</th>
                  <th>Assigned Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <strong 
                        style={{ color: 'var(--primary-color)', cursor: 'pointer', textDecoration: 'underline' }} 
                        onClick={() => setSelectedEmployee(emp)}
                        title="Click to view details"
                      >
                        {emp.name}
                      </strong>
                    </td>
                    <td>{emp.experience} Yrs</td>
                    <td><span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}>{emp.skills}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)' }}>
                        <FiBriefcase /> {emp.assigned_role}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--secondary-color)', fontWeight: '600' }}>
                        <span style={{ fontSize: '1.1em', fontWeight: 'bold' }}>₹</span> {emp.assigned_salary}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-sm btn-secondary" title="Edit" onClick={() => handleEdit(emp)}>
                          <FiEdit2 />
                        </button>
                        <button className="btn btn-sm" style={{ backgroundColor: 'var(--danger-color)', color: 'white' }} title="Delete" onClick={() => handleDelete(emp.id)}>
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedEmployee && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }} onClick={() => setSelectedEmployee(null)}>
          <div className="card animate-fade-in" style={{ maxWidth: '500px', width: '100%', padding: '2rem', position: 'relative' }} onClick={e => e.stopPropagation()}>
            <button 
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--text-light)' }} 
              onClick={() => setSelectedEmployee(null)}
            >
              <FiX />
            </button>
            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', color: 'var(--text-dark)' }}>Employee Details: {selectedEmployee.name}</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><FiBriefcase /> Department</p>
                <p style={{ fontWeight: '500' }}>{selectedEmployee.department}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><FiCalendar /> Joining Date</p>
                <p style={{ fontWeight: '500' }}>{selectedEmployee.joining_date || 'N/A'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.2rem' }}>Calculated Salary</p>
                <p style={{ fontWeight: '600', color: 'var(--secondary-color)' }}>₹{selectedEmployee.assigned_salary || 'N/A'}</p>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><FiFileText /> Personal Details</p>
                <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', minHeight: '60px' }}>
                  {selectedEmployee.personal_details || 'No personal details provided.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDetails;
