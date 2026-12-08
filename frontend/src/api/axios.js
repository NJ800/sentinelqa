import axios from 'axios';

const api = axios.create({
  // Set VITE_API_URL in the hosting provider (e.g. Vercel) to the deployed backend URL
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sentinel_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 from the login call is just a wrong password: let the page show the
    // error instead of reloading /login and wiping it.
    const isLoginCall = error.config?.url?.includes('/api/auth/login');
    if (error.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem('sentinel_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
