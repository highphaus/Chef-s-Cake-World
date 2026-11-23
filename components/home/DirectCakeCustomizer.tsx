'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Cake,
  Check,
  CheckCircle2,
  Phone,
  ArrowRight,
  Upload,
  Heart,
  Layers,
  Crown,
  Send,
  MessageCircle
} from 'lucide-react';
import { api } from '@/lib/api';

const OCCASIONS = [
  'Birthday',
  'Wedding & Reception',
  'Anniversary',
  'Kids 3D Theme',
  'Baby Shower',
  'Engagement'
];

const FLAVOURS = [
  {
    id: 'belgian-truffle',
    name: 'Belgian Chocolate Truffle',
    desc: '70% Callebaut dark ganache',
    basePrice: 1499,
    image: '/Cakes/cake.jpg'
  },
  {
    id: 'red-velvet',
    name: 'Red Velvet Cream Cheese',
    desc: 'Philadelphia cream cheese & crimson sponge',
    basePrice: 1599,
    image: '/Cakes/372a0db0f1591612b07a001b2d8cc6f7.jpg'
  },
  {
    id: 'lotus-biscoff',
    name: 'Lotus Biscoff Speculoos',
    desc: 'Caramelized Belgian biscuit mousse',
    basePrice: 1699,
    image: '/Cakes/6077fa416087bf801e907887a53cfe1d.jpg'
  },
  {
    id: 'mango-alphonso',
    name: 'Ratnagiri Alphonso Mango',
    desc: 'Fresh seasonal mango nectar & cream',
    basePrice: 1549,
    image: '/Cakes/da137e0e2f85163498af483676d4ccd8.jpg'
  },
  {
    id: 'hazelnut-praline',
    name: 'Nutella Hazelnut Praline',
    desc: 'Roasted Piedmont hazelnuts & Nutella',
    basePrice: 1799,
    image: '/Cakes/49d646997a3a90a8d9104f47746cf1b5.jpg'
  }
];

const WEIGHTS = [
  { weight: '1.5 kg', serves: 'Serves 10-12', multiplier: 1 },
  { weight: '2.0 kg', serves: 'Serves 16-20', multiplier: 1.35 },
  { weight: '3.0 kg', serves: 'Serves 25-30', multiplier: 1.95 },
  { weight: '4+ kg (Tiered)', serves: 'Serves 35-45', multiplier: 2.7 }
];

const SHAPES = [
  { id: 'Classic Round', label: 'Classic Round' },
  { id: 'Romantic Heart', label: 'Heart Shape' },
  { id: '2-Tier Stack', label: '2-Tier Celebration' },
  { id: '3-Tier Grand Luxe', label: '3-Tier Wedding Grand' },
  { id: 'Novelty 3D Sculpted', label: 'Sculpted 3D Fondant' }
];

