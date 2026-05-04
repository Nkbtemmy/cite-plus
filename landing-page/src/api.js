import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('citeplus_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('citeplus_token');
      localStorage.removeItem('citeplus_user');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (data) => api.post('/user/signup', data),
  login: (data) => api.post('/user/login', data),
  logout: () => api.post('/user/logout'),
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.patch('/user/profile', data),
  forgotPassword: (email) => api.post('/user/forgot-password', { email }),
  resendVerification: (email) => api.post('/user/resend-verification', { email }),
  verifyEmail: (token) => api.get(`/user/verify-email/${encodeURIComponent(token)}`),
  resetPassword: (token, password, confirmPassword) =>
    api.put(`/user/reset-password/${encodeURIComponent(token)}`, { password, confirmPassword }),
};

export const itineraryAPI = {
  getPublic: (params) => api.get('/itineraries/public', { params }),
  getPublicOne: (id) => api.get(`/itineraries/public/${id}`),
  create: (data) => api.post('/itineraries', data),
  getAll: (params) => api.get('/itineraries', { params }),
  getOne: (id) => api.get(`/itineraries/${id}`),
  update: (id, data) => api.patch(`/itineraries/${id}`, data),
  delete: (id) => api.delete(`/itineraries/${id}`),
  addReview: (id, data) => api.post(`/itineraries/${id}/reviews`, data),
};

export const bookingAPI = {
  book: (itineraryId, data) => api.post(`/itineraries/${itineraryId}/book`, data),
  getMyBookings: () => api.get('/bookings/my'),
  cancelBooking: (bookingId) => api.delete(`/bookings/${bookingId}/cancel`),
};

export const plannerAPI = {
  submitApplication: (data) => api.post('/planner/apply', data),
  getMyApplication: () => api.get('/planner/my-application'),
};

export default api;
