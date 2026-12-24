'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X, Sparkles, ChefHat } from 'lucide-react';
import { useBranch } from '@/context/BranchContext';

export default function WhatsAppConcierge() {
  const pathname = usePathname();
  const { selectedBranch } = useBranch();
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const branchDigits = String(selectedBranch?.rawPhone || selectedBranch?.phone || '9847960677')
    .replace(/\D/g, '')
    .slice(-10);
  const waPhone = branchDigits.length === 10 ? `91${branchDigits}` : '919847960677';

  // Default greeting based on page & matched branch
  const getWhatsAppUrl = () => {
    const branchLabel = selectedBranch ? ` (${selectedBranch.shortName} branch)` : '';
    let message = `Hello Chef's Cake World${branchLabel}! I need help choosing a cake for my upcoming event.`;
    if (pathname.includes('/cakes/')) {
      message = `Hello Chef's Cake World${branchLabel}! I am looking at your cakes and need advice on size and custom options.`;
    } else if (pathname.includes('/custom-cakes')) {
      message = `Hello Chef's Cake World${branchLabel}! I want to order a custom birthday or wedding cake.`;
    }
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 right-5 sm:right-7 z-40 flex flex-col items-end select-none">
      {/* Popover Card */}
      {isOpen && (
        <div className="mb-3 w-72 sm:w-80 rounded-2xl bg-white/95 backdrop-blur-md p-4 border border-brand-chocolate/15 shadow-2xl space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-brand-chocolate/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-chocolate text-brand-gold flex items-center justify-center font-bold text-xs">
                <ChefHat className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-chocolate font-heading">Cake Help Desk</p>
                <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {selectedBranch ? `Connected • ${selectedBranch.shortName}` : 'Online • Kerala Shops'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full text-brand-chocolate/50 hover:text-brand-chocolate hover:bg-brand-peach/40 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-brand-chocolate/80 leading-relaxed font-body">
            Need help picking a cake weight, flavor, or midnight delivery time? Chat with us on WhatsApp.
          </p>

          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      )}

      {/* Main Floating Trigger Button */}
      <div className="flex items-center gap-2">
        {!isOpen && (
          <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-brand-chocolate/10 shadow-md text-[11px] font-semibold text-brand-chocolate">
            <Sparkles className="w-3 h-3 text-brand-caramel" />
            <span>Need Cake Advice?</span>
          </span>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open Cake Concierge"
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white shadow-xl border-2 border-brand-gold/40 flex items-center justify-center transition-all duration-300 active:scale-95 group relative"
        >
          <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7" />
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#25D366] border-2 border-white" />
        </button>
      </div>
    </div>
  );
}

