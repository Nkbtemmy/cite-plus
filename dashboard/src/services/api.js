import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dashboard_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect if we had a stored token (expired session).
      // Do NOT redirect during login itself — let the error propagate to the form.
      const hadToken = !!localStorage.getItem('dashboard_token');
      localStorage.removeItem('dashboard_token');
      localStorage.removeItem('dashboard_user');
      if (hadToken) {
        window.location.href = '/dashboard/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (email, password) => {
    const res = await api.post('/user/login', { email, password });
    const { token, user } = res.data;
    if (token) {
      localStorage.setItem('dashboard_token', token);
      localStorage.setItem('dashboard_user', JSON.stringify(user));
    }
    return res.data;
  },
  logout: () => {
    localStorage.removeItem('dashboard_token');
    localStorage.removeItem('dashboard_user');
    // Full page reload so all React state is cleared cleanly
    window.location.href = '/dashboard/login';
  },
  getCurrentUser: () => {
    try {
      const u = localStorage.getItem('dashboard_user');
      return u ? JSON.parse(u) : null;
    } catch (_) { return null; }
  },
  isAuthenticated: () => !!localStorage.getItem('dashboard_token'),
  isAdmin: () => {
    try {
      const u = JSON.parse(localStorage.getItem('dashboard_user') || '{}');
      return u.role === 'ADMIN';
    } catch (_) { return false; }
  },
  isPlanner: () => {
    try {
      const u = JSON.parse(localStorage.getItem('dashboard_user') || '{}');
      return u.role === 'PLANNER' || u.role === 'ADMIN';
    } catch (_) { return false; }
  },
};

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserRole: (userId, role) => api.patch(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  updateBookingStatus: (bookingId, status) => api.patch(`/admin/bookings/${bookingId}/status`, { status }),
  getAllItineraries: (params) => api.get('/admin/itineraries', { params }),
  publishItinerary: (id) => api.patch(`/admin/itineraries/${id}/publish`),
  archiveItinerary: (id) => api.patch(`/admin/itineraries/${id}/archive`),
  getPlannerApplications: (params) => api.get('/admin/planner-applications', { params }),
  approvePlannerApplication: (id) => api.patch(`/admin/planner-applications/${id}/approve`),
  rejectPlannerApplication: (id, reviewNotes) => api.patch(`/admin/planner-applications/${id}/reject`, { reviewNotes }),
};

export const itineraryService = {
  getAll: (params) => api.get('/itineraries', { params }),
  getOne: (id) => api.get(`/itineraries/${id}`),
  create: (data) => api.post('/itineraries', data),
  update: (id, data) => api.patch(`/itineraries/${id}`, data),
  delete: (id) => api.delete(`/itineraries/${id}`),
  addReview: (id, data) => api.post(`/itineraries/${id}/reviews`, data),
};

export const bookingService = {
  getMyBookings: () => api.get('/bookings/my'),
  cancelBooking: (id) => api.delete(`/bookings/${id}/cancel`),
};

export default api;
