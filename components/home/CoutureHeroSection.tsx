'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  Award,
  Crown,
  Truck,
  CheckCircle2,
  Layers,
  MessageCircle,
  Star,
  Feather,
  Flame,
  ShieldCheck
} from 'lucide-react';

const signatureSpotlights = [
  {
    id: 'belgian-truffle',
    title: 'Royal Belgian Truffle Ganache',
    category: 'Signature Couverture',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    description: 'Silky 70% Callebaut dark chocolate ganache layered over ultra-moist Dutch cocoa sponge, finished with hand-rolled truffles and 24K gold dust.',
    notes: ['70% Dark Couverture', 'Dutch Cocoa Sponge', 'Roasted Nib Praline'],
    rating: '5.0 (920+ Reviews)',
    link: '/cakes?search=Belgian',
    badge: 'Atelier Favorite'
  },
  {
    id: 'berry-velvet',
    title: 'Wild Berry Mascarpone Velvet',
    category: 'Gourmet Patisserie',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    description: 'Tender crimson cocoa sponge layered with cloud-light whipped Italian mascarpone mousse and house-simmered strawberry coulis.',
    notes: ['Madagascar Vanilla', 'Italian Mascarpone', 'Slow-Simmered Berries'],
    rating: '4.9 (680+ Reviews)',
    link: '/cakes?search=Berry',
    badge: 'Seasonal Harvest'
  },
  {
    id: 'wedding-pavilion',
    title: 'Grand Tiered Wedding Pavilion',
    category: 'Bespoke Haute Couture',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    description: 'Architectural multi-tier centerpieces sculpted with hand-piped sugar florals, edible pearl dust, and custom flavour fusions for regal receptions.',
    notes: ['Multi-Tier Structural Engineering', 'Handcrafted Sugar Orchids', 'Custom Interior Tiers'],
    rating: '5.0 (Bespoke Commission)',
    link: '/custom-cakes',
    badge: 'Bespoke Centerpiece'
  }
];

