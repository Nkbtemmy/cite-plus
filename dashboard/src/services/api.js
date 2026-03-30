import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for API calls
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const activityService = {
  getAll: async (params) => {
    const response = await api.get('/activities', { params });
    return response.data;
  },
  getOne: async (id) => {
    const response = await api.get(`/activities/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/activities', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.patch(`/activities/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/activities/${id}`);
    return response.data;
  },
  getSubscribers: async (id) => {
    const response = await api.get(`/activities/${id}/subscribers`);
    return response.data;
  },
  getTypes: async () => {
    const response = await api.get('/activities/types');
    return response.data;
  },
};

export default api;
