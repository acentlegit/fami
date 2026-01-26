/**
 * Get the base URL for serving uploaded files
 * This ensures consistent URL generation across all routes
 */
function getBaseUrl() {
  // Priority 1: Explicit BASE_URL or API_URL from environment
  if (process.env.BASE_URL) {
    return process.env.BASE_URL.replace(/\/$/, ''); // Remove trailing slash
  }
  
  if (process.env.API_URL) {
    // Remove /api if present, we just want the base URL
    return process.env.API_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');
  }
  
  // Priority 2: Check NODE_ENV
  if (process.env.NODE_ENV === 'production') {
    // Production: Use EC2 IP or domain
    return process.env.EC2_IP 
      ? `http://${process.env.EC2_IP}:5000`
      : 'http://34.229.219.184:5000';
  }
  
  // Priority 3: Development - warn and use production URL as fallback
  // Don't use localhost as it breaks in production
  console.warn('⚠️  BASE_URL or API_URL not set. Please set BASE_URL in .env file.');
  console.warn('⚠️  For production, set: BASE_URL=http://34.229.219.184:5000');
  console.warn('⚠️  For development, set: BASE_URL=http://localhost:5000');
  
  // Return production URL as safe fallback (better than localhost)
  return 'http://34.229.219.184:5000';
}

module.exports = getBaseUrl;
