'use client';

import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Store,
  Clock,
  Truck,
  Phone,
  X,
  CheckCircle2,
  AlertCircle,
  Search,
  ArrowRight,
} from 'lucide-react';
import { useBranch } from '@/context/BranchContext';
import { NearestBranchResult } from '@/lib/branchesData';

const QUICK_PINCODES = [
  { pin: '695101', label: 'Attingal' },
  { pin: '695582', label: 'Ambalathinkara' },
  { pin: '695011', label: 'Kumarapuram' },
  { pin: '695301', label: 'Vetturoad' },
];

/** Global popup shown on first visit (or via Change PIN) to find the user's nearest branch. */
export default function WelcomePincodePopup() {
  const {
    pincode,
    branchResult,
    isPopupOpen,
    closePopup,
    applyPincode,
    confirmBranchChoice,
  } = useBranch();

  const [pinInput, setPinInput] = useState(pincode || '');
  const [matchedResult, setMatchedResult] = useState<NearestBranchResult | null>(branchResult);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isPopupOpen) {
      setPinInput(pincode || '');
      setMatchedResult(branchResult);
      setError('');
    }
  }, [isPopupOpen, pincode, branchResult]);

  if (!isPopupOpen) return null;

  const handleLookup = (pinToCheck: string) => {
    const cleanPin = pinToCheck.replace(/\D/g, '').trim();
    if (cleanPin.length !== 6) {
      setError('Please enter a valid 6-digit PIN code (for example, 695101).');
      return;
    }
    const found = applyPincode(cleanPin);
    if (!found) {
      setError('Could not find a shop for this PIN code. Please check the number.');
      return;
    }
    setError('');
    setMatchedResult(found);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLookup(pinInput);
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pincode-popup-title"
    >
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-brand-chocolate/15 overflow-hidden">
        {/* Header */}
        <div className="bg-brand-chocolate text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-brand-gold" />
            </div>
            <div>
              <h2 id="pincode-popup-title" className="font-heading text-base sm:text-lg font-bold leading-tight">
                Find Your Nearest Shop
              </h2>
              <p className="text-[11px] text-white/75">
                Enter your PIN code for local stock &amp; fast delivery
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closePopup}
            aria-label="Close PIN code popup"
            className="p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {!matchedResult ? (
            <>
              <p className="text-xs sm:text-sm text-brand-chocolate/80 leading-relaxed">
                Share your 6-digit delivery PIN code to see your nearest Chef&apos;s Cake World kitchen and shop only items ready near you.
              </p>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoFocus
                    placeholder="Enter 6-digit PIN code (e.g. 695101)"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value.replace(/\D/g, ''));
                      if (error) setError('');
                    }}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-brand-chocolate/25 text-sm font-bold text-brand-chocolate tracking-wider focus:ring-2 focus:ring-brand-caramel focus:outline-none placeholder:font-normal placeholder:tracking-normal"
                  />
                  <Search className="w-4 h-4 text-brand-chocolate/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>

                {error && (
                  <div className="p-2.5 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2 border border-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white font-bold text-sm transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Store className="w-4 h-4" />
                  <span>Check Nearest Branch</span>
                </button>
              </form>

              {/* Quick Area Pins */}
              <div className="pt-1 space-y-1.5">
                <span className="text-[10px] uppercase tracking-wider font-bold text-brand-chocolate/55 block">
                  Popular Delivery Areas
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PINCODES.map((item) => (
                    <button
                      key={item.pin}
                      type="button"
                      onClick={() => {
                        setPinInput(item.pin);
                        handleLookup(item.pin);
                      }}
                      className="px-2.5 py-1 rounded-full bg-brand-cream hover:bg-brand-peach/60 border border-brand-chocolate/15 text-[11px] font-semibold text-brand-chocolate transition-colors cursor-pointer"
                    >
                      {item.pin} ({item.label})
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-brand-chocolate/10 text-center">
                <button
                  type="button"
                  onClick={closePopup}
                  className="text-xs font-semibold text-brand-chocolate/65 hover:text-brand-chocolate hover:underline cursor-pointer"
                >
                  Browse Full Website Without PIN
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {/* Matched Branch Summary */}
              <div className="p-3.5 rounded-2xl bg-brand-cream/60 border border-brand-chocolate/15 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Nearest Branch Found</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-chocolate text-brand-gold text-[10px] font-bold">
                    PIN {pinInput || pincode}
                  </span>
                </div>

                <div className="flex gap-3 items-center">
                  <img
                    src={matchedResult.branch.image || '/Branches/Ambalathinkara.webp'}
                    alt={matchedResult.branch.name}
                    className={`w-16 h-16 rounded-xl shrink-0 border border-brand-chocolate/10 ${
                      matchedResult.branch.imageZoomOut ? 'object-contain bg-brand-chocolate/10' : 'object-cover'
                    }`}
                  />
                  <div className="min-w-0">
                    <h3 className="font-heading text-base font-bold text-brand-chocolate leading-snug">
                      {matchedResult.branch.name}
                    </h3>
                    <p className="text-[11px] text-brand-chocolate/75 line-clamp-2 mt-0.5">
                      {matchedResult.branch.address}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                  <div className="bg-white rounded-xl p-2 border border-brand-chocolate/10">
                    <span className="text-brand-chocolate/60 flex items-center gap-1 text-[10px]">
                      <Clock className="w-3 h-3 text-brand-caramel" /> Delivery
                    </span>
                    <strong className="text-brand-chocolate font-bold block mt-0.5">
                      {matchedResult.estimatedDeliveryHours} Hours
                    </strong>
                  </div>
                  <div className="bg-white rounded-xl p-2 border border-brand-chocolate/10">
                    <span className="text-brand-chocolate/60 flex items-center gap-1 text-[10px]">
                      <Truck className="w-3 h-3 text-brand-caramel" /> Fee
                    </span>
                    <strong className="text-brand-chocolate font-bold block mt-0.5">
                      ₹{matchedResult.deliveryFee}
                    </strong>
                  </div>
                  <div className="bg-white rounded-xl p-2 border border-brand-chocolate/10">
                    <span className="text-brand-chocolate/60 flex items-center gap-1 text-[10px]">
                      <Phone className="w-3 h-3 text-brand-caramel" /> Call
                    </span>
                    <strong className="text-brand-chocolate font-bold block mt-0.5 truncate">
                      {matchedResult.branch.shortName}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Prompt user whether to browse ONLY items for this nearest branch */}
              <div className="space-y-2.5">
                <p className="text-xs sm:text-sm font-semibold text-brand-chocolate text-center">
                  Do you want to shop and browse only items available at <span className="text-brand-caramel font-bold">{matchedResult.branch.shortName}</span>?
                </p>

                <button
                  type="button"
                  onClick={() => confirmBranchChoice(true, matchedResult)}
                  className="w-full py-3 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white font-bold text-xs sm:text-sm transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Yes, Browse {matchedResult.branch.shortName} Only</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => confirmBranchChoice(false, matchedResult)}
                  className="w-full py-2.5 rounded-xl bg-white hover:bg-brand-peach/40 text-brand-chocolate font-bold text-xs border border-brand-chocolate/20 transition-colors cursor-pointer"
                >
                  No, Show All Shops (Keep PIN for Delivery)
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMatchedResult(null);
                    setError('');
                  }}
                  className="text-xs font-semibold text-brand-caramel hover:underline cursor-pointer"
                >
                  Try a Different PIN Code
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
