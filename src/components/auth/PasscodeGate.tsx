import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { BIZPOT_LOGO } from '../../data/media';

const API_BASE =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || '/api/v1';
const GATE_TOKEN_KEY = 'bizpot_site_gate_token';

type GateStatus = 'checking' | 'locked' | 'unlocked' | 'error';

export function PasscodeGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<GateStatus>('checking');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const checkGateStatus = useCallback(async () => {
    setStatus('checking');
    setErrorMsg('');
    try {
      const savedToken = localStorage.getItem(GATE_TOKEN_KEY) || '';
      const res = await fetch(`${API_BASE}/accounts/site-gate/status/`, {
        method: 'GET',
        headers: savedToken ? { 'X-Site-Gate-Token': savedToken } : {},
      });
      if (!res.ok) {
        throw new Error(
          res.status === 404
            ? 'BizPot backend endpoint not found (check that BizPot Django server is running on port 8001).'
            : `Server error (${res.status}). Please retry.`
        );
      }
      const data = await res.json();
      if (!data.enabled || data.unlocked) {
        setStatus('unlocked');
      } else {
        if (savedToken) localStorage.removeItem(GATE_TOKEN_KEY);
        setStatus('locked');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not reach the server to verify access. Please retry.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    checkGateStatus();
  }, [checkGateStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = passcode.trim();
    if (!cleaned) {
      setErrorMsg('Please enter the access passcode.');
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE}/accounts/site-gate/verify/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.unlocked) {
        if (data.token) {
          localStorage.setItem(GATE_TOKEN_KEY, data.token);
        }
        setJustUnlocked(true);
        window.setTimeout(() => {
          setStatus('unlocked');
          setJustUnlocked(false);
        }, 720);
      } else {
        setErrorMsg(data.message || 'Incorrect passcode. Please try again.');
        setShakeKey((k) => k + 1);
        setPasscode('');
      }
    } catch {
      setErrorMsg('Connection error. Please try again.');
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'unlocked') {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="bizpot-passcode-gate"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.03 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#FFFBF6] px-4 py-8 select-none"
      >
        {/* Subtle architectural dot grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage: 'radial-gradient(rgba(30,42,94,0.12) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Animated ambient brand orbs */}
        <motion.div
          animate={{ x: [0, 34, -20, 0], y: [0, -28, 22, 0], scale: [1, 1.08, 0.96, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full blur-[110px] opacity-40"
          style={{ background: 'radial-gradient(circle, #F2B33D 0%, rgba(242,179,61,0) 70%)' }}
        />
        <motion.div
          animate={{ x: [0, -40, 26, 0], y: [0, 30, -18, 0], scale: [1, 1.12, 0.95, 1] }}
          transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-36 -right-24 h-[480px] w-[480px] rounded-full blur-[120px] opacity-35"
          style={{ background: 'radial-gradient(circle, #E2682B 0%, rgba(226,104,43,0) 70%)' }}
        />
        <motion.div
          animate={{ x: [0, 22, -24, 0], y: [0, 20, -24, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[540px] rounded-full blur-[130px] opacity-20"
          style={{ background: 'radial-gradient(circle, #1E2A5E 0%, rgba(30,42,94,0) 70%)' }}
        />

        {/* Floating decorative rings */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute h-[640px] w-[640px] rounded-full border border-[#1E2A5E]/[0.06]"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute h-[480px] w-[480px] rounded-full border border-dashed border-[#E2682B]/[0.14]"
        />

        {/* Main Card */}
        <motion.div
          key={shakeKey}
          initial={shakeKey > 0 ? { x: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
          animate={
            shakeKey > 0
              ? { x: [0, -12, 12, -9, 9, -4, 4, 0] }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={
            shakeKey > 0
              ? { duration: 0.45, ease: 'easeInOut' }
              : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
          }
          className="relative z-10 w-full max-w-[460px] rounded-[32px] bg-white/88 backdrop-blur-xl border border-white shadow-[0_28px_80px_-20px_rgba(30,42,94,0.22)] overflow-hidden"
        >
          {/* Top shimmering brand bar */}
          <div className="relative h-1.5 w-full bg-gradient-to-r from-[#1E2A5E] via-[#E2682B] to-[#F2B33D]">
            <motion.div
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent"
            />
          </div>

          <div className="p-8 sm:p-10">
            {/* Logo & Tagline */}
            <div className="flex flex-col items-center text-center">
              <motion.img
                src={BIZPOT_LOGO}
                alt="BizPot"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.45 }}
                className="h-14 w-auto object-contain select-none"
                draggable={false}
              />
              <span className="mt-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8E94AC]">
                One Platform, Endless Possibilities
              </span>

              {/* Protected Badge */}
              <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E6] border border-[#F7D7BC] px-3.5 py-1 text-[11px] font-bold text-[#C85A17] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Private Preview Access</span>
              </div>

              {/* Animated Lock / Unlock Icon */}
              <motion.div
                animate={
                  justUnlocked
                    ? { scale: [1, 1.18, 1], rotate: [0, -8, 8, 0] }
                    : { y: [0, -4, 0] }
                }
                transition={
                  justUnlocked
                    ? { duration: 0.45 }
                    : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
                }
                className={`mt-6 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transition-colors duration-300 ${
                  justUnlocked
                    ? 'bg-[#1E7E4E] text-white shadow-[#1E7E4E]/30'
                    : 'bg-[#1E2A5E] text-[#F2B33D] shadow-[#1E2A5E]/25'
                }`}
              >
                {justUnlocked ? (
                  <Unlock className="w-7 h-7" />
                ) : (
                  <Lock className="w-7 h-7" />
                )}
              </motion.div>

              <h1 className="mt-5 text-2xl font-display font-bold text-[#1E2A5E] tracking-tight">
                {justUnlocked
                  ? 'Access Granted!'
                  : status === 'checking'
                  ? 'Verifying Access…'
                  : 'Enter Site Passcode'}
              </h1>
              <p className="mt-1.5 text-sm text-[#5B6280] leading-relaxed max-w-xs">
                {justUnlocked
                  ? 'Welcome to BizPot. Opening your experience…'
                  : 'This BizPot portal is protected. Enter your authorized passcode to continue.'}
              </p>
            </div>

            {/* States */}
            {status === 'checking' ? (
              <div className="mt-8 flex flex-col items-center gap-3 py-4">
                <div className="w-8 h-8 rounded-full border-3 border-[#E2682B] border-t-transparent animate-spin" />
                <span className="text-xs font-semibold text-[#8E94AC]">Checking session security…</span>
              </div>
            ) : status === 'error' ? (
              <div className="mt-7 space-y-4">
                <div className="rounded-2xl bg-[#FDECEC] border border-[#FECACA] px-4 py-3 text-xs font-medium text-[#B91C1C] text-center">
                  {errorMsg}
                </div>
                <button
                  type="button"
                  onClick={checkGateStatus}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#1E2A5E] hover:bg-[#16204A] text-white font-bold text-sm py-3.5 transition-all shadow-lg shadow-[#1E2A5E]/20 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry Connection</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                <div>
                  <label htmlFor="bizpot-gate-passcode" className="sr-only">
                    Site Passcode
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E94AC] pointer-events-none" />
                    <input
                      id="bizpot-gate-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      value={passcode}
                      onChange={(e) => {
                        setPasscode(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      autoFocus
                      autoComplete="off"
                      placeholder="Enter passcode…"
                      disabled={submitting || justUnlocked}
                      className="w-full rounded-2xl border-2 border-[#EBE4DA] bg-[#FFFBF6]/70 focus:bg-white focus:border-[#E2682B] focus:ring-4 focus:ring-[#E2682B]/12 pl-11 pr-12 py-3.5 text-sm font-semibold text-[#1E2A5E] placeholder:text-[#9CA3AF] outline-none transition-all tracking-wider"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((v) => !v)}
                      aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#8E94AC] hover:text-[#1E2A5E] transition-colors cursor-pointer"
                    >
                      {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-[#FDECEC] border border-[#FECACA] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C] text-center"
                  >
                    {errorMsg}
                  </motion.div>
                )}

                <motion.button
                  type="submit"
                  whileHover={{ scale: submitting || justUnlocked ? 1 : 1.015 }}
                  whileTap={{ scale: submitting || justUnlocked ? 1 : 0.985 }}
                  disabled={submitting || justUnlocked}
                  className={`w-full flex items-center justify-center gap-2 rounded-2xl font-bold text-sm py-3.5 transition-all shadow-lg cursor-pointer ${
                    justUnlocked
                      ? 'bg-[#1E7E4E] text-white shadow-[#1E7E4E]/25'
                      : 'bg-gradient-to-r from-[#E2682B] to-[#C85A17] hover:from-[#D85E22] hover:to-[#B84F11] text-white shadow-[#E2682B]/30'
                  } disabled:opacity-80`}
                >
                  {justUnlocked ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Unlocked!</span>
                    </>
                  ) : submitting ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Verifying…</span>
                    </>
                  ) : (
                    <>
                      <span>Unlock Website</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </form>
            )}

            {/* Trust Footer inside Card */}
            <div className="mt-7 pt-5 border-t border-[#F0EAE1] flex items-center justify-center gap-5 text-[11px] font-semibold text-[#8E94AC]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#3E9B6B]" />
                Encrypted Verification
              </span>
              <span className="w-1 h-1 rounded-full bg-[#D8CFC3]" />
              <span>Protected Access</span>
            </div>
          </div>
        </motion.div>

        {/* Bottom Copyright */}
        <p className="relative z-10 mt-6 text-[11px] font-medium text-[#8E94AC]">
          © {new Date().getFullYear()} BizPot · Authorized access only
        </p>
      </motion.div>
    </AnimatePresence>
  );
}
