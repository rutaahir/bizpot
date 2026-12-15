import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Coffee,
  Eye,
  EyeOff,
  Image as ImageIcon,
  KeyRound,
  Keyboard,
  Lock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Upload,
  User,
} from 'lucide-react';
import { apiPost } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { BIZPOT_LOGO } from '../../data/media';
import { evaluatePasswordStrength } from '../../utils/bizpotRules';
import { Button, Checkbox, Input, Select, Stepper } from '../../components/ui/Primitives';
import { LottieSticker } from '../../components/ui/Overlays';
import { Auth3DScene, Tilt3DCard } from '../../components/motion/MotionPrimitives';
import { HeritageAuthBackdrop } from '../../components/motion/HeritageAuthBackdrop';

function generateCaptchaCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bp-mesh-bg p-4 sm:p-6 lg:p-8 flex items-center justify-center">
      <div className="w-[95%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="hidden lg:block lg:col-span-6">
          <Auth3DScene />
        </div>
        <div className="lg:col-span-6 bp-card rounded-[28px] p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          <div className="lg:hidden mb-5 flex items-center justify-between">
            <Link to="/">
              <img src={BIZPOT_LOGO} alt="BizPot — One Platform, Endless Possibilities" className="h-14 w-auto object-contain" />
            </Link>
            <Link to="/" className="text-xs font-semibold text-[#5B6280] hover:text-[#E2682B]">
              &larr; Home
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// SIGN IN PAGE
// =========================================================================
export function SignInPage() {
  const { setDemoRole, authLogin, addToast } = useApp();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || password.length < 4) {
      setError('Enter your email / user ID and password (min 4 characters).');
      return;
    }
    setError('');
    const res = await authLogin(identifier.trim(), password, remember);
    if (res.ok) {
      const role = res.role;
      if (role === 'admin') navigate('/admin');
      else if (role?.startsWith('vendor')) navigate('/vendor');
      else navigate('/user');
      return;
    }
    setError(res.message || 'Invalid credentials. Try seeded password BizPot@2026.');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF9F0] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      {/* Pure Crafted Vector Scenic Heritage Riverfront & Sunset Sky */}
      <HeritageAuthBackdrop />

      {/* Main 2-Column Content */}
      <div className="relative z-10 w-[95%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Brand Story, Trust Pills & 3D Floating Hub Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-center space-y-6 pr-4"
        >
          <Link to="/" className="inline-block w-fit">
            <img src={BIZPOT_LOGO} alt="BizPot — One Platform, Endless Possibilities" className="h-16 sm:h-20 w-auto object-contain drop-shadow-sm" />
          </Link>

          <div className="space-y-3 max-w-xl">
            <h1 className="text-4xl xl:text-[44px] font-display font-extrabold text-[#172D68] leading-[1.13] tracking-tight">
              Discover trusted shops, makers &amp; opportunities in your{' '}
              <span className="text-[#F47721]">neighborhood.</span>
            </h1>
            <p className="text-[15px] text-[#3B4463] leading-relaxed max-w-lg font-medium">
              Join thousands of residents and verified Indian vendors connecting across Ahmedabad, Gandhinagar, Vadodara, Calangute, and beyond.
            </p>
          </div>

          {/* 2 Trust Pills */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <div className="inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-white rounded-2xl px-4 py-2.5 shadow-[0_12px_30px_rgba(23,45,104,0.10)]">
              <span className="w-8 h-8 rounded-full bg-[#FFF0DF] text-[#F47721] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-display font-bold text-[#172D68] leading-tight">Ahmedabad</p>
                <p className="text-[11px] text-[#5B6280] leading-tight">Verified local pros</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-white rounded-2xl px-4 py-2.5 shadow-[0_12px_30px_rgba(23,45,104,0.10)]">
              <span className="w-8 h-8 rounded-full bg-[#FEF6DF] text-[#F2B33D] flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 fill-[#F2B33D]" />
              </span>
              <div>
                <p className="text-xs font-display font-bold text-[#172D68] leading-tight">4.9 / 5.0</p>
                <p className="text-[11px] text-[#5B6280] leading-tight">Real neighbor reviews</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Sign-In Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 xl:col-span-5"
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-[28px] border border-white/85 shadow-[0_26px_70px_rgba(23,45,104,0.16)] p-6 sm:p-8 lg:p-9 space-y-5">
            {/* Mobile Brand Bar */}
            <div className="lg:hidden flex items-center justify-between pb-2 border-b border-[#EBE4DA]">
              <Link to="/">
                <img src={BIZPOT_LOGO} alt="BizPot — One Platform, Endless Possibilities" className="h-14 w-auto object-contain" />
              </Link>
              <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B6280] hover:text-[#F47721]">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to BizPot
              </Link>
            </div>

            <div>
              <Link
                to="/"
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6280] hover:text-[#F47721] mb-3 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to BizPot
              </Link>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-[#172D68]">
                Welcome back
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6280] mt-1.5 leading-relaxed">
                Sign in to unlock vendor contacts, send inquiries, and manage your neighborhood dashboard.
              </p>
            </div>

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#172D68] mb-1.5">
                  Email, Phone, or Vendor User ID <span className="text-[#F47721]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="aarav.k@gmail.com (or type 'vendor' / 'admin')"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172D68] mb-1.5">
                  Password <span className="text-[#F47721]">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#5B6280] hover:text-[#172D68] cursor-pointer"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-xs text-[#C9423B] font-semibold" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between gap-2">
                <Checkbox checked={remember} onChange={setRemember} label="Remember me" />
                <Link to="/forgot-password" className="text-xs font-semibold text-[#F47721] hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="bp-btn-sheen w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white font-display font-bold text-sm shadow-[0_12px_28px_rgba(244,119,33,0.34)] hover:shadow-[0_16px_34px_rgba(244,119,33,0.44)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick sign-in divider */}
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#EBE4DA]" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-3 text-[#5B6280]">Or quick sign in with</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setDemoRole('user');
                  addToast('Signed in with Google (Demo)', undefined, 'success');
                  navigate('/user');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E2DFD7] hover:border-[#F47721]/45 hover:bg-[#FFF9F0] text-xs font-semibold text-[#172D68] shadow-xs transition-all cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z" />
                  <path fill="#4285F4" d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.3-1.1 2.4-2.3 3.1l3.5 2.7c2-1.9 2.5-4.7 2.5-8.1z" />
                  <path fill="#FBBC05" d="M5.9 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L2.3 6.9C1.5 8.4 1 10.1 1 12s.5 3.6 1.3 5.1l3.6-2.8z" />
                  <path fill="#34A853" d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3.5-2.7c-.9.6-2.1 1-2.9 1-2.3 0-4.3-1.5-5-3.6l-3.6 2.8C5 19.7 8.3 21.5 12 21.5z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDemoRole('vendor_gold');
                  addToast('Signed in as Vendor (Demo)', undefined, 'success');
                  navigate('/vendor');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E2DFD7] hover:border-[#203C85]/45 hover:bg-[#EEF2FC]/60 text-xs font-semibold text-[#172D68] shadow-xs transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#203C85] shrink-0" />
                <span>Vendor Demo Sign-in</span>
              </button>
            </div>

            <p className="text-center text-xs text-[#5B6280] pt-1">
              New to BizPot?{' '}
              <Link to="/register" className="font-bold text-[#F47721] hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// =========================================================================
// CREATE ACCOUNT PAGE (User | Vendor toggle + CAPTCHA + Strength Meter + Confetti)
// =========================================================================
export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const { authRegister, triggerConfetti, addToast, categories, selectedCity } = useApp();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState<'user' | 'vendor'>(
    searchParams.get('type') === 'vendor' ? 'vendor' : 'user'
  );

  // User fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // Vendor fields
  const [vendorName, setVendorName] = useState('');
  const [vendorType, setVendorType] = useState(categories[0]?.name || 'Restaurants');
  const [vendorUserId, setVendorUserId] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const handleMediaUpload = async (file: File | undefined, kind: 'logo' | 'banner') => {
    if (!file) return;
    const setBusy = kind === 'logo' ? setUploadingLogo : setUploadingBanner;
    const setUrl = kind === 'logo' ? setLogoUrl : setBannerUrl;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', `${vendorName || 'Vendor'} ${kind}`);
      const res = await apiPost<{ url?: string }>('/media/', fd);
      if (res?.url) {
        setUrl(res.url);
        addToast(`${kind === 'logo' ? 'Company Logo' : 'Company Banner'} uploaded`, 'Saved to BizPot Media Library.', 'success');
      }
    } catch (err: any) {
      addToast('Upload failed', err?.message || 'Could not upload image.', 'error');
    } finally {
      setBusy(false);
    }
  };

  // Shared fields
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  // CAPTCHA
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [regError, setRegError] = useState('');

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const passwordsMatch = password.length >= 6 && password === confirmPassword;
  const captchaValid = captchaInput.trim().toUpperCase() === captchaCode;

  const isFormValid = useMemo(() => {
    const baseValid =
      email.includes('@') &&
      phone.trim().length >= 8 &&
      passwordsMatch &&
      captchaValid &&
      agreed;
    if (accountType === 'user') {
      return baseValid && firstName.trim().length > 0 && lastName.trim().length > 0;
    }
    return baseValid && vendorName.trim().length > 0 && vendorUserId.trim().length >= 3;
  }, [accountType, agreed, captchaValid, email, firstName, lastName, passwordsMatch, phone, vendorName, vendorUserId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || submitting) return;
    setSubmitting(true);
    setRegError('');

    const payload =
      accountType === 'vendor'
        ? {
            email: email.trim(),
            password,
            name: vendorName.trim(),
            phone: phone.trim(),
            city: selectedCity || 'Ahmedabad',
            role: 'vendor_free',
            business_name: vendorName.trim(),
            category: vendorType || categories[0]?.name || 'Restaurants',
            user_id_handle: vendorUserId.trim(),
            logo_url: logoUrl,
            banner_url: bannerUrl,
          }
        : {
            email: email.trim(),
            password,
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            phone: phone.trim(),
            city: selectedCity || 'Ahmedabad',
            role: 'user',
          };

    const res = await authRegister(payload);
    setSubmitting(false);
    if (!res.ok) {
      setRegError(res.message || 'Could not create account. Please check your details.');
      addToast('Registration failed', res.message || 'Please try again.', 'error');
      return;
    }

    setRegistered(true);
    triggerConfetti();
    if (accountType === 'vendor') {
      addToast(
        'Vendor registered — Pending Verification',
        `${vendorName} has been submitted to Super Admin for verification.`,
        'info'
      );
    } else {
      addToast('Welcome to BizPot!', 'Your neighborhood account is ready.', 'success');
    }
  };

  if (registered) {
    return (
      <AuthShell>
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="py-8 text-center space-y-5"
        >
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
            <motion.span
              animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.15, 0.45] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-full bg-[#3E9B6B]/25"
            />
            <motion.div
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
              className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-[#3E9B6B] to-[#2B7A50] text-white flex items-center justify-center shadow-[0_16px_36px_rgba(62,155,107,0.32)]"
            >
              <CheckCircle2 className="w-10 h-10" />
            </motion.div>
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#FFF3E6] text-[#E2682B] border border-[#F5D6B8]">
              <Sparkles className="w-3.5 h-3.5" />
              {accountType === 'vendor' ? 'Pending Super Admin Verification' : 'Account Active'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#1E2A5E]">
              Account created successfully!
            </h1>
            <p className="text-sm text-[#5B6280] max-w-md mx-auto leading-relaxed">
              {accountType === 'vendor'
                ? `${vendorName} is now registered on BizPot and saved to the database. Super Admin will verify your business shortly — once verified, your Vendor Dashboard will unlock.`
                : `Welcome aboard, ${firstName}! You now have full access to vendor contacts, direct inquiries, job applications, and reviews.`}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Button
              variant="primary"
              onClick={() => navigate(accountType === 'vendor' ? '/vendor' : '/user')}
            >
              Open {accountType === 'vendor' ? 'Vendor' : 'User'} Dashboard
            </Button>
            <Button variant="secondary" onClick={() => navigate('/')}>
              Explore Home
            </Button>
          </div>
        </motion.div>
      </AuthShell>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF9F0] flex items-center justify-center p-4 sm:p-6 lg:p-10 pb-16 lg:pb-20">
      <HeritageAuthBackdrop showBottomStats />

      <div className="relative z-10 w-[95%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Brand Story + 3 Trust Pills (No Phone Mockup) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-6 pr-4"
        >
          <Link to="/" className="inline-block w-fit">
            <img src={BIZPOT_LOGO} alt="BizPot — One Platform, Endless Possibilities" className="h-16 sm:h-20 w-auto object-contain drop-shadow-sm" />
          </Link>

          <div className="space-y-3 max-w-xl">
            <h1 className="text-4xl xl:text-[44px] font-display font-extrabold text-[#172D68] leading-[1.13] tracking-tight">
              Discover trusted shops, makers &amp; opportunities in your{' '}
              <span className="relative inline-block text-[#F47721]">
                neighborhood.
                <svg
                  viewBox="0 0 220 14"
                  fill="none"
                  className="absolute -bottom-1.5 left-0 w-full h-3 text-[#F47721]"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10.5C60 2.5 148 1.5 217 8.5"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="text-[15px] text-[#3B4463] leading-relaxed max-w-lg font-medium pt-1">
              Join thousands of residents and verified Indian vendors connecting across Ahmedabad, Gandhinagar, Vadodara, Calangute, and beyond.
            </p>
          </div>

          {/* 3 Trust Pills */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-white rounded-2xl px-3.5 py-2.5 shadow-[0_12px_28px_rgba(23,45,104,0.10)]">
              <span className="w-8 h-8 rounded-full bg-[#FFF0DF] text-[#F47721] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-display font-bold text-[#172D68] leading-tight">Ahmedabad</p>
                <p className="text-[11px] text-[#5B6280] leading-tight">Verified local pros</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-white rounded-2xl px-3.5 py-2.5 shadow-[0_12px_28px_rgba(23,45,104,0.10)]">
              <span className="w-8 h-8 rounded-full bg-[#FEF6DF] text-[#F2B33D] flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 fill-[#F2B33D]" />
              </span>
              <div>
                <p className="text-xs font-display font-bold text-[#172D68] leading-tight">4.9 / 5.0</p>
                <p className="text-[11px] text-[#5B6280] leading-tight">Real neighbor reviews</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-white rounded-2xl px-3.5 py-2.5 shadow-[0_12px_28px_rgba(23,45,104,0.10)]">
              <span className="w-8 h-8 rounded-full bg-[#EEF2FC] text-[#172D68] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-display font-bold text-[#172D68] leading-tight">100%</p>
                <p className="text-[11px] text-[#5B6280] leading-tight">Trusted &amp; Safe</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Create Account Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 relative"
        >
          {/* Floating Orange Paper Plane Accent (Top-Right) */}
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [0, 3, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:block absolute -top-5 -right-4 z-20 pointer-events-none"
            aria-hidden="true"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF9B42] to-[#F47721] text-white flex items-center justify-center shadow-[0_10px_24px_rgba(244,119,33,0.38)]">
              <Send className="w-5 h-5" />
            </div>
          </motion.div>

          <div className="bg-white/95 backdrop-blur-xl rounded-[28px] border border-white/85 shadow-[0_26px_70px_rgba(23,45,104,0.16)] p-6 sm:p-8 space-y-4">
            {/* Mobile Brand Header */}
            <div className="lg:hidden flex items-center justify-between pb-2 border-b border-[#EBE4DA]">
              <Link to="/">
                <img src={BIZPOT_LOGO} alt="BizPot — One Platform, Endless Possibilities" className="h-14 w-auto object-contain" />
              </Link>
              <Link to="/" className="text-xs font-semibold text-[#5B6280] hover:text-[#F47721]">
                &larr; Home
              </Link>
            </div>

            <div>
              <h2 className="text-2xl sm:text-[28px] font-display font-extrabold text-[#172D68] leading-tight">
                Create your <span className="text-[#F47721]">BizPot</span> account
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6280] mt-1">
                Choose whether you are joining as a local explorer or listing your business.
              </p>
            </div>

            {/* User | Vendor Segmented Toggle */}
            <div className="grid grid-cols-2 p-1.5 rounded-full bg-[#FFF3E6] border border-[#EBE4DA]">
              <button
                type="button"
                onClick={() => setAccountType('user')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-display font-bold transition-all cursor-pointer ${
                  accountType === 'user'
                    ? 'bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white shadow-[0_6px_16px_rgba(244,119,33,0.3)]'
                    : 'text-[#172D68] hover:text-[#F47721]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>User</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountType('vendor')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-display font-bold transition-all cursor-pointer ${
                  accountType === 'vendor'
                    ? 'bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white shadow-[0_6px_16px_rgba(244,119,33,0.3)]'
                    : 'text-[#172D68] hover:text-[#F47721]'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Vendor</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {accountType === 'user' ? (
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#172D68] mb-1">
                      First name <span className="text-[#F47721]">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Aarav"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#172D68] mb-1">
                      Last name <span className="text-[#F47721]">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Kulkarni"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <Input label="Vendor name" required value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="e.g. Kesar Courtyard Kitchen" />
                    <Select
                      label="Vendor type"
                      required
                      value={vendorType}
                      onChange={(e) => setVendorType(e.target.value)}
                      options={categories.map((c) => ({ label: c.name, value: c.name }))}
                    />
                  </div>
                  <Input label="User ID" required value={vendorUserId} onChange={(e) => setVendorUserId(e.target.value)} placeholder="e.g. kesar_kitchen_amd" hint="Unique handle used to sign in" />

                  {/* Company Logo & Banner Uploaders */}
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <label className="group block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#F47721] bg-[#FFFDFB] p-3.5 cursor-pointer transition-all">
                      <span className="block text-xs font-semibold text-[#172D68] mb-2">Company Logo</span>
                      <div className="flex items-center gap-3">
                        {logoUrl ? (
                          <img src={logoUrl} alt="Company logo preview" className="w-12 h-12 rounded-xl object-cover border border-[#EBE4DA] shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-[#FFF3E6] text-[#F47721] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                            <Upload className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E2A5E] truncate">
                            {uploadingLogo ? 'Uploading logo...' : logoUrl ? 'Logo uploaded' : 'Upload logo image'}
                          </p>
                          <p className="text-[11px] text-[#7D859E]">PNG, JPG, WebP (square)</p>
                        </div>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleMediaUpload(e.target.files?.[0], 'logo')}
                      />
                    </label>

                    <label className="group block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#F47721] bg-[#FFFDFB] p-3.5 cursor-pointer transition-all">
                      <span className="block text-xs font-semibold text-[#172D68] mb-2">Company Banner</span>
                      <div className="flex items-center gap-3">
                        {bannerUrl ? (
                          <img src={bannerUrl} alt="Company banner preview" className="w-16 h-12 rounded-xl object-cover border border-[#EBE4DA] shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-[#EEF0FB] text-[#1E2A5E] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E2A5E] truncate">
                            {uploadingBanner ? 'Uploading banner...' : bannerUrl ? 'Banner uploaded' : 'Upload cover banner'}
                          </p>
                          <p className="text-[11px] text-[#7D859E]">Wide cover (16:9 / 1200px)</p>
                        </div>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleMediaUpload(e.target.files?.[0], 'banner')}
                      />
                    </label>
                  </div>
                </>
              )}

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#172D68] mb-1">
                    Email <span className="text-[#F47721]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.in"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172D68] mb-1">
                    Phone <span className="text-[#F47721]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 987 65 43210"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#172D68] mb-1">
                    Password <span className="text-[#F47721]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => !s)}
                      aria-label="Toggle password visibility"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5B6280] cursor-pointer"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="mt-1.5">
                      <div className="flex gap-1 h-1.5">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            style={{ backgroundColor: step <= strength.score ? strength.color : '#EBE4DA' }}
                            className="flex-1 rounded-full transition-colors"
                          />
                        ))}
                      </div>
                      <p className="text-[11px] font-semibold mt-1" style={{ color: strength.color }}>
                        Strength: {strength.label}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172D68] mb-1">
                    Confirm Password <span className="text-[#F47721]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                    />
                  </div>
                  {confirmPassword && !passwordsMatch && (
                    <p className="text-[11px] text-[#C9423B] font-semibold mt-1">
                      Passwords do not match
                    </p>
                  )}
                </div>
              </div>

              {/* CAPTCHA Block */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2.5">
                  <div
                    aria-label={`Captcha code ${captchaCode}`}
                    className="flex-1 select-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EEF2FC] via-[#FFF9F0] to-[#FFF0DF] border border-[#E2DFD7] font-mono-num text-lg font-extrabold tracking-[0.35em] text-[#172D68] text-center italic"
                  >
                    {captchaCode}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCaptchaCode(generateCaptchaCode());
                      setCaptchaInput('');
                    }}
                    aria-label="Refresh CAPTCHA"
                    className="w-11 h-11 rounded-xl bg-white border border-[#E2DFD7] hover:border-[#F47721] text-[#172D68] flex items-center justify-center shadow-xs transition-colors cursor-pointer shrink-0"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172D68] mb-1">
                    Enter the letters <span className="text-[#F47721]">*</span>
                  </label>
                  <div className="relative">
                    <Keyboard className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      placeholder="Type the 6 characters shown above"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E2DFD7] bg-[#FFFDFB] text-[#172D68] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F47721]/25 focus:border-[#F47721] transition-all"
                    />
                  </div>
                  {captchaInput && !captchaValid && (
                    <p className="text-[11px] text-[#C9423B] font-semibold mt-1">
                      Letters do not match — try again
                    </p>
                  )}
                </div>
              </div>

              <Checkbox
                checked={agreed}
                onChange={setAgreed}
                label={
                  <span className="text-xs text-[#5B6280]">
                    I agree to the{' '}
                    <Link to="/terms" className="text-[#F47721] font-semibold hover:underline">
                      Terms and Conditions
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" className="text-[#F47721] font-semibold hover:underline">
                      Privacy Policy
                    </Link>
                  </span>
                }
              />

              {regError && (
                <div className="p-3 rounded-xl bg-[#FDF0EF] border border-[#F2C7C4] text-xs font-semibold text-[#C9423B]">
                  {regError}
                </div>
              )}

              <button
                type="submit"
                disabled={!isFormValid || submitting}
                className="bp-btn-sheen w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white font-display font-bold text-sm shadow-[0_12px_28px_rgba(244,119,33,0.34)] hover:shadow-[0_16px_34px_rgba(244,119,33,0.44)] disabled:opacity-55 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span>{submitting ? 'Creating Account...' : `Create ${accountType === 'vendor' ? 'Vendor' : 'User'} Account`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-center text-xs text-[#5B6280]">
              Already have an account?{' '}
              <Link to="/signin" className="font-bold text-[#F47721] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// =========================================================================
// FORGOT PASSWORD -> OTP -> RESET PASSWORD FLOW
// =========================================================================
export function ForgotPasswordPage() {
  const { addToast } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0: email, 1: OTP, 2: reset, 3: done
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['4', '8', '2', '9', '1', '0']);
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const strength = evaluatePasswordStrength(newPw);

  return (
    <AuthShell>
      <div className="space-y-6">
        <Link to="/signin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6280] hover:text-[#E2682B]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign in
        </Link>

        <Stepper steps={['Identify', 'Verify OTP', 'Reset']} currentStep={Math.min(step, 2)} />

        {step === 0 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.includes('@')) return;
              addToast('OTP sent to your email', 'Use 482910 for this demo.', 'info');
              setStep(1);
            }}
            className="space-y-4"
          >
            <div>
              <h1 className="text-2xl font-display font-extrabold text-[#1E2A5E]">Reset your password</h1>
              <p className="text-xs text-[#5B6280] mt-1">Enter your registered email to receive a 6-digit verification code.</p>
            </div>
            <Input label="Registered Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aarav.k@gmail.com" />
            <Button type="submit" variant="primary" size="lg" className="w-full">Send Verification OTP</Button>
          </form>
        )}

        {step === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep(2);
            }}
            className="space-y-5"
          >
            <div>
              <h1 className="text-2xl font-display font-extrabold text-[#1E2A5E]">Enter 6-digit OTP</h1>
              <p className="text-xs text-[#5B6280] mt-1">We sent a one-time verification code to {email}.</p>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  maxLength={1}
                  value={digit}
                  aria-label={`OTP digit ${i + 1}`}
                  onChange={(e) => {
                    const next = [...otp];
                    next[i] = e.target.value.replace(/\D/g, '');
                    setOtp(next);
                  }}
                  className="h-12 rounded-2xl bg-white border border-[#EBE4DA] focus:border-[#E2682B] text-center font-mono-num text-lg font-bold text-[#1E2A5E] outline-none"
                />
              ))}
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full">
              <ShieldCheck className="w-4 h-4" /> Verify OTP
            </Button>
          </form>
        )}

        {step === 2 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPw.length < 6 || newPw !== confirmPw) {
                addToast('Passwords must match (min 6 chars)', undefined, 'warning');
                return;
              }
              setStep(3);
              addToast('Password updated!', undefined, 'success');
            }}
            className="space-y-4"
          >
            <div>
              <h1 className="text-2xl font-display font-extrabold text-[#1E2A5E]">Choose a new password</h1>
              <p className="text-xs text-[#5B6280] mt-1">Make it strong with letters, numbers, and a symbol.</p>
            </div>
            <Input label="New Password" type="password" required value={newPw} onChange={(e) => setNewPw(e.target.value)} />
            {newPw && (
              <p className="text-xs font-semibold" style={{ color: strength.color }}>
                Strength: {strength.label}
              </p>
            )}
            <Input label="Confirm New Password" type="password" required value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
            <Button type="submit" variant="primary" size="lg" className="w-full">
              <KeyRound className="w-4 h-4" /> Update Password
            </Button>
          </form>
        )}

        {step === 3 && (
          <div className="py-6 text-center space-y-3">
            <LottieSticker kind="success" loop={false} className="w-24 h-24 mx-auto" />
            <h1 className="text-2xl font-display font-extrabold text-[#1E2A5E]">Password reset complete</h1>
            <p className="text-sm text-[#5B6280]">You can now sign in with your new password.</p>
            <Button variant="primary" onClick={() => navigate('/signin')}>
              Go to Sign In
            </Button>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
