import React, { useState, useEffect } from 'react';
import { interviewAPI } from '../services/api';
import { FiPlus, FiCalendar, FiClock, FiCheckCircle } from 'react-icons/fi';

const InterviewManagement = () => {
  const [interviews, setInterviews] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    candidate_name: '',
    candidate_email: '',
    associated_role: '',
    slot_time: '',
    venue: '',
    description: ''
  });
  const [successPopup, setSuccessPopup] = useState(false);
  const [selectedInterviews, setSelectedInterviews] = useState([]);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailData, setEmailData] = useState({
    subject: 'Interview Update for {role}',
    body: 'Hi {name},\n\nWe wanted to reach out regarding your interview for the {role} position.\n\nStatus: {status}\nDate: {date}\nTime: {time}\nVenue: {venue}\n\nBest Regards,\nHR Team'
  });

  const fetchInterviews = () => {
    interviewAPI.getInterviews()
      .then(res => setInterviews(res.data))
      .catch(err => console.error("Error fetching interviews", err));
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    interviewAPI.createInterview(formData)
      .then(res => {
        setSuccessPopup(true);
        setFormData({ candidate_name: '', candidate_email: '', associated_role: '', slot_time: '', venue: '', description: '' });
        setShowForm(false);
        fetchInterviews();
      })
      .catch(err => {
        alert("Error scheduling interview.");
        console.error(err);
      });
  };

  const handleStatusChange = (id, newStatus) => {
    interviewAPI.updateStatus(id, newStatus)
      .then(() => fetchInterviews())
      .catch(err => console.error("Failed to update status", err));
  };

  const handleCancelInterview = (id) => {
    if (window.confirm("Are you sure you want to cancel this interview?")) {
      interviewAPI.deleteInterview(id)
        .then(() => {
          fetchInterviews();
        })
        .catch(err => console.error("Failed to cancel interview", err));
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedInterviews(interviews.map(i => i.id));
    } else {
      setSelectedInterviews([]);
    }
  };

  const handleSelectOne = (e, id) => {
    if (e.target.checked) {
      setSelectedInterviews([...selectedInterviews, id]);
    } else {
      setSelectedInterviews(selectedInterviews.filter(i => i !== id));
    }
  };

  const handleEmailChange = (e) => {
    setEmailData({ ...emailData, [e.target.name]: e.target.value });
  };

  const handleSendBulkEmail = (e) => {
    e.preventDefault();
    if (selectedInterviews.length === 0) return;
    
    interviewAPI.sendBulkEmail({
      interview_ids: selectedInterviews,
      subject_template: emailData.subject,
      body_template: emailData.body
    })
    .then(res => {
      setShowEmailModal(false);
      setSelectedInterviews([]);
      alert("Emails sent successfully!");
    })
    .catch(err => {
      console.error(err);
      alert("Failed to send emails.");
    });
  };

  const handleSendEmail = (id) => {
    interviewAPI.sendEmail(id)
      .then(res => alert("Email sent successfully in real-time!"))
      .catch(err => alert("Failed to send email in real-time."));
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Interview Management</h1>
          <p className="page-subtitle">Schedule and track candidate interviews</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {selectedInterviews.length > 0 && (
            <button className="btn btn-secondary" onClick={() => setShowEmailModal(true)} style={{ background: '#10b981' }}>
              Bulk Email ({selectedInterviews.length})
            </button>
          )}
          <button className="btn btn-secondary" onClick={() => setShowForm(!showForm)}>
            <FiCalendar /> {showForm ? 'Cancel' : 'Schedule Interview'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card animate-fade-in">
          <h3 className="card-title">Schedule New Interview</h3>
          <form onSubmit={handleSubmit} className="grid-2">
            <div className="form-group">
              <label className="form-label">Candidate Name</label>
              <input type="text" name="candidate_name" className="form-input" required value={formData.candidate_name} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Candidate Email</label>
              <input type="email" name="candidate_email" className="form-input" required value={formData.candidate_email} onChange={handleChange} placeholder="candidate@example.com" />
            </div>

            <div className="form-group">
              <label className="form-label">Associated Role</label>
              <input type="text" name="associated_role" className="form-input" required value={formData.associated_role} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Slot Time</label>
              <input type="datetime-local" name="slot_time" className="form-input" required value={formData.slot_time} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Venue</label>
              <input type="text" name="venue" className="form-input" required value={formData.venue} onChange={handleChange} placeholder="e.g., Office Room 1 / Zoom Link" />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Short Description</label>
              <textarea name="description" className="form-input" required value={formData.description} onChange={handleChange} rows="3" placeholder="Description about the interview..." />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>Confirm Schedule</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <h3 className="card-title">Scheduled Interviews</h3>
        {interviews.length === 0 ? (
          <p style={{ color: 'var(--text-light)' }}>No interviews scheduled at the moment.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll} 
                      checked={interviews.length > 0 && selectedInterviews.length === interviews.length}
                    />
                  </th>
                  <th>Candidate</th>
                  <th>Role</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {interviews.map(int => (
                  <tr key={int.id}>
                    <td>
                      <input 
                        type="checkbox" 
                        onChange={(e) => handleSelectOne(e, int.id)}
                        checked={selectedInterviews.includes(int.id)}
                      />
                    </td>
                    <td><strong>{int.candidate_name}</strong></td>
                    <td>{int.associated_role}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-light)' }}>
                        <FiClock /> {new Date(int.slot_time).toLocaleString()}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${int.status.toLowerCase()}`}>
                        {int.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <select 
                          className="form-select" 
                          style={{ padding: '0.4rem', fontSize: '0.875rem', width: 'auto' }}
                          value={int.status}
                          onChange={(e) => handleStatusChange(int.id, e.target.value)}
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Selected">Selected</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                        <button 
                          onClick={() => handleCancelInterview(int.id)}
                          className="btn" 
                          style={{ padding: '0.4rem 0.8rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                          title="Cancel Interview"
                        >
                          Cancel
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

      {successPopup && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div className="card animate-fade-in" style={{ width: '400px', maxWidth: '90%', textAlign: 'center', padding: '2rem' }}>
            <FiCheckCircle style={{ fontSize: '4rem', color: '#10b981', marginBottom: '1rem' }} />
            <h3 className="card-title" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Success!</h3>
            <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              The interview has been scheduled successfully. An automatic email notification has been sent to the candidate.
            </p>
            <button 
              className="btn btn-secondary" 
              onClick={() => setSuccessPopup(false)}
              style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {showEmailModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div className="card animate-fade-in" style={{ width: '500px', maxWidth: '90%', padding: '2rem' }}>
            <h3 className="card-title">Bulk Email Candidates</h3>
            <p style={{ color: 'var(--text-light)', marginBottom: '1.2rem', lineHeight: '1.5' }}>
              Sending to <strong>{selectedInterviews.length}</strong> selected candidate(s).
              <br/>
              <small style={{ color: 'var(--primary-color)' }}>Variables: {'{name}, {email}, {role}, {date}, {time}, {venue}, {status}'}</small>
            </p>
            <form onSubmit={handleSendBulkEmail}>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input 
                  type="text" 
                  name="subject" 
                  className="form-input" 
                  value={emailData.subject} 
                  onChange={handleEmailChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Body Template</label>
                <textarea 
                  name="body" 
                  className="form-input" 
                  rows="8" 
                  value={emailData.body} 
                  onChange={handleEmailChange} 
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-secondary" style={{ flex: 1 }}>Send Emails</button>
                <button type="button" className="btn" onClick={() => setShowEmailModal(false)} style={{ flex: 1, background: '#e5e7eb', color: '#374151', border: 'none' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewManagement;
