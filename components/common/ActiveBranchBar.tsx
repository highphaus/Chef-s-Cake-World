'use client';

import React from 'react';
import { MapPin, Store, X } from 'lucide-react';
import { useBranch } from '@/context/BranchContext';

interface ActiveBranchBarProps {
  className?: string;
}

/** Compact banner letting shoppers see, toggle, or change their active nearest-branch filter. */
export default function ActiveBranchBar({ className = '' }: ActiveBranchBarProps) {
  const {
    pincode,
    selectedBranch,
    branchOnlyMode,
    openPopup,
    setBranchOnlyMode,
    clearBranchSelection,
  } = useBranch();

  if (!selectedBranch) return null;

  return (
    <div
      className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm ${
        branchOnlyMode
          ? 'bg-brand-chocolate text-white border-brand-chocolate shadow-md'
          : 'bg-white text-brand-chocolate border-brand-chocolate/15 shadow-xs'
      } ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            branchOnlyMode ? 'bg-white/15 text-brand-gold' : 'bg-brand-peach/70 text-brand-caramel'
          }`}
        >
          <Store className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="font-bold leading-snug truncate">
            {branchOnlyMode
              ? `Shopping Nearest Shop: ${selectedBranch.name}`
              : `Nearest Shop: ${selectedBranch.shortName} (PIN ${pincode})`}
          </p>
          <p
            className={`text-[11px] truncate ${
              branchOnlyMode ? 'text-white/80' : 'text-brand-chocolate/70'
            }`}
          >
            {branchOnlyMode
              ? `Showing only cakes, pastries & details available for PIN ${pincode}.`
              : 'Showing all shops. Switch to view only items from your nearest branch.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setBranchOnlyMode(!branchOnlyMode)}
          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
            branchOnlyMode
              ? 'bg-amber-300 text-brand-chocolate hover:bg-amber-200'
              : 'bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white'
          }`}
        >
          {branchOnlyMode ? 'Show All Shops' : `Only ${selectedBranch.shortName}`}
        </button>

        <button
          type="button"
          onClick={openPopup}
          className={`px-3 py-1.5 rounded-xl font-semibold text-xs border transition-colors flex items-center gap-1 cursor-pointer ${
            branchOnlyMode
              ? 'border-white/25 text-white hover:bg-white/10'
              : 'border-brand-chocolate/20 text-brand-chocolate hover:bg-brand-cream'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Change PIN</span>
        </button>

        <button
          type="button"
          onClick={clearBranchSelection}
          aria-label="Clear PIN filter"
          title="Clear location filter"
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            branchOnlyMode
              ? 'text-white/70 hover:text-white hover:bg-white/10'
              : 'text-brand-chocolate/50 hover:text-brand-chocolate hover:bg-brand-cream'
          }`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
