'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ChevronDown,
  Upload,
  ArrowRight,
  MessageCircle,
  Calendar,
  Cake,
  Scale,
  HeartHandshake,
  FileText,
  CheckCircle2
} from 'lucide-react';

const OCCASIONS = [
  'Birthday Celebration',
  'Wedding & Reception',
  'Anniversary Milestone',
  'Baby Shower / Gender Reveal',
  'Engagement & Proposal',
  'Corporate & Grand Opening',
  'Farewell & Graduation',
  'Festival & Family Gathering'
];

const FLAVOURS = [
  { id: 'belgian-truffle', name: 'Belgian Truffle (Dark Ganache)', basePrice: 1499 },
  { id: 'red-velvet', name: 'Red Velvet with Cream Cheese', basePrice: 1599 },
  { id: 'lotus-biscoff', name: 'Lotus Biscoff Speculoos', basePrice: 1699 },
  { id: 'mango-alphonso', name: 'Fresh Alphonso Mango Cream', basePrice: 1549 },
  { id: 'hazelnut-praline', name: 'Nutella Hazelnut Praline', basePrice: 1799 },
  { id: 'black-forest', name: 'Black Forest Royale', basePrice: 1399 },
  { id: 'pistachio-saffron', name: 'Royal Pistachio & Saffron', basePrice: 1849 }
];

const WEIGHTS = [
  { weight: '1 kg', serves: 'Serves 6 - 8 guests', multiplier: 0.8 },
  { weight: '1.5 kg', serves: 'Serves 10 - 12 guests', multiplier: 1 },
  { weight: '2 kg', serves: 'Serves 16 - 20 guests', multiplier: 1.35 },
  { weight: '3+ kg (Tiered)', serves: 'Serves 25 - 35 guests', multiplier: 1.95 }
];

const DIETARY_OPTIONS = [
  { id: 'eggless', label: '100% Pure Eggless (Vegetarian)' },
  { id: 'regular', label: 'Contains Egg (Classic Gourmet)' }
];

