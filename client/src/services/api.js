import axios from 'axios';

// Get base URL from environment
let API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Fail-safe: Ensure the API_URL contains the /api path suffix
if (API_URL && !API_URL.includes('/api')) {
  // Strip trailing slash if present before appending /api
  API_URL = API_URL.replace(/\/$/, '') + '/api';
}

// Ensure the baseURL ends with a slash so relative paths combine correctly
const baseURL = API_URL.endsWith('/') ? API_URL : API_URL + '/';

const api = axios.create({
  baseURL: baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT from localStorage automatically and normalize relative paths
api.interceptors.request.use(
  (config) => {
    // Strip leading slash from requested URL to ensure it resolves relative to baseURL
    if (config.url && config.url.startsWith('/')) {
      config.url = config.url.substring(1);
    }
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

// Response interceptor to handle token expiration/unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('Unauthorized. Logging out...');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login if window is available
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