export default function CoutureHeroSection() {
  const whatsappUrl = `https://wa.me/919847960677?text=${encodeURIComponent(
    "Hello Chef's Cake World, I would like to inquire about commissioning a celebration cake!"
  )}`;

  return (
    <section
      id="couture-atelier"
      className="relative w-full overflow-hidden bg-[#180502] text-white py-16 sm:py-20 lg:py-24 border-b border-[#d9ad5b]/20"
      aria-label="Chef's Cake World Couture Atelier Showcase"
    >
      {/* Ambient Atmospheric Background Lighting */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-[#7a1f0d]/30 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-gradient-to-tl from-[#d9ad5b]/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(217,173,91,0.06)_0%,_transparent_60%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Atelier Credentials Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-8 mb-12 sm:mb-16 border-b border-white/10 text-xs sm:text-sm">
          <div className="inline-flex items-center gap-2 text-amber-300 font-extrabold tracking-[0.25em] uppercase text-[11px] sm:text-xs">
            <Crown className="w-4 h-4 text-amber-400 shrink-0" />
            <span>The Haute Patisserie Atelier &bull; Kerala, India</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-white/80 text-[11px] sm:text-xs font-semibold">
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
              Est. 2012
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
              8 Boutiques Across Kerala
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-400/10 border border-amber-300/30 text-amber-300 backdrop-blur-sm">
              Pure Callebaut Couverture
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
              Refrigerated Chilled Transit
            </span>
          </div>
        </div>

        {/* Main Dual-Column Creative Magazine Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center mb-16 lg:mb-20">
          
          {/* LEFT COLUMN: Editorial Narrative, Atelier Values & Actions (7 Columns) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7">
            {/* Hallmark Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-300 text-xs font-black uppercase tracking-widest shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Couture Cake Craftsmanship // No. 01 Edition</span>
            </div>

            {/* Display Headline */}
            <div className="space-y-3 sm:space-y-4">
              <h2 className="font-heading text-3xl xs:text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] drop-shadow-xl">
                Where Architectural Cake Design Meets{' '}
                <span className="italic font-serif text-[#e7be6e] font-normal">
                  Pure Belgian Couverture.
                </span>
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-white/85 font-normal leading-relaxed max-w-2xl">
                Every celebration cake is sculpted by master pastry chefs in our dedicated temperature-regulated studios. From multi-tiered bridal showpieces to intimate birthdays, we blend European couverture heritage with segregated eggless mastery.
              </p>
            </div>

            {/* 3 Creative Editorial Credential Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md space-y-2 transition-all hover:bg-white/[0.07] hover:border-amber-300/30">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    Pillar 01
                  </span>
                  <Award className="w-4 h-4 text-amber-300" />
                </div>
                <h3 className="font-heading text-sm font-bold text-white">
                  100% Callebaut
                </h3>
                <p className="text-xs text-white/70 leading-relaxed">
                  Pure Belgian cocoa butter without shortening or palm oil compounds.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md space-y-2 transition-all hover:bg-white/[0.07] hover:border-emerald-300/30">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                    Pillar 02
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <h3 className="font-heading text-sm font-bold text-white">
                  Segregated Eggless
                </h3>
                <p className="text-xs text-white/70 leading-relaxed">
                  Dedicated bakehouse line certified for pure vegetarian celebrations.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md space-y-2 transition-all hover:bg-white/[0.07] hover:border-amber-300/30">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    Pillar 03
                  </span>
                  <Truck className="w-4 h-4 text-amber-300" />
                </div>
                <h3 className="font-heading text-sm font-bold text-white">
                  Midnight Transit
                </h3>
                <p className="text-xs text-white/70 leading-relaxed">
                  Climate-regulated vans ensuring zero structural melting or transit damage.
                </p>
              </div>
            </div>

            {/* Editorial CTAs */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
              <Link
                href="/cakes"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-chocolate text-xs sm:text-sm font-black transition-all shadow-xl hover:shadow-2xl active:scale-95 group cursor-pointer"
              >
                <span>Explore Cake Menu</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
              </Link>

              <Link
                href="/custom-cakes"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md text-xs sm:text-sm font-bold border border-white/25 transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Commission Atelier Cake</span>
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                <span>WhatsApp Atelier</span>
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN: Creative Cake Masterpiece Vignette (5 Columns) */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Ambient Background Aura */}
            <div className="absolute w-[360px] sm:w-[440px] h-[360px] sm:h-[440px] bg-gradient-to-tr from-[#d9ad5b]/25 via-[#853205]/40 to-transparent rounded-full blur-3xl pointer-events-none" />

            {/* Framed Signature Cake Arched Showcase */}
            <div className="relative w-full max-w-[420px] aspect-[4/5] rounded-[36px] overflow-hidden border-2 border-[#d9ad5b]/30 shadow-2xl bg-gradient-to-b from-[#2a0904] to-[#120301]">
              <img
                src="/hero section/389b2411a02123d77893478f9f904dee.jpg"
                alt="Chef's Cake World Royal Belgian Truffle Showcase"
                className="w-full h-full object-cover object-center filter brightness-[0.98] contrast-[1.03]"
              />

              {/* Inner Atmospheric Shadow Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

              {/* Top Floating Badge: Master Crafted */}
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-amber-300 text-[11px] font-black uppercase tracking-wider shadow-lg">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                <span>Master Atelier Reserve</span>
              </div>

              {/* Mid-Floating Feature Tag: Couverture */}
              <div className="absolute top-1/3 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-[#d9ad5b]/40 text-white text-[11px] font-bold shadow-xl">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>70% Single-Origin Ganache</span>
              </div>

              {/* Bottom Details Inset inside the cake card */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    Grand Reserve
                  </span>
                  <div className="flex items-center gap-1 text-amber-300 text-xs font-black">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>5.0 Excellence</span>
                  </div>
                </div>
                <h4 className="font-heading text-base font-extrabold text-white">
                  Royal Belgian Chocolate Truffle
                </h4>
                <p className="text-[11px] text-white/80 line-clamp-2">
                  5-layer Callebaut dark ganache, moist Dutch cocoa base & 24K edible gold highlights.
                </p>
              </div>
            </div>

            {/* Overlapping Secondary Creative Cross-Section Medallion */}
            <div className="absolute -bottom-6 -left-4 sm:-left-6 w-28 sm:w-32 h-28 sm:h-32 rounded-full overflow-hidden border-2 border-amber-300 shadow-2xl bg-[#2a0904] flex items-center justify-center group">
              <img
                src="/hero section/Cut inner/4f1706623960289a6c81ea446e9baef1.jpg"
                alt="Cake cross section showing chocolate moist layers"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center p-1 text-center">
                <span className="text-[9px] font-black uppercase tracking-tight text-white drop-shadow-md bg-black/60 px-2 py-0.5 rounded-full border border-white/20">
                  Lush Layers
                </span>
              </div>
            </div>

            {/* Overlapping Atelier Hallmark Seal at top-right */}
            <div className="absolute -top-4 -right-3 sm:-right-5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-brand-chocolate font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Baked Fresh Daily</span>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Creative Signature Creations Showcase (3 Curated Cards) */}
        <div className="pt-8 border-t border-white/10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[10px] xs:text-[11px] font-extrabold uppercase tracking-[0.25em] text-amber-400 block mb-1">
                Atelier Showcase // Curated Masters
              </span>
              <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
                Signature Patisserie Icons
              </h3>
            </div>
            <Link
              href="/cakes"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-300 hover:text-white transition-colors"
            >
              <span>View All 50+ Celebration Cakes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 3 Creative Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {signatureSpotlights.map((cake) => (
              <div
                key={cake.id}
                className="group relative rounded-3xl overflow-hidden bg-white/[0.03] border border-white/10 hover:border-amber-300/40 transition-all duration-300 flex flex-col justify-between hover:bg-white/[0.06] shadow-xl"
              >
                {/* Cake Image Box with aspect ratio */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#240803]">
                  <img
                    src={cake.image}
                    alt={cake.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#180502] via-transparent to-black/20" />
                  
                  {/* Category Pill */}
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider">
                    {cake.category}
                  </span>

                  {/* Badge */}
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-amber-400 text-brand-chocolate text-[10px] font-black uppercase tracking-wider shadow-sm">
                    {cake.badge}
                  </span>
                </div>

                {/* Content Details */}
                <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-amber-300 font-bold">
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{cake.rating}</span>
                      </span>
                    </div>

                    <h4 className="font-heading text-lg sm:text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
                      {cake.title}
                    </h4>

                    <p className="text-xs text-white/75 leading-relaxed line-clamp-2">
                      {cake.description}
                    </p>
                  </div>

                  {/* Flavor Notes Micro-tags */}
                  <div className="space-y-3 pt-2 border-t border-white/10">
                    <div className="flex flex-wrap gap-1.5">
                      {cake.notes.map((note, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-white/80 font-medium"
                        >
                          {note}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={cake.link}
                      className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-amber-400 hover:text-brand-chocolate text-white text-xs font-black transition-all flex items-center justify-center gap-1.5 border border-white/20 hover:border-amber-400 group-hover:shadow-md cursor-pointer"
                    >
                      <span>Explore &amp; Order</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
