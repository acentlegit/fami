import axios from 'axios';

// Get API URL from runtime config (for production) or environment variable (for development)
export const getApiUrl = () => {
  // Production backend URLs
  const PRODUCTION_API_URL_HTTP = 'http://100.31.88.16:5000/api';
  const PRODUCTION_API_URL_HTTPS = 'https://api.fami.live/api'; // Use API subdomain if available
  
  // Check if running in browser
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    const isHTTPS = protocol === 'https:';
    
    // PRIORITY 1: If running on localhost, detect which port to use
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      const port = window.location.port;
      // If frontend is on port 3001 (Docker), use backend on port 5001
      if (port === '3001') {
        return 'http://localhost:5001/api';
      }
      // Otherwise use port 5000 (local development)
      return 'http://localhost:5000/api';
    }
    
    // PRIORITY 2: Check if config.js set the URL (for custom configurations)
    if ((window as any).REACT_APP_API_URL) {
      const configUrl = (window as any).REACT_APP_API_URL;
      // If config.js provides a relative URL, make it absolute based on current protocol
      if (configUrl.startsWith('/')) {
        return `${protocol}//${hostname}${configUrl}`;
      }
      return configUrl;
    }
    
    // PRIORITY 3: If on fami.live domain (HTTPS), use HTTPS API
    if (hostname.includes('fami.live')) {
      // Try HTTPS API subdomain first, fallback to HTTP if not available
      return PRODUCTION_API_URL_HTTPS;
    }
    
    // PRIORITY 4: Check if we're on S3 (production) - use production API
    if (hostname.includes('s3-website') || hostname.includes('amazonaws.com')) {
      // If frontend is on HTTPS (CloudFront), use HTTPS API
      if (isHTTPS) {
        return PRODUCTION_API_URL_HTTPS;
      }
      return PRODUCTION_API_URL_HTTP;
    }
    
    // PRIORITY 5: If frontend is on HTTPS, use HTTPS API to avoid mixed content
    if (isHTTPS) {
      return PRODUCTION_API_URL_HTTPS;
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
    // Debug log (always log in production to help troubleshoot)
    console.log('API Request to:', config.baseURL + (config.url || ''));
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
