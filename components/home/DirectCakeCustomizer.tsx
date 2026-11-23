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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-brand-caramel/25 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-caramel/25 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-2 border border-brand-caramel/40 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Bespoke Atelier</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl text-white font-extrabold tracking-tight">
              Customize Your Cake
            </h2>
            <p className="text-xs sm:text-sm text-brand-cream font-medium mt-1 max-w-xl leading-relaxed">
              Choose your favorite flavor, portion, and message for an immediate estimate and quick WhatsApp order.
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

        {/* Minimal Control Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
          {/* 1. Occasion */}
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold text-amber-300 uppercase tracking-wider block">
              Occasion
            </label>
            <div className="flex flex-wrap gap-1.5">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasion(occ)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    occasion === occ
                      ? 'bg-amber-300 text-brand-chocolate shadow-sm font-extrabold ring-1 ring-white/30'
                      : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Flavour */}
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold text-amber-300 uppercase tracking-wider block">
              Gourmet Flavour
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FLAVOURS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFlavour(f)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedFlavour.id === f.id
                      ? 'bg-amber-300 text-brand-chocolate shadow-sm font-extrabold ring-1 ring-white/30'
                      : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                  }`}
                >
                  <span>{f.name}</span>
                  {selectedFlavour.id === f.id && <Check className="w-3.5 h-3.5 text-brand-chocolate font-extrabold stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Weight & Dietary */}
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold text-amber-300 uppercase tracking-wider block">
              Weight &amp; Portion
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {WEIGHTS.map((w) => (
                <button
                  key={w.weight}
                  type="button"
                  onClick={() => setSelectedWeight(w)}
                  className={`p-2 rounded-xl text-center text-xs font-bold transition-all cursor-pointer ${
                    selectedWeight.weight === w.weight
                      ? 'bg-amber-300 text-brand-chocolate shadow-sm font-extrabold ring-1 ring-white/30'
                      : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                  }`}
                >
                  <span className="block font-extrabold">{w.weight}</span>
                  <span className={`block text-[10.5px] mt-0.5 ${selectedWeight.weight === w.weight ? 'text-brand-chocolate/85 font-semibold' : 'text-amber-200 font-medium'}`}>
                    {w.serves}
                  </span>
                </button>
              ))}
            </div>

            {/* Dietary Toggle */}
            <button
              type="button"
              onClick={() => setIsEggless(!isEggless)}
              className={`w-full mt-2.5 p-2.5 rounded-xl text-xs font-bold border flex items-center justify-between transition-colors cursor-pointer shadow-xs ${
                isEggless
                  ? 'bg-emerald-950/80 border-emerald-400/80 text-emerald-300'
                  : 'bg-white/15 border-white/25 text-white'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${isEggless ? 'bg-emerald-400' : 'bg-amber-300'}`} />
                <span className="font-bold">{isEggless ? '100% Pure Eggless' : 'Contains Egg'}</span>
              </span>
              <span className="text-[11px] text-amber-300 underline font-semibold">Change</span>
            </button>
          </div>

          {/* 4. Inscription & Actions */}
          <div className="space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-amber-300 uppercase tracking-wider block">
                Message on Cake
              </label>
              <input
                type="text"
                value={cakeMessage}
                maxLength={40}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy Birthday Rahul!"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/15 border border-white/30 text-xs font-semibold text-white placeholder-white/70 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            {/* Price & Action */}
            <div className="p-4 rounded-2xl bg-white/15 border border-amber-300/40 space-y-2.5 shadow-md">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold text-white tracking-wide">Estimated Price:</span>
                <span className="font-heading text-2xl font-black text-amber-300 drop-shadow-xs">
                  ₹{formatPrice(estimatedPrice)}
                </span>
              </div>

              <a
                href={generateWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black transition-all shadow-md flex items-center justify-center gap-1.5 text-center cursor-pointer active:scale-95"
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
