'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Check,
  Upload,
  ArrowRight,
  MessageCircle,
  Cake
} from 'lucide-react';

const OCCASIONS = [
  'Birthday',
  'Wedding',
  'Anniversary',
  'Baby Shower',
  'Engagement'
];

const FLAVOURS = [
  { id: 'belgian-truffle', name: 'Belgian Truffle', basePrice: 1499 },
  { id: 'red-velvet', name: 'Red Velvet', basePrice: 1599 },
  { id: 'lotus-biscoff', name: 'Lotus Biscoff', basePrice: 1699 },
  { id: 'mango-alphonso', name: 'Fresh Mango', basePrice: 1549 },
  { id: 'hazelnut-praline', name: 'Nutella Hazelnut', basePrice: 1799 }
];

const WEIGHTS = [
  { weight: '1 kg', serves: 'Serves 6-8', multiplier: 0.8 },
  { weight: '1.5 kg', serves: 'Serves 10-12', multiplier: 1 },
  { weight: '2 kg', serves: 'Serves 16-20', multiplier: 1.35 },
  { weight: '3+ kg (Tiered)', serves: 'Serves 25-35', multiplier: 1.95 }
];

function formatPrice(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export default function DirectCakeCustomizer() {
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [selectedFlavour, setSelectedFlavour] = useState(FLAVOURS[0]);
  const [selectedWeight, setSelectedWeight] = useState(WEIGHTS[1]);
  const [isEggless, setIsEggless] = useState(true);
  const [cakeMessage, setCakeMessage] = useState('');

  const estimatedPrice = Math.round(selectedFlavour.basePrice * selectedWeight.multiplier);

  const generateWhatsAppUrl = () => {
    const text = `Hello Chef's Cake World, I would like to order a Custom Cake:
• Occasion: ${occasion}
• Flavour: ${selectedFlavour.name}
• Weight: ${selectedWeight.weight} (${selectedWeight.serves})
• Dietary: ${isEggless ? '100% Pure Eggless' : 'With Egg'}
${cakeMessage ? `• Message on Cake: "${cakeMessage}"` : ''}
• Estimated Base Price: ₹${formatPrice(estimatedPrice)}

Please confirm availability and share design options!`;

    return `https://wa.me/919847960677?text=${encodeURIComponent(text)}`;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Minimal and simple card styled with the rich footer chocolate palette */}
      <div className="bg-brand-chocolate text-brand-cream rounded-3xl p-6 sm:p-8 lg:p-10 border border-brand-caramel/30 shadow-xl relative overflow-hidden">
        {/* Simple Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-brand-caramel/20 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-caramel/20 text-brand-gold text-[11px] font-bold uppercase tracking-wider mb-2 border border-brand-caramel/30">
              <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
              <span>Bespoke Atelier</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl text-white font-bold">
              Customize Your Cake
            </h2>
            <p className="text-xs sm:text-sm text-brand-cream/70 mt-1 max-w-xl">
              Choose your favorite flavor, portion, and message for an immediate estimate and quick WhatsApp order.
            </p>
          </div>

          <Link
            href="/custom-cakes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-gold hover:text-white transition-colors shrink-0 py-1.5 px-3.5 rounded-full border border-brand-caramel/30 hover:border-brand-gold bg-white/10 hover:bg-white/15"
          >
            <Upload className="w-3.5 h-3.5 text-brand-gold" />
            <span>Upload Photo Moodboard</span>
            <ArrowRight className="w-3 h-3 ml-0.5" />
          </Link>
        </div>

        {/* Minimal Control Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
          {/* 1. Occasion */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
              Occasion
            </label>
            <div className="flex flex-wrap gap-1.5">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasion(occ)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    occasion === occ
                      ? 'bg-brand-caramel text-brand-chocolate shadow-xs font-bold'
                      : 'bg-white/10 hover:bg-white/15 text-brand-cream/80 border border-white/10'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Flavour */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
              Gourmet Flavour
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FLAVOURS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFlavour(f)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedFlavour.id === f.id
                      ? 'bg-brand-caramel text-brand-chocolate shadow-xs font-bold'
                      : 'bg-white/10 hover:bg-white/15 text-brand-cream/80 border border-white/10'
                  }`}
                >
                  <span>{f.name}</span>
                  {selectedFlavour.id === f.id && <Check className="w-3 h-3 text-brand-chocolate font-bold" />}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Weight & Dietary */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
              Weight &amp; Portion
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {WEIGHTS.map((w) => (
                <button
                  key={w.weight}
                  type="button"
                  onClick={() => setSelectedWeight(w)}
                  className={`p-2 rounded-xl text-center text-xs font-semibold transition-all cursor-pointer ${
                    selectedWeight.weight === w.weight
                      ? 'bg-brand-caramel text-brand-chocolate shadow-xs font-bold'
                      : 'bg-white/10 hover:bg-white/15 text-brand-cream/80 border border-white/10'
                  }`}
                >
                  <span className="block font-bold">{w.weight}</span>
                  <span className="block text-[10px] opacity-75">{w.serves}</span>
                </button>
              ))}
            </div>

            {/* Dietary Toggle */}
            <button
              type="button"
              onClick={() => setIsEggless(!isEggless)}
              className={`w-full mt-2 p-2 rounded-xl text-xs font-bold border flex items-center justify-between transition-colors cursor-pointer ${
                isEggless
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : 'bg-white/10 border-white/15 text-brand-cream'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isEggless ? 'bg-emerald-400' : 'bg-brand-caramel'}`} />
                <span>{isEggless ? '100% Pure Eggless' : 'Contains Egg'}</span>
              </span>
              <span className="text-[10px] text-brand-gold underline font-normal">Change</span>
            </button>
          </div>

          {/* 4. Inscription & Actions */}
          <div className="space-y-3 flex flex-col justify-between">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
                Message on Cake
              </label>
              <input
                type="text"
                value={cakeMessage}
                maxLength={40}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy Birthday Rahul!"
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-brand-cream/40 focus:bg-white/15 focus:outline-none focus:ring-1 focus:ring-brand-gold"
              />
            </div>

            {/* Price & Action */}
            <div className="p-3.5 rounded-2xl bg-white/10 border border-brand-caramel/30 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-semibold text-brand-cream/70">Estimated Price:</span>
                <span className="font-heading text-xl font-extrabold text-brand-gold">
                  ₹{formatPrice(estimatedPrice)}
                </span>
              </div>

              <a
                href={generateWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 text-center cursor-pointer active:scale-95"
              >
                <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
