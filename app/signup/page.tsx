'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, Phone, User, AlertCircle, ArrowRight, Eye, EyeOff, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function SignUpPage() {
  const router = useRouter();
  const { register, user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [whatsappUpdates, setWhatsappUpdates] = useState(true);

  // If already logged in, redirect to account
  if (user) {
    router.push('/account');
    return null;
  }

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (!agreeTerms) {
      setError('Please agree to the Terms & Privacy Policy to proceed.');
      return;
    }

    setLoading(true);

    try {
      await register(name, email, phone, password);
      router.push('/account');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Email or phone might already be in use.');
    } finally {
      setLoading(false);
    }
  };

  const fillSampleCustomer = () => {
    setName('Aswathy Radhakrishnan');
    setEmail('aswathy.cakes@gmail.com');
    setPhone('9847960677');
    setPassword('Celebration@2026');
    setConfirmPassword('Celebration@2026');
    setError('');
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center max-w-lg mx-auto px-4 py-12 sm:py-16">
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
          Artisan Atelier Membership
        </span>
        <h1 className="font-heading text-2xl sm:text-3xl text-brand-chocolate font-bold">
          Create Your Account
        </h1>
        <p className="text-xs sm:text-sm text-brand-chocolate/70 max-w-sm mx-auto font-body">
          Order handcrafted celebration cakes, track refrigerated delivery milestones, and save custom event dates.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-2xl bg-red-50 text-red-800 text-xs flex items-center gap-2 border border-red-200 font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Registration Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft space-y-5">
        <form onSubmit={handleSignUpSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="text-xs font-bold text-brand-chocolate block mb-1">
              Full Name *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="e.g. Aswathy Radhakrishnan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel focus:outline-none"
              />
              <User className="w-4 h-4 text-brand-chocolate/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="text-xs font-bold text-brand-chocolate block mb-1">
              Email Address *
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="e.g. aswathy@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel focus:outline-none"
              />
              <Mail className="w-4 h-4 text-brand-chocolate/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Phone / WhatsApp */}
          <div>
            <label className="text-xs font-bold text-brand-chocolate block mb-1">
              Phone Number (WhatsApp for Delivery Updates) *
            </label>
            <div className="relative">
              <input
                type="tel"
                required
                placeholder="e.g. 98479 60677"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel focus:outline-none"
              />
              <Phone className="w-4 h-4 text-brand-chocolate/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-bold text-brand-chocolate block mb-1">
              Create Password (min. 6 characters) *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Choose a secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          {/* Confirm Password */}
          <div>
            <label className="text-xs font-bold text-brand-chocolate block mb-1">
              Confirm Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel focus:outline-none"
              />
              <Lock className="w-4 h-4 text-brand-chocolate/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Checkbox Options */}
          <div className="space-y-2 pt-1 text-xs text-brand-chocolate/80">
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappUpdates}
                onChange={(e) => setWhatsappUpdates(e.target.checked)}
                className="accent-brand-chocolate w-4 h-4 mt-0.5 shrink-0 rounded"
              />
              <span>Send live cake dispatch, baking status &amp; midnight delivery tracker to WhatsApp</span>
            </label>

            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="accent-brand-chocolate w-4 h-4 mt-0.5 shrink-0 rounded"
              />
              <span>
                I agree to the{' '}
                <Link href="/about" className="text-brand-caramel font-semibold hover:underline">
                  Terms of Service
                </Link>{' '}
                and celebration food safety policies.
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 min-h-[46px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
          >
            {loading ? (
              <span>Creating Your Account...</span>
            ) : (
              <>
                <span>Complete Registration</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Autofill Button */}
        <div className="pt-3 border-t border-brand-chocolate/10 text-center">
          <button
            type="button"
            onClick={fillSampleCustomer}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-caramel hover:text-brand-chocolate transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Autofill Sample Customer Details</span>
          </button>
        </div>
      </div>

      {/* Switch to Login Link */}
      <div className="text-center mt-6">
        <p className="text-xs sm:text-sm text-brand-chocolate/75">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-bold text-brand-caramel hover:text-brand-chocolate hover:underline transition-colors ml-1"
          >
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
}
