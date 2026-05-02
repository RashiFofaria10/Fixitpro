/**
 * otpService.js
 * Handles OTP send/verify API calls.
 * DEMO_MODE=true  → use code 123456, no backend needed
 * DEMO_MODE=false → calls /api/otp/send and /api/otp/verify
 */
import axios from 'axios';

const DEMO_MODE = true;     // ← Set false when backend OTP is live
const DEMO_OTP  = '123456'; // ← Demo code (shown in browser console)

export const sendOtp = async ({ target, type = 'login' }) => {
  if (!target) throw new Error('Phone number or email is required');
  if (DEMO_MODE) {
    console.info(`[OTP DEMO] Code for ${target}: ${DEMO_OTP}`);
    await new Promise(r => setTimeout(r, 700));
    return { success: true };
  }
  try {
    const res = await axios.post('/api/otp/send', { target, type });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || 'Failed to send OTP');
  }
};

export const verifyOtp = async ({ target, code }) => {
  if (!code || code.length !== 6) throw new Error('Enter a valid 6-digit OTP');
  if (DEMO_MODE) {
    await new Promise(r => setTimeout(r, 500));
    if (code === DEMO_OTP) return { success: true, token: `demo_${Date.now()}` };
    throw new Error('Invalid OTP. (Demo mode: use 123456)');
  }
  try {
    const res = await axios.post('/api/otp/verify', { target, code });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || 'Invalid OTP');
  }
};
