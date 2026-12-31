'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  Mail,
  Phone,
  User,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface AuthCardProps {
  initialTab?: 'login' | 'signup';
  embedded?: boolean;
  redirectTo?: string;
  onAuthSuccess?: () => void;
}

/** Unified single-screen authentication card supporting both Sign In and Sign Up. */
export default function AuthCard({
  initialTab = 'login',
  embedded = false,
  redirectTo,
  onAuthSuccess,
}: AuthCardProps) {
  const router = useRouter();
  const {
    login,
    sendOtp,
    verifySignupOtp,
    verifyOtpLogin,
    resetPassword,
    register,
    user,
    isAdmin,
    isStoreManager,
  } = useAuth();

  const resolveSafeRedirect = (): string | null => {
    if (redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
      return redirectTo;
    }
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('redirect');
      if (q && q.startsWith('/') && !q.startsWith('//')) {
        return q;
      }
    }
    return null;
  };

  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign In state (Email OTP by default)
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('otp');
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtpCode, setLoginOtpCode] = useState('');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Sign Up state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [signupOtpSent, setSignupOtpSent] = useState(false);
  const [signupOtpCode, setSignupOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    setActiveTab(initialTab);
    setError('');
    setStatusMessage('');
  }, [initialTab]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (user) {
      if (onAuthSuccess) {
        onAuthSuccess();
        return;
      }
      const safeRedirect = resolveSafeRedirect();
      if (safeRedirect) {
        router.push(safeRedirect);
        return;
      }
      if (isStoreManager && user.branchCode) {
        router.push(`/admin/store/${user.branchCode}`);
      } else {
        router.push(isAdmin ? '/admin' : '/account');
      }
    }
  }, [user, isAdmin, isStoreManager, router, onAuthSuccess]);

  if (user && !onAuthSuccess) return null;

  const switchTab = (tab: 'login' | 'signup') => {
    setActiveTab(tab);
    setForgotPasswordMode(false);
    setResetOtpSent(false);
    setResetOtpCode('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setError('');
    setStatusMessage('');
    setShowPassword(false);
  };

  const navigateByRole = (signedIn: { role?: string; branchCode?: string }) => {
    if (onAuthSuccess) {
      onAuthSuccess();
      return;
    }
    const safeRedirect = resolveSafeRedirect();
    if (safeRedirect) {
      router.push(safeRedirect);
      return;
    }
    if (signedIn.role === 'BRANCH_MANAGER' && signedIn.branchCode) {
      router.push(`/admin/store/${signedIn.branchCode}`);
    } else if (signedIn.role === 'SUPER_ADMIN' || signedIn.role === 'ADMIN') {
      router.push('/admin');
    } else {
      router.push('/account');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    setLoading(true);
    try {
      if (loginMethod === 'password') {
        const signedIn = await login(loginIdentifier, loginPassword);
        navigateByRole(signedIn);
        return;
      }

      if (!loginOtpSent) {
        const res = await sendOtp({ emailOrPhone: loginIdentifier, purpose: 'login' });
        setLoginOtpSent(true);
        setResendCooldown(30);
        setStatusMessage(res.message || 'OTP sent to your registered email.');
      } else {
        const signedIn = await verifyOtpLogin(loginIdentifier, loginOtpCode);
        navigateByRole(signedIn);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid login details. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!loginIdentifier.trim()) {
      setError('Please enter your registered email or phone number.');
      return;
    }

    if (resetOtpSent) {
      if (resetNewPassword.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (resetNewPassword !== resetConfirmPassword) {
        setError('New passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (!resetOtpSent) {
        const res = await sendOtp({ emailOrPhone: loginIdentifier, purpose: 'reset' });
        setResetOtpSent(true);
        setResendCooldown(30);
        setStatusMessage(res.message || 'Password reset OTP sent to your registered email.');
      } else {
        const msg = await resetPassword({
          emailOrPhone: loginIdentifier,
          otp: resetOtpCode,
          newPassword: resetNewPassword,
        });
        setForgotPasswordMode(false);
        setResetOtpSent(false);
        setResetOtpCode('');
        setResetNewPassword('');
        setResetConfirmPassword('');
        setLoginPassword('');
        setLoginMethod('password');
        setStatusMessage(msg);
      }
    } catch (err: any) {
      setError(err.message || 'Could not process password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendResetOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setError('');
    setStatusMessage('');
    setLoading(true);
    try {
      const res = await sendOtp({ emailOrPhone: loginIdentifier, purpose: 'reset' });
      setResendCooldown(30);
      setStatusMessage(res.message || 'A new password reset OTP was sent to your email.');
    } catch (err: any) {
      setError(err.message || 'Could not resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendLoginOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setError('');
    setStatusMessage('');
    setLoading(true);
    try {
      const res = await sendOtp({ emailOrPhone: loginIdentifier, purpose: 'login' });
      setResendCooldown(30);
      setStatusMessage(res.message || 'A new OTP was sent to your email.');
    } catch (err: any) {
      setError(err.message || 'Could not resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setError('Please agree to the Terms & Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      if (!signupOtpSent) {
        const res = await sendOtp({ email, name, purpose: 'signup' });
        setSignupOtpSent(true);
        setResendCooldown(30);
        setStatusMessage(res.message || 'Verification OTP sent to your email.');
      } else {
        const verificationToken = await verifySignupOtp(email, signupOtpCode);
        await register(name, email, phone, password, verificationToken);
        if (onAuthSuccess) {
          onAuthSuccess();
        } else {
          const safeRedirect = resolveSafeRedirect();
          router.push(safeRedirect || '/account');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Could not complete registration. Please check your OTP and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendSignupOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setError('');
    setStatusMessage('');
    setLoading(true);
    try {
      const res = await sendOtp({ email, name, purpose: 'signup' });
      setResendCooldown(30);
      setStatusMessage(res.message || 'A new verification OTP was sent.');
    } catch (err: any) {
      setError(err.message || 'Could not resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const safeRedirectQuery = (() => {
    const sr = resolveSafeRedirect();
    return sr ? `?redirect=${encodeURIComponent(sr)}` : '';
  })();

  const handleGoToSignup = () => {
    const trimmed = loginIdentifier.trim();
    if (trimmed.includes('@')) {
      setEmail((prev) => prev || trimmed);
    } else if (/\d{6,}/.test(trimmed)) {
      setPhone((prev) => prev || trimmed);
    }
    switchTab('signup');
  };

  const isAccountNotFoundError =
    Boolean(error) && /not found|no account|sign up|register/i.test(error);

  const inputCls =
    'w-full pl-9 pr-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel focus:outline-none bg-white';

  return (
    <div className={embedded ? 'w-full' : 'min-h-[calc(100dvh-5rem)] flex items-center justify-center px-4 py-4'}>
      <div
        className={`w-full ${
          embedded ? '' : 'max-w-[460px]'
        } bg-white rounded-3xl p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4`}
      >
        {/* Compact Heading & Unified Tab Switcher */}
        <div className="space-y-3">
          <div className="text-center space-y-1">
            <h1 className="font-heading text-xl sm:text-2xl text-brand-chocolate font-bold">
              {activeTab === 'login' ? 'Login' : 'Create Account'}
            </h1>
            <p className="text-xs text-brand-chocolate/70 font-medium">
              {activeTab === 'login'
                ? "Welcome back! Sign in to order cakes or switch to Sign Up if you are new."
                : "New to Chef's Cake World? Create your account in seconds."}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Account authentication options"
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-brand-cream/70 border border-brand-chocolate/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => switchTab('login')}
              className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-brand-chocolate text-brand-gold shadow-xs'
                  : 'text-brand-chocolate/70 hover:text-brand-chocolate'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'signup'}
              onClick={() => switchTab('signup')}
              className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'signup'
                  ? 'bg-brand-chocolate text-brand-gold shadow-xs'
                  : 'text-brand-chocolate/70 hover:text-brand-chocolate'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 text-red-800 text-xs space-y-1.5 border border-red-200 font-medium">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
            {activeTab === 'login' && isAccountNotFoundError && (
              <div className="pl-6">
                {embedded ? (
                  <button
                    type="button"
                    onClick={handleGoToSignup}
                    className="inline-flex items-center gap-1 font-extrabold text-brand-chocolate hover:text-brand-caramel underline cursor-pointer"
                  >
                    <span>New user? Create an account (Sign Up)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <Link
                    href={`/signup${safeRedirectQuery}`}
                    className="inline-flex items-center gap-1 font-extrabold text-brand-chocolate hover:text-brand-caramel underline"
                  >
                    <span>New user? Go to Sign Up page</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        {statusMessage && !error && (
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs flex items-center gap-2 border border-emerald-200 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        )}

        {activeTab === 'login' && forgotPasswordMode ? (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-3">
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-brand-chocolate/10">
              <span className="text-xs font-extrabold text-brand-chocolate">
                Reset Your Password
              </span>
              <button
                type="button"
                onClick={() => {
                  setForgotPasswordMode(false);
                  setResetOtpSent(false);
                  setResetOtpCode('');
                  setError('');
                  setStatusMessage('');
                }}
                className="text-[11px] font-bold text-brand-caramel hover:underline cursor-pointer"
              >
                &larr; Back to Login
              </button>
            </div>

            <div>
              <label htmlFor="auth-reset-identifier" className="text-xs font-bold text-brand-chocolate block mb-1">
                Registered Email or Phone Number *
              </label>
              <div className="relative">
                <input
                  id="auth-reset-identifier"
                  type="text"
                  required
                  disabled={resetOtpSent}
                  placeholder="Enter your email or phone number"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className={`${inputCls} disabled:bg-brand-cream/50`}
                />
                <Mail className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {resetOtpSent && (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="auth-reset-otp" className="text-xs font-bold text-brand-chocolate">
                      Enter 6-Digit Reset OTP *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetOtpSent(false);
                        setResetOtpCode('');
                        setStatusMessage('');
                      }}
                      className="text-[11px] font-bold text-brand-caramel hover:underline cursor-pointer"
                    >
                      Change Email
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="auth-reset-otp"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      placeholder="6-digit code"
                      value={resetOtpCode}
                      onChange={(e) => setResetOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className={`${inputCls} tracking-[0.25em] font-bold`}
                    />
                    <KeyRound className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || loading}
                      onClick={handleResendResetOtp}
                      className="text-[11px] font-bold text-brand-caramel hover:underline disabled:text-brand-chocolate/45 cursor-pointer"
                    >
                      {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-reset-password" className="text-xs font-bold text-brand-chocolate block mb-1">
                    New Password *
                  </label>
                  <div className="relative">
                    <input
                      id="auth-reset-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder="Enter new password (min. 6 chars)"
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      className={`${inputCls} pr-9`}
                    />
                    <Lock className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-chocolate/50 hover:text-brand-chocolate cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-reset-confirm" className="text-xs font-bold text-brand-chocolate block mb-1">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <input
                      id="auth-reset-confirm"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Re-enter new password"
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      className={inputCls}
                    />
                    <Lock className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 min-h-[42px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {loading
                  ? resetOtpSent
                    ? 'Resetting Password...'
                    : 'Sending Reset OTP...'
                  : resetOtpSent
                  ? 'Reset Password'
                  : 'Send Reset OTP'}
              </span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        ) : activeTab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-3">
            {/* Login Method Toggle (Email OTP default, Password option retained) */}
            <div className="flex items-center gap-1.5 bg-brand-cream/60 p-1 rounded-xl border border-brand-chocolate/10 text-xs">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('otp');
                  setLoginOtpSent(false);
                  setLoginOtpCode('');
                  setError('');
                  setStatusMessage('');
                }}
                className={`flex-1 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  loginMethod === 'otp'
                    ? 'bg-white text-brand-chocolate shadow-2xs border border-brand-chocolate/10'
                    : 'text-brand-chocolate/65 hover:text-brand-chocolate'
                }`}
              >
                Email OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('password');
                  setError('');
                  setStatusMessage('');
                }}
                className={`flex-1 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  loginMethod === 'password'
                    ? 'bg-white text-brand-chocolate shadow-2xs border border-brand-chocolate/10'
                    : 'text-brand-chocolate/65 hover:text-brand-chocolate'
                }`}
              >
                Password
              </button>
            </div>

            <div>
              <label htmlFor="auth-login-identifier" className="text-xs font-bold text-brand-chocolate block mb-1">
                Email or Phone Number
              </label>
              <div className="relative">
                <input
                  id="auth-login-identifier"
                  type="text"
                  required
                  disabled={loginMethod === 'otp' && loginOtpSent}
                  placeholder="Email or phone number"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className={`${inputCls} disabled:bg-brand-cream/50`}
                />
                <Mail className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {loginMethod === 'password' ? (
              <>
                <div>
                  <label htmlFor="auth-login-password" className="text-xs font-bold text-brand-chocolate block mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className={`${inputCls} pr-9`}
                    />
                    <Lock className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-chocolate/50 hover:text-brand-chocolate cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-brand-chocolate/75 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="accent-brand-chocolate w-3.5 h-3.5 rounded"
                    />
                    <span>Remember this device</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotPasswordMode(true);
                      setResetOtpSent(false);
                      setResetOtpCode('');
                      setError('');
                      setStatusMessage('');
                    }}
                    className="text-xs font-bold text-brand-caramel hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              </>
            ) : (
              loginOtpSent && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="auth-login-otp" className="text-xs font-bold text-brand-chocolate">
                      Enter 6-Digit Email OTP
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginOtpSent(false);
                        setLoginOtpCode('');
                        setStatusMessage('');
                      }}
                      className="text-[11px] font-bold text-brand-caramel hover:underline cursor-pointer"
                    >
                      Change Email
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="auth-login-otp"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      placeholder="6-digit code"
                      value={loginOtpCode}
                      onChange={(e) => setLoginOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className={`${inputCls} tracking-[0.25em] font-bold`}
                    />
                    <KeyRound className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || loading}
                      onClick={handleResendLoginOtp}
                      className="text-[11px] font-bold text-brand-caramel hover:underline disabled:text-brand-chocolate/45 cursor-pointer"
                    >
                      {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                    </button>
                  </div>
                </div>
              )
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 min-h-[42px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {loading
                  ? loginMethod === 'otp' && !loginOtpSent
                    ? 'Sending OTP...'
                    : 'Verifying...'
                  : loginMethod === 'otp'
                  ? loginOtpSent
                    ? 'Verify OTP & Login'
                    : 'Send Login OTP'
                  : 'Login'}
              </span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            {/* Clear New User Prompt -> Go to Sign Up Page */}
            <div className="pt-3 mt-1 border-t border-brand-chocolate/10">
              <div className="p-3 rounded-2xl bg-brand-cream/65 border border-brand-chocolate/12 text-center space-y-1.5">
                <p className="text-xs font-semibold text-brand-chocolate/80">
                  New to Chef&apos;s Cake World? Create an account to place cake orders and save your delivery address.
                </p>
                {embedded ? (
                  <button
                    type="button"
                    onClick={handleGoToSignup}
                    className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold text-brand-chocolate hover:text-brand-caramel underline cursor-pointer"
                  >
                    <span>Create New Account (Sign Up)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <Link
                    href={`/signup${safeRedirectQuery}`}
                    className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold text-brand-chocolate hover:text-brand-caramel underline"
                  >
                    <span>New user? Go to Sign Up page</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSignUpSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="auth-signup-name" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <input
                    id="auth-signup-name"
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputCls}
                  />
                  <User className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label htmlFor="auth-signup-phone" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Phone Number *
                </label>
                <div className="relative">
                  <input
                    id="auth-signup-phone"
                    type="tel"
                    required
                    placeholder="Enter your mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputCls}
                  />
                  <Phone className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="auth-signup-email" className="text-xs font-bold text-brand-chocolate block mb-1">
                Email Address *
              </label>
              <div className="relative">
                <input
                  id="auth-signup-email"
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                />
                <Mail className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="auth-signup-password" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="auth-signup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Min. 6 chars"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputCls} pr-9`}
                  />
                  <Lock className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-chocolate/50 hover:text-brand-chocolate cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="auth-signup-confirm" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    id="auth-signup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputCls}
                  />
                  <Lock className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-brand-chocolate/80 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                required
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="accent-brand-chocolate w-3.5 h-3.5 shrink-0 rounded"
              />
              <span>
                I agree to the{' '}
                <Link href="/about" className="text-brand-caramel font-semibold hover:underline">
                  Terms &amp; Privacy Policy
                </Link>
              </span>
            </label>

            {signupOtpSent && (
              <div className="p-3 rounded-2xl bg-brand-cream/60 border border-brand-chocolate/15 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="auth-signup-otp" className="text-xs font-bold text-brand-chocolate">
                    Enter 6-Digit Email OTP
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSignupOtpSent(false);
                      setSignupOtpCode('');
                      setStatusMessage('');
                    }}
                    className="text-[11px] font-bold text-brand-caramel hover:underline cursor-pointer"
                  >
                    Edit Details
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="auth-signup-otp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    placeholder="6-digit OTP"
                    value={signupOtpCode}
                    onChange={(e) => setSignupOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className={`${inputCls} tracking-[0.25em] font-bold`}
                  />
                  <KeyRound className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || loading}
                    onClick={handleResendSignupOtp}
                    className="text-[11px] font-bold text-brand-caramel hover:underline disabled:text-brand-chocolate/45 cursor-pointer"
                  >
                    {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 min-h-[42px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {loading
                  ? signupOtpSent
                    ? 'Verifying & Signing Up...'
                    : 'Sending OTP...'
                  : signupOtpSent
                  ? 'Verify OTP & Sign Up'
                  : 'Send OTP & Continue'}
              </span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="pt-3 mt-1 border-t border-brand-chocolate/10 text-center">
              <p className="text-xs text-brand-chocolate/75 font-medium">
                Already have an account?{' '}
                {embedded ? (
                  <button
                    type="button"
                    onClick={() => switchTab('login')}
                    className="font-extrabold text-brand-chocolate hover:text-brand-caramel underline cursor-pointer"
                  >
                    Login here
                  </button>
                ) : (
                  <Link
                    href={`/login${safeRedirectQuery}`}
                    className="font-extrabold text-brand-chocolate hover:text-brand-caramel underline"
                  >
                    Login here
                  </Link>
                )}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
