import axios from 'axios';

// Get API URL from runtime config (for production) or environment variable (for development)
export const getApiUrl = () => {
  // Production backend URL (fallback if config.js not loaded)
  const PRODUCTION_API_URL = 'http://34.229.219.184:5000/api';
  
  // Check if running in browser
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    // PRIORITY 1: If running on localhost, ALWAYS use localhost API (override config.js)
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000/api';
    }
    
    // PRIORITY 2: Check if we're on S3 (production) - use production API
    if (hostname.includes('s3-website') || hostname.includes('amazonaws.com')) {
      return PRODUCTION_API_URL;
    }
    
    // PRIORITY 3: Check if config.js set the URL (for other production environments)
    if ((window as any).REACT_APP_API_URL) {
      return (window as any).REACT_APP_API_URL;
    }
  }
  
  // Development: use environment variable or localhost
  return process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
};

// Get API URL dynamically (not at module load time)
const getBaseURL = () => {
  return getApiUrl();
};

const api = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json'
  }
});

// Override baseURL for each request to ensure we get the latest config
api.interceptors.request.use(
  (config) => {
    // Get fresh API URL on each request
    const apiUrl = getApiUrl();
    if (apiUrl) {
      config.baseURL = apiUrl;
    }
    // Debug log (remove in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('API Request to:', config.baseURL + (config.url || ''));
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add token to requests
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Export API_URL constant for direct use in components
export const API_URL = getApiUrl();

export default api;
