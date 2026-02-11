// Runtime Configuration
// This file is loaded BEFORE React app starts
// Set your production API URL here (will be read by src/config/api.ts)

window.ENV = {
  // Local development - using local backend
  REACT_APP_API_URL: 'http://localhost:5000/api'
  
  // For production, change to:
  // REACT_APP_API_URL: 'https://api.fami.live/api'
};