function formatPrice(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export default function DirectCakeCustomizer() {
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [selectedFlavourId, setSelectedFlavourId] = useState(FLAVOURS[0].id);
  const [selectedWeightWeight, setSelectedWeightWeight] = useState(WEIGHTS[1].weight);
  const [dietary, setDietary] = useState(DIETARY_OPTIONS[0].id);
  const [cakeMessage, setCakeMessage] = useState('');

  const selectedFlavour = FLAVOURS.find((f) => f.id === selectedFlavourId) || FLAVOURS[0];
  const selectedWeight = WEIGHTS.find((w) => w.weight === selectedWeightWeight) || WEIGHTS[1];
  const isEggless = dietary === 'eggless';

  const estimatedPrice = Math.round(selectedFlavour.basePrice * selectedWeight.multiplier);

  const generateWhatsAppUrl = () => {
    const text = `Hello Chef's Cake World, I would like to order a Custom Cake:
• Occasion: ${occasion}
• Flavour: ${selectedFlavour.name}
• Weight: ${selectedWeight.weight} (${selectedWeight.serves})
• Dietary: ${isEggless ? '100% Pure Eggless' : 'Contains Egg'}
${cakeMessage ? `• Message on Cake: "${cakeMessage}"` : ''}
• Estimated Base Price: ₹${formatPrice(estimatedPrice)}

Please confirm availability and share design options!`;

    return `https://wa.me/919847960677?text=${encodeURIComponent(text)}`;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Form Card styled with the rich footer chocolate palette */}
      <div className="bg-brand-chocolate text-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-brand-caramel/30 shadow-2xl relative overflow-hidden">
        {/* Form Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-brand-caramel/25 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-caramel/25 text-amber-300 text-[11px] font-black uppercase tracking-wider mb-2 border border-brand-caramel/40 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Custom Cake Order Form</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl text-white font-black tracking-tight">
              Customize Your Celebration Cake
            </h2>
            <p className="text-xs sm:text-sm text-brand-cream font-medium mt-1 max-w-xl leading-relaxed">
              Select your event, gourmet flavor, size, and inscription below for an immediate estimate and quick WhatsApp booking.
            </p>
          </div>

          <Link
            href="/custom-cakes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-white transition-colors shrink-0 py-2 px-4 rounded-full border border-amber-300/40 hover:border-amber-300 bg-white/15 hover:bg-white/20 shadow-xs"
          >
            <Upload className="w-3.5 h-3.5 text-amber-300" />
            <span>Upload Photo Moodboard</span>
            <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
          </Link>
        </div>

        {/* Form Content: Left fields grid, Right summary & order card */}
        <form onSubmit={(e) => e.preventDefault()} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-6">
          {/* LEFT COLUMN: Form Dropdowns & Inputs (8 Columns on desktop) */}
          <div className="lg:col-span-8 space-y-4 sm:space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* 1. Occasion Dropdown */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-black text-amber-300 uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5 text-amber-300" />
                  <span>1. Celebration Occasion</span>
                </label>
                <div className="relative">
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full appearance-none px-4 py-3 pr-10 rounded-xl bg-white/15 hover:bg-white/20 border border-white/30 text-white font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all cursor-pointer shadow-xs"
                  >
                    {OCCASIONS.map((occ) => (
                      <option key={occ} value={occ} className="bg-brand-chocolate text-white py-2">
                        {occ}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-amber-300 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]" />
                </div>
              </div>

              {/* 2. Gourmet Flavour Dropdown */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-black text-amber-300 uppercase tracking-wider">
                  <Cake className="w-3.5 h-3.5 text-amber-300" />
                  <span>2. Gourmet Flavour</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedFlavourId}
                    onChange={(e) => setSelectedFlavourId(e.target.value)}
                    className="w-full appearance-none px-4 py-3 pr-10 rounded-xl bg-white/15 hover:bg-white/20 border border-white/30 text-white font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all cursor-pointer shadow-xs"
                  >
                    {FLAVOURS.map((f) => (
                      <option key={f.id} value={f.id} className="bg-brand-chocolate text-white py-2">
                        {f.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-amber-300 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]" />
                </div>
              </div>

              {/* 3. Weight & Portion Dropdown */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-black text-amber-300 uppercase tracking-wider">
                  <Scale className="w-3.5 h-3.5 text-amber-300" />
                  <span>3. Weight &amp; Portion Size</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedWeightWeight}
                    onChange={(e) => setSelectedWeightWeight(e.target.value)}
                    className="w-full appearance-none px-4 py-3 pr-10 rounded-xl bg-white/15 hover:bg-white/20 border border-white/30 text-white font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all cursor-pointer shadow-xs"
                  >
                    {WEIGHTS.map((w) => (
                      <option key={w.weight} value={w.weight} className="bg-brand-chocolate text-white py-2">
                        {w.weight} — {w.serves}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-amber-300 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]" />
                </div>
              </div>

              {/* 4. Dietary Preference Dropdown */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-black text-amber-300 uppercase tracking-wider">
                  <HeartHandshake className="w-3.5 h-3.5 text-amber-300" />
                  <span>4. Dietary Preference</span>
                </label>
                <div className="relative">
                  <select
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    className="w-full appearance-none px-4 py-3 pr-10 rounded-xl bg-white/15 hover:bg-white/20 border border-white/30 text-white font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all cursor-pointer shadow-xs"
                  >
                    {DIETARY_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id} className="bg-brand-chocolate text-white py-2">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-amber-300 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]" />
                </div>
              </div>
            </div>

            {/* 5. Inscription on Cake Input */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-black text-amber-300 uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5 text-amber-300" />
                <span>5. Custom Inscription / Message on Cake (Optional)</span>
              </label>
              <input
                type="text"
                value={cakeMessage}
                maxLength={45}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy 25th Anniversary Mom & Dad! / Congratulations Maya!"
                className="w-full px-4 py-3 rounded-xl bg-white/15 hover:bg-white/20 border border-white/30 text-xs sm:text-sm font-semibold text-white placeholder-white/70 focus:bg-white/25 focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all shadow-xs"
              />
            </div>
          </div>

          {/* RIGHT COLUMN: Real-Time Summary & WhatsApp Order Card (4 Columns on desktop) */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div className="h-full p-5 sm:p-6 rounded-2xl bg-white/15 border border-amber-300/40 shadow-xl flex flex-col justify-between space-y-4">
              {/* Order Summary Overview */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/15">
                  <span className="text-xs font-black text-amber-300 uppercase tracking-wider">
                    Order Summary
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10.5px] font-bold border border-emerald-400/40">
                    <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                    <span>Instant Quote</span>
                  </span>
                </div>

                <div className="space-y-2 text-xs font-medium text-white/95">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-amber-200/90 shrink-0">Flavour:</span>
                    <span className="font-bold text-white text-right truncate">{selectedFlavour.name}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-amber-200/90 shrink-0">Portion:</span>
                    <span className="font-bold text-white text-right">{selectedWeight.weight} ({selectedWeight.serves})</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-amber-200/90 shrink-0">Dietary:</span>
                    <span className="font-bold text-white text-right">{isEggless ? '100% Pure Eggless' : 'Contains Egg'}</span>
                  </div>
                  {cakeMessage && (
                    <div className="flex items-start justify-between gap-2 pt-1 border-t border-white/10">
                      <span className="text-amber-200/90 shrink-0">Message:</span>
                      <span className="font-bold text-amber-300 text-right truncate italic">&ldquo;{cakeMessage}&rdquo;</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Price & Primary WhatsApp Button */}
              <div className="pt-3 border-t border-white/15 space-y-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs font-black text-white uppercase tracking-wider block">Estimated Price</span>
                    <span className="text-[10px] text-amber-200/80 font-medium">Inclusive of artisan styling</span>
                  </div>
                  <div className="text-right">
                    <span className="font-heading text-2xl sm:text-3xl font-black text-amber-300 drop-shadow-xs">
                      ₹{formatPrice(estimatedPrice)}
                    </span>
                  </div>
                </div>

                <a
                  href={generateWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-black transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-center cursor-pointer active:scale-95"
                >
                  <MessageCircle className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-white text-[#25D366] shrink-0" />
                  <span>Book via WhatsApp</span>
                </a>

                <p className="text-[10px] text-center text-white/80 font-medium">
                  Baked Fresh Daily &bull; 2-Hour Kerala Express Delivery
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
