'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 bg-brand-cream text-brand-chocolate">
      <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-brand-chocolate/12 shadow-cake-soft text-center space-y-4">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-brand-chocolate">
          Something went wrong
        </h2>
        <p className="text-xs sm:text-sm text-brand-chocolate/75 font-body leading-relaxed">
          {error?.message || 'We hit a temporary issue loading this page. Please try refreshing.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-full bg-brand-chocolate text-brand-gold text-xs sm:text-sm font-bold hover:bg-brand-caramel hover:text-white transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full bg-brand-peach text-brand-chocolate text-xs sm:text-sm font-bold hover:bg-brand-peach/80 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
