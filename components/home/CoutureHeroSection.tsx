'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Sparkles } from 'lucide-react';

const showcaseCakes = [
  {
    id: 'belgian-truffle',
    tag: 'Pure Couverture',
    title: 'Royal Belgian Truffle',
    subtitle: '70% Callebaut Dark Ganache',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    link: '/cakes?search=Belgian'
  },
  {
    id: 'berry-velvet',
    tag: 'Fresh Harvest',
    title: 'Wild Berry Mascarpone',
    subtitle: 'Simmered Berries & Cream',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    link: '/cakes?search=Berry'
  },
  {
    id: 'golden-caramel',
    tag: 'Artisan Drip',
    title: 'Golden Caramel Praline',
    subtitle: 'Roasted Crunch & Salted Caramel',
    image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    link: '/cakes?search=Caramel'
  },
  {
    id: 'bridal-tier',
    tag: 'Bespoke Couture',
    title: 'Grand Bridal Pavilion',
    subtitle: 'Multi-Tier Sugar Sculpting',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    link: '/custom-cakes'
  }
];

export default function CoutureHeroSection() {
  const whatsappUrl = `https://wa.me/919847960677?text=${encodeURIComponent(
    "Hello Chef's Cake World, I would like to inquire about ordering a celebration cake!"
  )}`;

  return (
    <section
      id="couture-atelier"
      className="relative w-full overflow-hidden bg-[#160402] text-white py-12 sm:py-16 lg:py-20 border-b border-[#d9ad5b]/20"
      aria-label="Chef's Cake World Signature Cake Showcase"
    >
      {/* Subtle Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-r from-amber-600/10 via-rose-600/10 to-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8 sm:space-y-10">
        
        {/* Minimal Header (Limited Writings, Clean & Focused) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 text-amber-400 font-extrabold text-[10px] sm:text-[11px] tracking-[0.25em] uppercase mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Atelier Collection</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              Signature Celebration Cakes
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cakes"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-300 hover:text-white transition-colors group"
            >
              <span>Explore All Cakes</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Minimal 4-Card Image Showcase Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {showcaseCakes.map((cake) => (
            <Link
              key={cake.id}
              href={cake.link}
              className="group relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[3/4] bg-[#240803] border border-white/10 hover:border-amber-300/50 shadow-xl transition-all duration-500 block"
              aria-label={`View ${cake.title}`}
            >
              {/* Cake Image */}
              <img
                src={cake.image}
                alt={cake.title}
                className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-out"
                loading="lazy"
              />

              {/* Atmospheric Vignette Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10 group-hover:from-black/95 transition-all duration-300" />

              {/* Top Tag */}
              <div className="absolute top-3.5 left-3.5 z-10">
                <span className="inline-block px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                  {cake.tag}
                </span>
              </div>

              {/* Bottom Content (Only Limited Writings) */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 z-10 flex items-end justify-between gap-2">
                <div className="space-y-1">
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
                    {cake.title}
                  </h3>
                  <p className="text-xs text-white/75 font-medium">
                    {cake.subtitle}
                  </p>
                </div>

                {/* Minimal Arrow Button */}
                <div className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-amber-400 group-hover:text-brand-chocolate text-white flex items-center justify-center shrink-0 transition-all duration-300 shadow-md">
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Minimal Bottom Actions Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2">
          <Link
            href="/cakes"
            className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-chocolate text-xs sm:text-sm font-black transition-all shadow-lg hover:shadow-xl active:scale-95 cursor-pointer"
          >
            <span>Explore Complete Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/custom-cakes"
            className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md text-xs sm:text-sm font-bold border border-white/20 transition-all active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Customize Your Cake</span>
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
            <span>Order via WhatsApp</span>
          </a>
        </div>

      </div>
    </section>
  );
}
