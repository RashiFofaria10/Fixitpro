/**
 * src/services/axiosConfig.js
 *
 * Import this ONCE at the top of src/index.js:
 *   import './services/axiosConfig';
 *
 * After that, every axios request automatically sends
 * the JWT token in the Authorization header.
 * This is why MyBookings was showing demo data —
 * the token wasn't being sent so the backend rejected
 * the request and the catch() block returned DEMO_BOOKINGS.
 */

import axios from 'axios';

// Auto-attach JWT token to every request
axios.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Auto-handle 401 (token expired) → redirect to login
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
