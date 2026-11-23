'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
  Sparkles
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, user, isAdmin } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // If already logged in, redirect
  if (user) {
    if (isAdmin) {
      router.push('/admin');
    } else {
      router.push('/account');
    }
    return null;
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(loginIdentifier, loginPassword);
      if (loginIdentifier.toLowerCase().includes('admin') || loginPassword === 'AdminPassword@123') {
        router.push('/admin');
      } else {
        router.push('/account');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please verify your email/phone and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdminLogin = async () => {
    setError('');
    setLoading(true);
    setLoginIdentifier('admin@chefscakeworld.com');
    setLoginPassword('AdminPassword@123');
    try {
      await login('admin@chefscakeworld.com', 'AdminPassword@123');
      router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Error signing in as administrator.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCustomerLogin = async () => {
    setError('');
    setLoading(true);
    setLoginIdentifier('rahul.nair@gmail.com');
    setLoginPassword('Password@123');
    try {
      await login('rahul.nair@gmail.com', 'Password@123');
      router.push('/account');
    } catch (err: any) {
      setError(err.message || 'Error signing in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center max-w-md mx-auto px-4 py-12 sm:py-16">
      {/* Brand Header */}
      <div className="text-center space-y-2 mb-6">
        <Link href="/" className="inline-block group">
          <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mx-auto group-hover:scale-105 transition-transform">
            <img
              src="/logo/chefcake.png"
              alt="Chef's Cake World Logo"
              className="w-full h-full object-contain drop-shadow-md"
            />
          </div>
        </Link>
        <span className="text-[10px] uppercase font-bold text-brand-caramel tracking-[0.2em] block">
          Artisan Atelier Access
        </span>
        <h1 className="font-heading text-2xl sm:text-3xl text-brand-chocolate font-bold">
          Welcome Back
        </h1>
        <p className="text-xs sm:text-sm text-brand-chocolate/70 max-w-xs mx-auto font-body">
          Sign in to view your orders, live bakery timeline, or access administrative operations.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-2xl bg-red-50 text-red-800 text-xs flex items-center gap-2 border border-red-200 font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Login Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft space-y-5">
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-brand-chocolate block mb-1">
              Email Address or Phone Number
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="e.g. admin@chefscakeworld.com or 9847960677"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel focus:outline-none"
              />
              <Mail className="w-4 h-4 text-brand-chocolate/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-brand-chocolate">Password</label>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel focus:outline-none"
              />
              <Lock className="w-4 h-4 text-brand-chocolate/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-chocolate/50 hover:text-brand-chocolate"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-brand-chocolate/75 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-brand-chocolate w-4 h-4 rounded"
              />
              <span>Remember this device</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 min-h-[46px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* 1-Click Fast Demo Credentials Section */}
        <div className="pt-4 border-t border-brand-chocolate/10 space-y-2">
          <p className="text-[11px] text-center uppercase tracking-wider font-bold text-brand-chocolate/50">
            Quick One-Click Demo Access
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleQuickAdminLogin}
              disabled={loading}
              className="py-2.5 px-3 rounded-xl bg-brand-peach/80 hover:bg-brand-peach border border-brand-chocolate/15 text-brand-chocolate text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs hover:border-brand-caramel"
            >
              <ShieldCheck className="w-4 h-4 text-brand-caramel" />
              <span>Admin Portal Demo</span>
            </button>

            <button
              type="button"
              onClick={handleQuickCustomerLogin}
              disabled={loading}
              className="py-2.5 px-3 rounded-xl bg-white hover:bg-brand-cream/60 border border-brand-chocolate/15 text-brand-chocolate text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs hover:border-brand-caramel"
            >
              <User className="w-4 h-4 text-brand-caramel" />
              <span>Customer Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Switch to Sign Up */}
      <div className="text-center mt-6">
        <p className="text-xs sm:text-sm text-brand-chocolate/75">
          New to Chef&apos;s Cake World?{' '}
          <Link
            href="/signup"
            className="font-bold text-brand-caramel hover:text-brand-chocolate hover:underline transition-colors ml-1"
          >
            Create an Account Here
          </Link>
        </p>
      </div>
    </div>
  );
}
