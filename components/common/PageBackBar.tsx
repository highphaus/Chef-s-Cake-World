'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

/** Global Back button rendered at the top of every subpage (hidden on the homepage). */
export default function PageBackBar() {
  const pathname = usePathname();
  const router = useRouter();

  if (!pathname || pathname === '/') return null;

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
      return;
    }
    if (pathname.startsWith('/admin/') && pathname !== '/admin') {
      router.push('/admin');
      return;
    }
    router.push('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4">
      <button
        type="button"
        onClick={handleBack}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-brand-peach/70 border border-brand-chocolate/15 text-brand-chocolate text-xs font-bold shadow-2xs transition-colors cursor-pointer active:scale-95 min-h-[34px]"
        aria-label="Go back to previous page"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-brand-caramel" />
        <span>Back</span>
      </button>
    </div>
  );
}
