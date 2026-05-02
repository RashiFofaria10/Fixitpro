import React, { useState, useEffect, useRef } from 'react';

/**
 * OtpModal — Reusable OTP verification overlay.
 * Styled with same CSS variables as the rest of FixItPro.
 * Does NOT change any page UI — it floats above everything.
 */
const OtpModal = ({ isOpen, onClose, onVerified, target = '', onSendOtp, onVerifyOtp, title = 'Verify Your Identity' }) => {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [sent, setSent] = useState(false);
  const inputsRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isOpen && !sent) triggerSend();
    if (!isOpen) reset();
  }, [isOpen]);

  const startTimer = () => {
    setResendTimer(30); setCanResend(false);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); setCanResend(true); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const triggerSend = async () => {
    setError('');
    try { await onSendOtp(); setSent(true); startTimer(); }
    catch (e) { setError(e?.message || 'Failed to send OTP. Try again.'); }
  };

  const reset = () => {
    setDigits(['', '', '', '', '', '']); setError(''); setLoading(false);
    setSent(false); setCanResend(false); clearInterval(timerRef.current);
  };

  const handleDigit = (val, idx) => {
    if (val.length > 1) {
      const pasted = val.replace(/\D/g, '').slice(0, 6).split('');
      const next = [...digits];
      pasted.forEach((d, i) => { if (i < 6) next[i] = d; });
      setDigits(next);
      inputsRef.current[Math.min(pasted.length, 5)]?.focus();
      return;
    }
    const clean = val.replace(/\D/g, '');
    const next = [...digits]; next[idx] = clean; setDigits(next); setError('');
    if (clean && idx < 5) inputsRef.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) inputsRef.current[idx - 1]?.focus();
  };

  const handleVerify = async () => {
    const code = digits.join('');
    if (code.length < 6) { setError('Enter all 6 digits'); return; }
    setLoading(true); setError('');
    try { const result = await onVerifyOtp(code); onVerified(result); }
    catch (e) { setError(e?.message || 'Invalid OTP. Please try again.'); setDigits(['', '', '', '', '', '']); inputsRef.current[0]?.focus(); }
    finally { setLoading(false); }
  };

  if (!isOpen) return null;
  const code = digits.join('');

  return (
    <>
      <div className="otp-backdrop" onClick={onClose} />
      <div className="otp-modal" role="dialog" aria-modal="true">
        <button className="otp-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="otp-icon-big">🔐</div>
        <h2 className="otp-title">{title}</h2>
        <p className="otp-desc">
          {sent ? (<>We sent a 6-digit code to<br /><strong>{target}</strong></>) : 'Sending OTP…'}
        </p>
        <div className="otp-inputs">
          {digits.map((d, i) => (
            <input key={i} ref={el => inputsRef.current[i] = el}
              className={`otp-digit${error ? ' otp-digit--error' : ''}${d ? ' otp-digit--filled' : ''}`}
              type="tel" inputMode="numeric" maxLength={6} value={d}
              onChange={e => handleDigit(e.target.value, i)}
              onKeyDown={e => handleKeyDown(e, i)}
              onFocus={e => e.target.select()}
              autoFocus={i === 0} disabled={loading || !sent} />
          ))}
        </div>
        {error && <p className="otp-error">⚠️ {error}</p>}
        <button className="btn btn-primary otp-verify-btn" onClick={handleVerify}
          disabled={loading || code.length < 6 || !sent}>
          {loading ? '⏳ Verifying…' : '✅ Verify & Continue'}
        </button>
        <div className="otp-resend">
          {canResend
            ? <button className="otp-resend-btn" onClick={triggerSend}>🔄 Resend OTP</button>
            : <span>Resend OTP in <strong>{resendTimer}s</strong></span>}
        </div>
        <p className="otp-hint">Didn't receive it? Check spam or try resending.</p>
      </div>
      <style>{`
        .otp-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.65); backdrop-filter:blur(4px); z-index:9998; animation:otpFadeIn 0.2s ease; }
        .otp-modal { position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); z-index:9999; background:#fff; border:1px solid var(--border); border-radius:24px; padding:48px 40px 36px; width:100%; max-width:420px; text-align:center; box-shadow:0 40px 80px rgba(0,0,0,0.4); animation:otpSlideUp 0.3s cubic-bezier(.34,1.56,.64,1); }
        .otp-close { position:absolute; top:16px; right:16px; background:none; border:none; color:var(--text-muted); font-size:1rem; cursor:pointer; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; transition:background 0.2s; }
        .otp-close:hover { background:#f1f5f9; color:var(--text); }
        .otp-icon-big { font-size:3rem; margin-bottom:12px; }
        .otp-title { font-size:1.5rem; font-weight:700; margin-bottom:8px; color:var(--text); }
        .otp-desc { color:var(--text-muted); font-size:0.9rem; margin-bottom:28px; line-height:1.6; }
        .otp-desc strong { color:var(--text); }
        .otp-inputs { display:flex; gap:10px; justify-content:center; margin-bottom:8px; }
        .otp-digit { width:48px; height:56px; border:2px solid var(--border); border-radius:12px; font-size:1.4rem; font-weight:700; text-align:center; color:var(--text); background:#f8fafc; transition:all 0.2s; outline:none; }
        .otp-digit:focus { border-color:var(--primary); background:#eff6ff; box-shadow:0 0 0 3px rgba(37,99,235,0.12); }
        .otp-digit--filled { border-color:var(--primary); background:#eff6ff; }
        .otp-digit--error { border-color:#ef4444 !important; background:#fef2f2 !important; animation:otpShake 0.3s ease; }
        .otp-digit:disabled { opacity:0.5; cursor:not-allowed; }
        .otp-error { color:#ef4444; font-size:0.85rem; margin:8px 0 12px; }
        .otp-verify-btn { width:100%; justify-content:center; padding:14px; font-size:1rem; margin-top:16px; margin-bottom:16px; }
        .otp-verify-btn:disabled { opacity:0.6; cursor:not-allowed; }
        .otp-resend { font-size:0.85rem; color:var(--text-muted); margin-bottom:12px; }
        .otp-resend strong { color:var(--text); }
        .otp-resend-btn { background:none; border:none; color:var(--primary); font-size:0.85rem; font-weight:600; cursor:pointer; text-decoration:underline; }
        .otp-hint { font-size:0.78rem; color:var(--text-muted); }
        @keyframes otpFadeIn { from{opacity:0} to{opacity:1} }
        @keyframes otpSlideUp { from{opacity:0;transform:translate(-50%,-40%)} to{opacity:1;transform:translate(-50%,-50%)} }
        @keyframes otpShake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
        @media(max-width:480px) { .otp-modal{padding:36px 20px 28px;max-width:95vw;} .otp-digit{width:42px;height:50px;font-size:1.2rem;} }
      `}</style>
    </>
  );
};

export default OtpModal;
