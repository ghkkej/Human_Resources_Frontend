import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/', // Django backend URL
});

export const employeeAPI = {
  getEmployees: () => api.get('employees/'),
  createEmployee: (data) => api.post('employees/', data),
  updateEmployee: (id, data) => api.patch(`employees/${id}/`, data),
  deleteEmployee: (id) => api.delete(`employees/${id}/`),
};

export const interviewAPI = {
  getInterviews: () => api.get('interviews/'),
  createInterview: (data) => api.post('interviews/', data),
  updateStatus: (id, status) => api.patch(`interviews/${id}/`, { status }),
  deleteInterview: (id) => api.delete(`interviews/${id}/`),
  sendBulkEmail: (data) => api.post('interviews/bulk-email/', data),
  sendEmail: (id) => api.post(`interviews/${id}/send-email/`),
};

export const attendanceAPI = {
  getAttendances: () => api.get('attendances/'),
  markAttendance: (data) => api.post('attendance/mark/', data),
};

export const authAPI = {
  login: (data) => api.post('login/', data),
};

export default api;
