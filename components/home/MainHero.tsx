'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  Heart,
  Star,
  Cake,
  MessageCircle,
  Truck,
  CheckCircle2,
  Award
} from 'lucide-react';

export default function MainHero() {
  const whatsappUrl = `https://wa.me/919847960677?text=${encodeURIComponent(
    "Hello Chef's Cake World, I would like to inquire about ordering a celebration cake!"
  )}`;

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-brand-cream/80 via-white to-brand-cream/50 pt-20 sm:pt-24 lg:pt-28 pb-12 sm:pb-16 lg:pb-20 border-b border-brand-chocolate/10">
      {/* Decorative ambient background blur spots */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-brand-caramel/15 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-20 right-10 w-80 h-80 bg-brand-peach/30 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* LEFT COLUMN: Editorial Narrative, Value Proposition & Actions (7 Columns) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7">
            {/* Hallmark Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-chocolate/8 border border-brand-chocolate/15 text-[#853205] text-[11px] sm:text-xs font-black uppercase tracking-widest shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#853205]" />
              <span>Kerala&apos;s Couture Cake Atelier &bull; Est. 2012</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-black text-brand-chocolate tracking-tight leading-[1.08]">
                Handcrafted Luxury Cakes for Life&apos;s Greatest Moments.
              </h1>
              <p className="text-base sm:text-lg text-brand-chocolate/85 font-medium max-w-xl leading-relaxed">
                Baked fresh with 100% pure Belgian Callebaut couverture cocoa, Madagascar vanilla, and dedicated segregated vegetarian lines. Delivered across Kerala with refrigerated midnight precision.
              </p>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <Link
                href="/cakes"
                className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-brand-chocolate text-brand-gold text-xs sm:text-sm font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-md hover:shadow-lg active:scale-95 group cursor-pointer"
              >
                <span>Explore Cake Menu</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/custom-cakes"
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white text-brand-chocolate text-xs sm:text-sm font-bold border border-brand-chocolate/20 hover:border-brand-caramel hover:bg-brand-peach/20 transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#853205]" />
                <span>Bespoke Atelier</span>
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-3.5 rounded-full bg-[#25D366]/15 hover:bg-[#25D366] text-emerald-900 hover:text-white border border-[#25D366]/30 text-xs sm:text-sm font-bold transition-all shadow-xs active:scale-95 cursor-pointer"
                title="Direct WhatsApp Order"
              >
                <MessageCircle className="w-4 h-4 text-emerald-700 hover:text-white fill-current" />
                <span>WhatsApp Order</span>
              </a>
            </div>

            {/* Trust Highlights Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-brand-chocolate/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-600/20 flex items-center justify-center text-[#853205] shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-black text-brand-chocolate leading-none">100% Callebaut</span>
                  <span className="text-[10.5px] text-brand-chocolate/70 font-medium">Belgian Cocoa</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-600/20 flex items-center justify-center text-emerald-800 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-black text-brand-chocolate leading-none">Pure Eggless</span>
                  <span className="text-[10.5px] text-brand-chocolate/70 font-medium">Segregated Line</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-600/20 flex items-center justify-center text-[#853205] shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-black text-brand-chocolate leading-none">Midnight Dispatch</span>
                  <span className="text-[10.5px] text-brand-chocolate/70 font-medium">Chilled Transit</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-600/20 flex items-center justify-center text-[#853205] shrink-0">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <span className="block text-xs font-black text-brand-chocolate leading-none">4.8★ Verified</span>
                  <span className="text-[10.5px] text-brand-chocolate/70 font-medium">1,240+ Reviews</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Luxury Photographic Showcase Card (5 Columns) */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Background Halo */}
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-caramel/20 to-brand-peach/40 rounded-3xl filter blur-xl transform rotate-2 scale-95" />

            {/* Main Luxury Cake Presentation Card */}
            <div className="relative z-10 w-full max-w-[440px] sm:max-w-[480px] bg-white rounded-3xl p-3 sm:p-4 border border-brand-chocolate/12 shadow-2xl overflow-hidden group">
              <div className="relative aspect-[4/4] rounded-2xl overflow-hidden bg-brand-cream/30">
                <img
                  src="/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg"
                  alt="Chef's Cake World Signature Belgian Truffle Celebration Cake"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                {/* Floating Top Badge: Signature Flavor */}
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-brand-chocolate/10 shadow-md flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-black text-brand-chocolate">Fresh Daily Bakes</span>
                </div>

                {/* Floating Top Right: Rating */}
                <div className="absolute top-3 right-3 bg-brand-chocolate/90 text-brand-gold backdrop-blur-md px-2.5 py-1 rounded-xl border border-brand-caramel/30 shadow-md flex items-center gap-1 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>4.9 / 5.0</span>
                </div>

                {/* Floating Bottom Card: Featured Creation Info */}
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 border border-brand-chocolate/10 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-[#853205] tracking-wider block">
                        Signature Masterpiece
                      </span>
                      <h3 className="font-heading font-black text-sm sm:text-base text-brand-chocolate">
                        Belgian Truffle &bull; 70% Couverture
                      </h3>
                      <p className="text-[11px] text-brand-chocolate/75 font-medium mt-0.5">
                        Double-layered ganache with crisp hazelnut praline
                      </p>
                    </div>

                    <Link
                      href="/cakes"
                      className="shrink-0 p-2.5 rounded-xl bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white transition-colors shadow-xs"
                      title="View cake details"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