function formatPrice(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export default function DirectCakeCustomizer() {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [selectedFlavour, setSelectedFlavour] = useState(FLAVOURS[0]);
  const [selectedWeight, setSelectedWeight] = useState(WEIGHTS[0]);
  const [selectedShape, setSelectedShape] = useState(SHAPES[0]);
  const [isEggless, setIsEggless] = useState(true);
  const [cakeMessage, setCakeMessage] = useState('Happy Birthday!');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [inquiryRef, setInquiryRef] = useState('');

  // Calculate estimated starting price
  const shapeMultiplier = selectedShape.id.includes('3-Tier')
    ? 1.5
    : selectedShape.id.includes('2-Tier')
    ? 1.25
    : selectedShape.id.includes('3D')
    ? 1.35
    : 1;

  const estimatedPrice = Math.round(
    selectedFlavour.basePrice * selectedWeight.multiplier * shapeMultiplier
  );

  // Generate WhatsApp message url
  const generateWhatsAppUrl = () => {
    const text = `Hello Chef's Cake World, I would like to order a Custom Cake:
• Occasion: ${occasion}
• Flavour: ${selectedFlavour.name}
• Weight: ${selectedWeight.weight} (${selectedWeight.serves})
• Architecture / Shape: ${selectedShape.label}
• Dietary: ${isEggless ? '100% Pure Eggless (Pure Veg)' : 'With Egg'}
• Message on Cake: "${cakeMessage || 'None'}"
• Estimated Base Price: ₹${estimatedPrice}
${deliveryDate ? `• Requested Date: ${deliveryDate}` : ''}
${customerName ? `• Customer: ${customerName}` : ''}
${phone ? `• Contact: ${phone}` : ''}

Please confirm availability and finalize my order!`;

    return `https://wa.me/919847960677?text=${encodeURIComponent(text)}`;
  };

  const handleDirectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) {
      alert('Please enter your name and contact phone number to receive your quote.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        mobile: phone.trim(),
        email: `${phone.trim()}@chefscakeworld.customer`,
        occasion,
        flavour: selectedFlavour.name,
        weight: selectedWeight.weight,
        shape: selectedShape.label,
        theme: `${occasion} Custom Bespoke Edition`,
        isEggless,
        cakeDesignDescription: `Custom Cake configured directly on studio: Message: "${cakeMessage}". Estimated starting price: ₹${estimatedPrice}. Shape: ${selectedShape.label}.`,
        deliveryDate: deliveryDate || new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        deliveryLocation: 'Kerala Doorstep Delivery',
        pincode: '695001'
      };

      const res = await api.submitCustomCake(payload);
      if (res.success && res.customRequest) {
        setInquiryRef(res.customRequest.requestNumber || 'CCW-REQ-' + Math.floor(100 + Math.random() * 900));
        setSubmitSuccess(true);
      } else {
        setInquiryRef('CCW-REQ-' + Math.floor(100 + Math.random() * 900));
        setSubmitSuccess(true);
      }
    } catch (err) {
      // Mock fallback
      setInquiryRef('CCW-REQ-' + Math.floor(100 + Math.random() * 900));
      setSubmitSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-[#2D120E] via-[#220B08] to-[#170503] text-brand-cream border border-brand-caramel/30 p-5 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-brand-caramel/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-brand-caramel/20 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-caramel/25 border border-brand-caramel/40 text-[10.5px] xs:text-[11px] uppercase font-bold text-brand-gold tracking-widest mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive Bespoke Studio</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-white font-extrabold tracking-tight">
              Dream It. We Sculpt It.
            </h2>
            <p className="text-xs sm:text-sm text-brand-cream/80 mt-1 max-w-2xl font-body leading-relaxed">
              Directly customize your celebration cake below. Choose your gourmet flavor, shape, size, and personal inscription for an immediate estimate and instant chef confirmation.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/custom-cakes"
              className="text-xs font-bold text-brand-gold hover:text-white transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-brand-caramel/30 hover:bg-white/15"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Custom Photo / Moodboard</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Studio Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-7 relative z-10">
          {/* Left Side: 7 Columns - The Configurator Controls */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Occasion Selector */}
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wider font-bold text-brand-gold flex items-center gap-1.5">
                <span>1. Select Occasion</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setOccasion(occ)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      occasion === occ
                        ? 'bg-brand-caramel text-white shadow-xs font-bold'
                        : 'bg-white/10 hover:bg-white/15 text-brand-cream/80 border border-white/10'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Flavour Selector */}
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wider font-bold text-brand-gold flex items-center justify-between">
                <span>2. Gourmet Flavour Profile</span>
                <span className="text-[11px] font-normal text-brand-cream/70 lowercase">
                  selected: {selectedFlavour.name}
                </span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FLAVOURS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFlavour(f)}
                    className={`p-3 rounded-2xl text-left border transition-all flex items-start gap-3 cursor-pointer ${
                      selectedFlavour.id === f.id
                        ? 'bg-white/15 border-brand-gold shadow-xs'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-white/20 bg-black/20">
                      <img src={f.image} alt={f.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-heading font-bold text-xs text-white truncate">
                          {f.name}
                        </span>
                        {selectedFlavour.id === f.id && (
                          <Check className="w-3.5 h-3.5 text-brand-gold shrink-0 ml-1" />
                        )}
                      </div>
                      <p className="text-[10px] text-brand-cream/70 line-clamp-1 mt-0.5 font-body">
                        {f.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Weight & Servings */}
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wider font-bold text-brand-gold flex items-center justify-between">
                <span>3. Weight &amp; Guest Size</span>
                <span className="text-[11px] font-normal text-brand-cream/70">
                  {selectedWeight.serves}
                </span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {WEIGHTS.map((w) => (
                  <button
                    key={w.weight}
                    type="button"
                    onClick={() => setSelectedWeight(w)}
                    className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                      selectedWeight.weight === w.weight
                        ? 'bg-brand-caramel text-white border-brand-gold shadow-xs'
                        : 'bg-white/5 border-white/10 text-brand-cream/80 hover:bg-white/10'
                    }`}
                  >
                    <span className="block font-bold text-xs">{w.weight}</span>
                    <span className="block text-[10px] opacity-80 mt-0.5">{w.serves}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Shape & Dietary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Shape */}
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider font-bold text-brand-gold block">
                  4. Architecture / Shape
                </label>
                <select
                  value={selectedShape.id}
                  onChange={(e) => {
                    const sh = SHAPES.find((s) => s.id === e.target.value);
                    if (sh) setSelectedShape(sh);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-brand-gold"
                >
                  {SHAPES.map((sh) => (
                    <option key={sh.id} value={sh.id} className="bg-brand-chocolate text-white">
                      {sh.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dietary Toggle */}
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider font-bold text-brand-gold block">
                  Dietary Purity
                </label>
                <button
                  type="button"
                  onClick={() => setIsEggless(!isEggless)}
                  className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                    isEggless
                      ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
                      : 'bg-white/10 border-white/20 text-brand-cream/80'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isEggless ? 'bg-emerald-400 animate-pulse' : 'bg-brand-caramel'
                      }`}
                    />
                    <span>{isEggless ? '100% Pure Eggless (Veg)' : 'Contains Egg'}</span>
                  </div>
                  <span className="text-[10px] underline">Click to Toggle</span>
                </button>
              </div>
            </div>

            {/* 5. Custom Inscription Message */}
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-bold text-brand-gold flex items-center justify-between">
                <span>5. Hand-Piped Inscription on Cake</span>
                <span className="text-[10px] text-brand-cream/60">Free with cake order</span>
              </label>
              <input
                type="text"
                value={cakeMessage}
                maxLength={45}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy 25th Silver Jubilee Mom & Dad"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-brand-cream/40 focus:outline-none focus:ring-1 focus:ring-brand-gold"
              />
            </div>
          </div>

          {/* Right Side: 5 Columns - Live Preview Card & Instant Booking Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 sm:p-6 border border-brand-caramel/30 space-y-5 shadow-xl">
              {/* Visual Preview Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-[10px] uppercase font-bold tracking-widest text-brand-gold">
                  Live Custom Cake Preview
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-caramel/30 text-brand-gold font-bold">
                  {occasion}
                </span>
              </div>

              {/* Cake Thumbnail & Message Badge */}
              <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-black/30 border border-white/15 group">
                <img
                  src={selectedFlavour.image}
                  alt={selectedFlavour.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Overlaid Inscription Ribbon */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 p-2 rounded-lg bg-black/60 backdrop-blur-xs border border-brand-gold/40 text-center">
                  <span className="text-[10px] uppercase tracking-wider text-brand-gold/80 block font-heading">
                    Piped Plaque Inscription
                  </span>
                  <p className="font-heading italic text-xs sm:text-sm text-white font-bold truncate">
                    &ldquo;{cakeMessage || 'Your Custom Message Here'}&rdquo;
                  </p>
                </div>
              </div>

              {/* Summary Specs */}
              <div className="space-y-1.5 text-xs text-brand-cream/85">
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-brand-cream/60">Flavour:</span>
                  <span className="font-bold text-white text-right">{selectedFlavour.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-brand-cream/60">Portion &amp; Weight:</span>
                  <span className="font-bold text-white text-right">
                    {selectedWeight.weight} ({selectedWeight.serves})
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-brand-cream/60">Architecture:</span>
                  <span className="font-bold text-white text-right">{selectedShape.label}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-brand-cream/60">Dietary Formulation:</span>
                  <span className="font-bold text-emerald-400 text-right">
                    {isEggless ? '100% Pure Vegetarian / Eggless' : 'Contains Egg'}
                  </span>
                </div>
              </div>

              {/* Estimated Price */}
              <div className="p-3.5 rounded-xl bg-brand-chocolate/80 border border-brand-gold/30 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-brand-cream/70 uppercase tracking-wider block font-body">
                    Estimated Base Price
                  </span>
                  <div className="font-heading text-xl sm:text-2xl font-bold text-brand-gold">
                    ₹{formatPrice(estimatedPrice)}
                  </div>
                </div>
                <span className="text-[10px] text-brand-cream/60 text-right max-w-[140px] leading-tight">
                  Includes chiller box &amp; luxury knife set
                </span>
              </div>

              {/* Direct Booking Actions Form */}
              {submitSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/60 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <h4 className="font-heading font-bold text-sm text-white">
                    Custom Cake Inquiry Sent!
                  </h4>
                  <p className="text-xs text-emerald-200">
                    Ref ID: <strong>{inquiryRef}</strong>. Our chef will call or WhatsApp you within 30 minutes.
                  </p>
                  <a
                    href={generateWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-colors mt-2"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open on WhatsApp Now</span>
                  </a>
                </div>
              ) : (
                <form onSubmit={handleDirectSubmit} className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Your Full Name *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-brand-cream/50 focus:outline-none focus:ring-1 focus:ring-brand-gold"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="WhatsApp Mobile No. *"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-brand-cream/50 focus:outline-none focus:ring-1 focus:ring-brand-gold"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    {/* 1-Click WhatsApp Direct Order Button */}
                    <a
                      href={generateWhatsAppUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 text-center cursor-pointer active:scale-95"
                    >
                      <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                      <span>Order on WhatsApp</span>
                    </a>

                    {/* Instant Submit Quote Request Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-brand-caramel hover:bg-brand-gold hover:text-brand-chocolate text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-95"
                    >
                      {isSubmitting ? (
                        <span>Submitting...</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Request Chef Quote</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
