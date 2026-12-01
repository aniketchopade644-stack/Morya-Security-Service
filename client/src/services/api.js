import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('morya_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if session expired or invalid (do not wipe session on password confirmation mismatch)
      const currentPath = window.location.pathname;
      const errorCode = error.response?.data?.code;
      if (
        !currentPath.includes('/login') &&
        !currentPath.includes('/register') &&
        errorCode !== 'INVALID_PASSWORD'
      ) {
        localStorage.removeItem('morya_token');
        localStorage.removeItem('morya_user');
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  adminLogin: (data) => api.post('/auth/admin-login', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  getMe: () => api.get('/auth/me')
};

// User endpoints
export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data)
};

// Services endpoints
export const serviceApi = {
  getAll: (all = false) => api.get(`/services${all ? '?all=true' : ''}`),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`)
};

// Requests endpoints
export const requestService = {
  create: (data) => api.post('/requests', data),
  getMyRequests: () => api.get('/requests/my', { params: { _t: Date.now() } }),
  getById: (id) => api.get(`/requests/${id}`, { params: { _t: Date.now() } })
};

// Estimates endpoints
export const estimateService = {
  create: (data) => api.post('/estimates', data),
  getMyEstimates: () => api.get('/estimates/my', { params: { _t: Date.now() } }),
  getById: (id) => api.get(`/estimates/${id}`, { params: { _t: Date.now() } }),
  accept: (id) => api.patch(`/estimates/${id}/accept`),
  reject: (id, reason) => api.patch(`/estimates/${id}/reject`, { reason })
};

// Payments endpoints
export const paymentService = {
  initiate: (requestId) => api.post('/payments/initiate', { requestId }),
  confirmIntent: (data) => api.post('/payments/confirm-intent', data),
  createOrder: (requestId, paymentMethod) => api.post('/payments/initiate', { requestId }),
  verifyPayment: (id, data) => api.patch(`/payments/${id}/verify`, data),
  recordFailure: (paymentRecordId, reason) => api.post('/payments/fail', { paymentRecordId, reason }),
  getMyPayments: (params) => api.get('/payments/my', { params }),
  getById: (id) => api.get(`/payments/${id}`),
  getIntegrationStatus: () => api.get('/payments/integration-status')
};

// Admin endpoints
export const adminService = {
  getDashboard: () => api.get('/admin/dashboard', { params: { _t: Date.now() } }),
  getRequests: (params) => api.get('/admin/requests', { params: { ...params, _t: Date.now() } }),
  getRequestById: (id) => api.get(`/admin/requests/${id}`, { params: { _t: Date.now() } }),
  updateRequestStatus: (id, data) => api.patch(`/admin/requests/${id}/status`, data),
  getPayments: (params) => api.get('/admin/payments', { params }),
  updatePaymentStatus: (id, data) => api.patch(`/admin/payments/${id}/status`, data),
  getUsers: () => api.get('/admin/users'),
  getReports: () => api.get('/admin/reports')
};

// Admin email change workflow endpoints
export const adminEmailService = {
  getStatus: () => api.get('/admin/email-change/status', { params: { _t: Date.now() } }),
  requestChange: (data) => api.post('/admin/email-change/request', data),
  cancelPending: () => api.delete('/admin/email-change/pending'),
  verifyToken: (token) => api.post('/admin/email-change/verify', { token })
};

// Notifications endpoints
export const notificationService = {
  getAll: () => api.get('/notifications'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  registerFcmToken: (token, deviceType) => api.post('/notifications/register-token', { token, deviceType }),
  unregisterFcmToken: (token) => api.post('/notifications/unregister-token', { token }),
  getFirebaseConfig: () => api.get('/notifications/firebase-config'),
  testPush: () => api.post('/notifications/test-push'),
  submitInquiry: (data) => api.post('/notifications/inquiry', data)
};

export default api;
