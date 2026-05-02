/**
 * useOtp.js — Custom hook for OTP modal state management.
 * Usage:
 *   const { otpOpen, otpTarget, openOtp, closeOtp, handleSend, handleVerify } = useOtp('login');
 */
import { useState, useCallback } from 'react';
import { sendOtp, verifyOtp } from '../services/otpService';

const useOtp = (type = 'login') => {
  const [otpOpen, setOtpOpen]     = useState(false);
  const [otpTarget, setOtpTarget] = useState('');

  const openOtp  = useCallback(target => { setOtpTarget(target); setOtpOpen(true); }, []);
  const closeOtp = useCallback(() => setOtpOpen(false), []);

  const handleSend = useCallback(async () => {
    await sendOtp({ target: otpTarget, type });
  }, [otpTarget, type]);

  const handleVerify = useCallback(async code => {
    return await verifyOtp({ target: otpTarget, code });
  }, [otpTarget]);

  return { otpOpen, otpTarget, openOtp, closeOtp, handleSend, handleVerify };
};

export default useOtp;
