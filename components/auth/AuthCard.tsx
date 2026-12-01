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
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface AuthCardProps {
  initialTab?: 'login' | 'signup';
}

/** Unified single-screen authentication card supporting both Sign In and Sign Up. */
export default function AuthCard({ initialTab = 'login' }: AuthCardProps) {
  const router = useRouter();
  const { login, register, user, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign In state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Sign Up state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  useEffect(() => {
    setActiveTab(initialTab);
    setError('');
  }, [initialTab]);

  useEffect(() => {
    if (user) {
      router.push(isAdmin ? '/admin' : '/account');
    }
  }, [user, isAdmin, router]);

  if (user) return null;

  const switchTab = (tab: 'login' | 'signup') => {
    setActiveTab(tab);
    setError('');
    setShowPassword(false);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(loginIdentifier, loginPassword);
      const goesToAdmin =
        loginIdentifier.toLowerCase().includes('admin') ||
        loginPassword === 'AdminPassword@123';
      router.push(goesToAdmin ? '/admin' : '/account');
    } catch (err: any) {
      setError(err.message || 'Invalid login details. Please check your email/phone and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: 'admin' | 'customer') => {
    const id = role === 'admin' ? 'admin@chefscakeworld.com' : 'rahul.nair@gmail.com';
    const pass = role === 'admin' ? 'AdminPassword@123' : 'Password@123';
    setError('');
    setLoading(true);
    setLoginIdentifier(id);
    setLoginPassword(pass);
    try {
      await login(id, pass);
      router.push(role === 'admin' ? '/admin' : '/account');
    } catch (err: any) {
      setError(err.message || 'Could not sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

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
      await register(name, email, phone, password);
      router.push('/account');
    } catch (err: any) {
      setError(err.message || 'Could not create account. Email or phone may already be registered.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full pl-9 pr-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel focus:outline-none bg-white';

  return (
    <div className="min-h-[calc(100dvh-5rem)] flex items-center justify-center px-4 py-4">
      <div className="w-full max-w-[460px] bg-white rounded-3xl p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
        {/* Compact Heading & Unified Tab Switcher */}
        <div className="space-y-3">
          <h1 className="font-heading text-xl sm:text-2xl text-brand-chocolate font-bold text-center">
            {activeTab === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h1>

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
              Sign In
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
          <div className="p-2.5 rounded-xl bg-red-50 text-red-800 text-xs flex items-center gap-2 border border-red-200 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'login' ? (
          <div className="space-y-4">
            <form onSubmit={handleLoginSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Email or Phone Number
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Email or phone number"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className={inputCls}
                  />
                  <Mail className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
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

              <label className="flex items-center gap-2 text-xs text-brand-chocolate/75 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-brand-chocolate w-3.5 h-3.5 rounded"
                />
                <span>Remember this device</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 min-h-[42px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? 'Signing In...' : 'Sign In'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="pt-3 border-t border-brand-chocolate/10 space-y-2">
              <p className="text-[10px] text-center uppercase tracking-wider font-bold text-brand-chocolate/50">
                Quick Demo Access
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin')}
                  disabled={loading}
                  className="py-2 px-2.5 rounded-xl bg-brand-peach/80 hover:bg-brand-peach border border-brand-chocolate/15 text-brand-chocolate text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
                  <span>Admin Demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('customer')}
                  disabled={loading}
                  className="py-2 px-2.5 rounded-xl bg-white hover:bg-brand-cream/60 border border-brand-chocolate/15 text-brand-chocolate text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
                  <span>Customer Demo</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSignUpSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputCls}
                  />
                  <User className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Phone Number *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputCls}
                  />
                  <Phone className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-brand-chocolate block mb-1">
                Email Address *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                />
                <Mail className="w-4 h-4 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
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
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 min-h-[42px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
