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
      <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-brand-chocolate/10 shadow-sm text-brand-chocolate">
        {/* Simple Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-brand-chocolate/10 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-peach text-brand-chocolate text-[11px] font-bold uppercase tracking-wider mb-2 border border-brand-chocolate/10">
              <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
              <span>Bespoke Atelier</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl text-brand-chocolate font-bold">
              Customize Your Cake
            </h2>
            <p className="text-xs sm:text-sm text-brand-chocolate/70 mt-1 max-w-xl">
              Choose your favorite flavor, portion, and message for an immediate estimate and quick WhatsApp order.
            </p>
          </div>

          <Link
            href="/custom-cakes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-chocolate hover:text-brand-caramel transition-colors shrink-0 py-1.5 px-3 rounded-full border border-brand-chocolate/15 hover:border-brand-caramel bg-brand-cream/50"
          >
            <Upload className="w-3.5 h-3.5 text-brand-caramel" />
            <span>Upload Photo Moodboard</span>
            <ArrowRight className="w-3 h-3 ml-0.5" />
          </Link>
        </div>

        {/* Minimal Control Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
          {/* 1. Occasion */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-chocolate/80 uppercase tracking-wider block">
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
                      ? 'bg-brand-chocolate text-brand-gold shadow-xs font-bold'
                      : 'bg-brand-cream/60 hover:bg-brand-peach/60 text-brand-chocolate/80 border border-brand-chocolate/10'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Flavour */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-chocolate/80 uppercase tracking-wider block">
              Gourmet Flavour
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FLAVOURS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFlavour(f)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                    selectedFlavour.id === f.id
                      ? 'bg-brand-chocolate text-brand-gold shadow-xs font-bold'
                      : 'bg-brand-cream/60 hover:bg-brand-peach/60 text-brand-chocolate/80 border border-brand-chocolate/10'
                  }`}
                >
                  <span>{f.name}</span>
                  {selectedFlavour.id === f.id && <Check className="w-3 h-3 text-brand-gold" />}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Weight & Dietary */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-chocolate/80 uppercase tracking-wider block">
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
                      ? 'bg-brand-chocolate text-brand-gold shadow-xs font-bold'
                      : 'bg-brand-cream/60 hover:bg-brand-peach/60 text-brand-chocolate/80 border border-brand-chocolate/10'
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
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-brand-cream/60 border-brand-chocolate/15 text-brand-chocolate'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isEggless ? 'bg-emerald-500' : 'bg-brand-caramel'}`} />
                <span>{isEggless ? '100% Pure Eggless' : 'Contains Egg'}</span>
              </span>
              <span className="text-[10px] text-brand-chocolate/50 underline font-normal">Change</span>
            </button>
          </div>

          {/* 4. Inscription & Actions */}
          <div className="space-y-3 flex flex-col justify-between">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-chocolate/80 uppercase tracking-wider block">
                Message on Cake
              </label>
              <input
                type="text"
                value={cakeMessage}
                maxLength={40}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy Birthday Rahul!"
                className="w-full px-3 py-2 rounded-xl bg-brand-cream/40 border border-brand-chocolate/15 text-xs text-brand-chocolate placeholder-brand-chocolate/40 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel"
              />
            </div>

            {/* Price & Action */}
            <div className="p-3.5 rounded-2xl bg-brand-cream/70 border border-brand-chocolate/10 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-semibold text-brand-chocolate/70">Estimated Price:</span>
                <span className="font-heading text-xl font-extrabold text-brand-chocolate">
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
