'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  Navigation,
  Store,
  AlertCircle,
  MessageCircle,
} from 'lucide-react';
import { BranchItem, findNearestBranchByPincode, formatWhatsAppDigits } from '@/lib/branchesData';
import { useBranch } from '@/context/BranchContext';
import PincodeCheckerModal from '@/components/common/PincodeCheckerModal';
import { trackMetaEvent } from '@/components/analytics/MetaPixel';

export default function ContactPage() {
  const { branches, pincode: savedPincode, applyPincode } = useBranch();
  const [submitted, setSubmitted] = useState(false);
  const [submittedBranch, setSubmittedBranch] = useState<BranchItem | null>(null);
  const [submittedWaUrl, setSubmittedWaUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [highlightedCode, setHighlightedCode] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    pincode: '',
    message: '',
  });

  useEffect(() => {
    if (savedPincode && !formData.pincode) {
      setFormData((prev) => ({ ...prev, pincode: savedPincode }));
    }
  }, [savedPincode, formData.pincode]);

  const cleanPincode = formData.pincode.replace(/\D/g, '').trim();

  const nearestMatch = useMemo(() => {
    if (cleanPincode.length !== 6) return null;
    return findNearestBranchByPincode(cleanPincode, branches);
  }, [cleanPincode, branches]);

  useEffect(() => {
    if (nearestMatch?.branch?.branchCode) {
      setHighlightedCode(nearestMatch.branch.branchCode);
    }
  }, [nearestMatch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setFormError('Please fill in your name, phone number, and message.');
      return;
    }

    if (cleanPincode.length !== 6 || !nearestMatch?.branch) {
      setFormError('Please enter a valid 6-digit PIN code so we can route your message to your nearest branch.');
      return;
    }

    const assignedBranch = nearestMatch.branch;
    applyPincode(cleanPincode);

    const waDigits = formatWhatsAppDigits(assignedBranch.rawPhone || assignedBranch.phone);
    const waText = [
      `Contact Inquiry - Chef's Cake World`,
      `Branch: ${assignedBranch.name}`,
      `PIN Code: ${cleanPincode}`,
      ``,
      `Name: ${formData.name.trim()}`,
      `Phone: ${formData.phone.trim()}`,
      `Message: ${formData.message.trim()}`,
    ]
      .join('\n');

    const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`;
    trackMetaEvent('Lead', {
      content_name: `Contact Inquiry (${assignedBranch.shortName})`,
      content_category: 'Contact Us',
    });
    if (typeof window !== 'undefined') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }

    setSubmittedBranch(assignedBranch);
    setSubmittedWaUrl(waUrl);
    setSubmitted(true);
  };

  const handleBranchFound = (branchCode: string) => {
    setHighlightedCode(branchCode);
    const element = document.getElementById(`contact-branch-${branchCode}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-10 sm:space-y-14">
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <h1 className="font-heading text-brand-chocolate text-[clamp(1.625rem,4vw,2.85rem)] leading-tight">
          Contact Us
        </h1>
        <p className="text-xs sm:text-base text-brand-chocolate/80 leading-relaxed font-body">
          Have an inquiry regarding wedding cake consultations, custom designer tiers, or direct store pickup? Call our local kitchens directly or message our central customer concierge.
        </p>
      </div>

      {/* Pincode Store Finder Feature */}
      <div className="max-w-3xl mx-auto">
        <PincodeCheckerModal onBranchFound={handleBranchFound} />
      </div>

      {/* Contact Form & Main Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Contact Info (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft space-y-5 sm:space-y-6">
          <h2 className="font-heading text-[clamp(1.1875rem,3vw,1.5rem)] leading-tight text-brand-chocolate pb-3 border-b border-brand-chocolate/10">
            Headquarters &amp; Direct Support
          </h2>

          <div className="space-y-4 text-xs sm:text-sm text-brand-chocolate/80">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-caramel shrink-0" />
                <span className="font-bold text-brand-chocolate">Branch-Wise Contact Numbers:</span>
              </div>
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                {branches.map((b: BranchItem) => (
                  <a
                    key={b.branchCode}
                    href={`tel:${b.rawPhone}`}
                    className="p-2.5 rounded-xl bg-brand-cream/60 hover:bg-brand-peach/50 border border-brand-chocolate/12 transition-colors flex flex-col gap-0.5"
                  >
                    <span className="text-[11px] font-bold text-brand-chocolate truncate">
                      {b.shortName}
                    </span>
                    <span className="text-xs font-extrabold text-brand-caramel">
                      {b.phone}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-brand-caramel shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-brand-chocolate block">Email Inquiries:</span>
                <a
                  href="mailto:chefs.cakeworld@gmail.com"
                  className="font-medium text-brand-chocolate hover:text-brand-caramel hover:underline"
                >
                  chefs.cakeworld@gmail.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-brand-caramel shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-brand-chocolate block">Operational Hours:</span>
                <p className="font-medium text-brand-chocolate">Monday to Sunday &bull; 09:00 AM to 11:30 PM</p>
                <span className="text-[11px] text-brand-chocolate/60">Includes 2-Hour Express &amp; Midnight Delivery (11 PM to 12 AM)</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-brand-caramel shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-brand-chocolate block">Central Location:</span>
                <p className="font-medium text-brand-chocolate">Alamcode Junction, NH66, Thiruvananthapuram, Kerala 695102</p>
              </div>
            </div>
          </div>
        </div>

        {/* Message Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-brand-caramel mx-auto" />
              <h3 className="font-heading text-2xl text-brand-chocolate">Message Sent to Nearest Branch!</h3>
              <p className="text-xs sm:text-sm text-brand-chocolate/75 max-w-md mx-auto">
                Your inquiry for PIN <strong>{cleanPincode}</strong> has been routed exclusively to{' '}
                <strong>{submittedBranch?.name}</strong> ({submittedBranch?.phone}).
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {submittedWaUrl && (
                  <a
                    href={submittedWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open Branch WhatsApp</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData((prev) => ({ ...prev, message: '' }));
                  }}
                  className="px-5 py-2.5 rounded-xl bg-brand-cream hover:bg-brand-peach/60 text-brand-chocolate text-xs font-bold border border-brand-chocolate/15 cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-heading text-xl sm:text-2xl text-brand-chocolate pb-2 border-b border-brand-chocolate/10">
                Send Us a Message
              </h2>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="text-xs font-bold text-brand-chocolate block mb-1">Your Name *</label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-2 focus:ring-brand-caramel focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-phone" className="text-xs font-bold text-brand-chocolate block mb-1">Phone Number *</label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    placeholder="Enter your mobile number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-2 focus:ring-brand-caramel focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-pincode" className="text-xs font-bold text-brand-chocolate block mb-1">Delivery / Area PIN Code *</label>
                  <input
                    id="contact-pincode"
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    placeholder="Enter 6-digit PIN code"
                    value={formData.pincode}
                    onChange={(e) => {
                      setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') });
                      if (formError) setFormError('');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-bold text-brand-chocolate focus:ring-2 focus:ring-brand-caramel focus:outline-none placeholder:font-normal"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="text-xs font-bold text-brand-chocolate block mb-1">Email Address</label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-2 focus:ring-brand-caramel focus:outline-none"
                  />
                </div>
              </div>

              {/* Matched Nearest Branch Routing Display */}
              {nearestMatch?.branch ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50/75 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 block">
                      Routed to Your Nearest Branch (PIN {cleanPincode})
                    </span>
                    <strong className="text-brand-chocolate font-bold text-sm block mt-0.5">
                      {nearestMatch.branch.name}
                    </strong>
                    <span className="text-[11px] text-brand-chocolate/70 block">
                      {nearestMatch.branch.address}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{nearestMatch.branch.phone}</span>
                  </span>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-brand-peach/50 border border-brand-chocolate/15 text-[11px] text-brand-chocolate/80 flex items-center gap-2 font-medium">
                  <MapPin className="w-4 h-4 text-brand-caramel shrink-0" />
                  <span>Enter your valid 6-digit PIN code above to assign and send this message to your nearest branch.</span>
                </div>
              )}

              <div>
                <label htmlFor="contact-message" className="text-xs font-bold text-brand-chocolate block mb-1">Your Message *</label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  placeholder="Tell us about your celebration, flavor requests, or preferred delivery timing..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full p-3.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-2 focus:ring-brand-caramel focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 min-h-[48px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {nearestMatch?.branch
                    ? `Send to ${nearestMatch.branch.shortName} Branch`
                    : 'Send to Nearest Branch'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ALL BRANCHES DIRECTORY IN CONTACT PAGE */}
      <div className="space-y-6 pt-4">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase font-bold text-brand-caramel tracking-widest block">
            Direct Branch Kitchen Numbers
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl text-brand-chocolate">
            Connect Directly With Your Local Kitchen
          </h2>
          <p className="text-xs sm:text-sm text-brand-chocolate/70">
            For urgent orders, custom icing inscriptions, or curbside pickups, call our local pastry chefs directly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((b: BranchItem) => {
            const isHighlighted = highlightedCode === b.branchCode;

            return (
              <div
                id={`contact-branch-${b.branchCode}`}
                key={b.branchCode}
                className={`group/card bg-white rounded-3xl p-5 sm:p-6 border transition-all flex flex-col justify-between relative ${
                  isHighlighted
                    ? 'border-brand-caramel ring-4 ring-brand-peach/60 shadow-xl scale-[1.02]'
                    : 'border-brand-chocolate/10 shadow-cake-soft hover:shadow-cake-hover'
                }`}
              >
                {isHighlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-brand-chocolate text-brand-gold text-[11px] font-bold shadow-md flex items-center gap-1.5 whitespace-nowrap">
                    <Store className="w-3.5 h-3.5" />
                    <span>Your Nearest Matched Store</span>
                  </div>
                )}

                <div className="space-y-3">
                  {/* Branch Photo */}
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-brand-chocolate/5 mb-1">
                    {b.imageZoomOut && (
                      <Image
                        src={b.image || '/Branches/Ambalathinkara.webp'}
                        alt=""
                        aria-hidden="true"
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 310px"
                        quality={60}
                        loading="lazy"
                        className="object-cover blur-md scale-110 opacity-45 pointer-events-none"
                      />
                    )}
                    <Image
                      src={b.image || '/Branches/Ambalathinkara.webp'}
                      alt={b.name}
                      fill
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 310px"
                      quality={80}
                      loading="lazy"
                      className={`relative z-[1] transition-transform duration-500 ease-out ${
                        b.imageZoomOut
                          ? 'object-contain group-hover/card:scale-[1.03]'
                          : 'object-cover group-hover/card:scale-105'
                      }`}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md bg-brand-peach text-brand-chocolate font-bold text-xs">
                      {b.shortName}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-brand-chocolate/80 font-medium flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
                        Eggless Ready
                      </span>
                      <span className="text-[11px] text-green-700 font-semibold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        Open Now
                      </span>
                    </div>
                  </div>

                  <h3 className="font-heading text-lg text-brand-chocolate">
                    {b.name}
                  </h3>

                  <div className="space-y-2 text-xs text-brand-chocolate/80">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-brand-caramel shrink-0 mt-0.5" />
                      <span>{b.address}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-brand-caramel shrink-0" />
                      <a
                        href={`tel:${b.rawPhone}`}
                        className="font-bold text-sm text-brand-chocolate hover:text-brand-caramel underline decoration-brand-caramel/40"
                      >
                        {b.phone}
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-brand-caramel shrink-0" />
                      <span>{b.openingHours}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-brand-chocolate/10 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={`tel:${b.rawPhone}`}
                    className="py-2.5 px-4 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call ({b.phone})</span>
                  </a>

                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(b.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-white hover:bg-brand-peach/40 text-brand-chocolate font-semibold text-xs border border-brand-chocolate/15 transition-colors flex items-center gap-1"
                  >
                    <Navigation className="w-3.5 h-3.5 text-brand-caramel" />
                    <span>Directions</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
