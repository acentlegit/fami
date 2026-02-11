import axios from 'axios';

/**
 * Clean API Configuration
 * 
 * GOLDEN RULE: Frontend NEVER guesses backend URLs
 * It ONLY reads runtime config from window.ENV or falls back to localhost
 */

// Get API URL from runtime config (set by config.js in production)
export const getApiUrl = (): string => {
  // Production: Read from window.ENV (set by public/config.js)
  if (typeof window !== 'undefined' && (window as any).ENV?.REACT_APP_API_URL) {
    return (window as any).ENV.REACT_APP_API_URL;
  }
  
  // Development: Use environment variable or localhost
  return process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
};

// Export for components that need direct URL access
export const API_URL = getApiUrl();

// Create axios instance
const api = axios.create({
  headers: {
    'Content-Type': 'application/json'
  }
});

// Set baseURL on each request (allows runtime config changes)
api.interceptors.request.use(
  (config) => {
    config.baseURL = getApiUrl();
    
    // Add auth token if available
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Auto-logout on 401
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
