'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Store, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';

export default function StorePanelsDirectoryPage() {
  const router = useRouter();
  const { user, isAdmin, isStoreManager, loading: authLoading } = useAuth();
  const { branches } = useBranch();

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      router.push('/login');
      return;
    }
    if (isStoreManager && user?.branchCode) {
      router.replace(`/admin/store/${user.branchCode}`);
    }
  }, [authLoading, isAdmin, isStoreManager, user, router]);

  if (authLoading || !isAdmin) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-chocolate/10">
        <div>
          <h1 className="font-heading text-[clamp(1.375rem,3.2vw,2rem)] text-brand-chocolate font-bold">
            Individual Store Admin Panels ({branches.length})
          </h1>
          <p className="text-xs sm:text-sm text-brand-chocolate/70 mt-1">
            Open any store&apos;s separate panel to update cake stock, store prices, PIN codes, and store orders.
          </p>
        </div>
        <Link
          href="/admin"
          className="px-4 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white inline-flex items-center gap-1.5 self-start"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Main Admin Panel</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {branches.map((branch) => (
          <div
            key={branch.branchCode}
            className="bg-white rounded-2xl p-5 border border-brand-chocolate/10 shadow-cake-soft flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded bg-brand-chocolate text-brand-gold text-[10px] font-bold">
                  {branch.branchCode}
                </span>
                <span className="text-[11px] font-semibold text-brand-caramel">
                  {branch.serviceablePincodes.length} PINs
                </span>
              </div>
              <h2 className="font-heading text-lg font-bold text-brand-chocolate">
                {branch.shortName} Store
              </h2>
              <p className="text-xs text-brand-chocolate/70 line-clamp-2">{branch.address}</p>
            </div>

            <Link
              href={`/admin/store/${branch.branchCode}`}
              className="w-full py-2.5 px-4 rounded-xl bg-brand-cream hover:bg-brand-chocolate text-brand-chocolate hover:text-brand-gold text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Open {branch.shortName} Panel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
