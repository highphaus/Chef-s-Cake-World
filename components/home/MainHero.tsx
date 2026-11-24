'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  MessageCircle,
  Truck,
  CheckCircle2,
  Award,
  Star
} from 'lucide-react';

const col1Images = [
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
];

const col2Images = [
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
];

const col3Images = [
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/story/ccstory23.jpg',
];

const col4Images = [
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
];

export default function MainHero() {
  const whatsappUrl = `https://wa.me/919847960677?text=${encodeURIComponent(
    "Hello Chef's Cake World, I would like to order a celebration cake!"
  )}`;

  return (
    <section className="hero-wall-container" aria-label="Chef's Cake World cake gallery">
      <style>{`
        .hero-wall-container {
          position: relative;
          height: 100vh;
          min-height: 600px;
          overflow: hidden;
          background: radial-gradient(ellipse at 50% 50%, #6b1a0c, #1a0502 75%);
          isolation: isolate;
        }
        .hero-wall {
          position: absolute;
          inset: -6% -4%;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: clamp(10px, 1.4vw, 22px);
          transform: rotate(-6deg) scale(1.08);
          pointer-events: none;
        }
        .hero-col {
          display: flex;
          flex-direction: column;
          gap: clamp(10px, 1.4vw, 22px);
          animation: hero-col-up 60s linear infinite;
          will-change: transform;
        }
        .hero-col:nth-child(even) {
          animation-name: hero-col-down;
          animation-duration: 70s;
        }
        .hero-col:nth-child(3) {
          animation-duration: 52s;
        }
        .hero-col img {
          width: 100%;
          aspect-ratio: 3/4;
          object-fit: cover;
          border-radius: 18px;
          background: linear-gradient(135deg, #7a2412, #3a0e07);
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
        }
        .hero-col img:nth-child(3n+2) {
          aspect-ratio: 1/1;
        }
        .hero-col img:nth-child(3n) {
          aspect-ratio: 4/5;
        }
        .hero-vignette {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background: radial-gradient(ellipse at 50% 50%, rgba(26, 5, 2, 0.45) 30%, rgba(26, 5, 2, 0.88) 100%),
                      linear-gradient(180deg, rgba(26, 5, 2, 0.8) 0%, transparent 25%, transparent 65%, rgba(26, 5, 2, 0.95) 100%);
        }
        .hero-warm {
          position: absolute;
          inset: 0;
          z-index: 1;
          background: linear-gradient(135deg, rgba(217, 173, 91, 0.15), rgba(66, 6, 0, 0.35));
          mix-blend-mode: soft-light;
          pointer-events: none;
        }
        .hero-cue {
          position: absolute;
          left: 50%;
          bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));
          z-index: 20;
          transform: translateX(-50%);
          animation: hero-cue-bob 2.4s ease-in-out infinite;
        }
        @keyframes hero-col-up {
          to { transform: translateY(-50%); }
        }
        @keyframes hero-col-down {
          from { transform: translateY(-50%); }
          to { transform: none; }
        }
        @keyframes hero-cue-bob {
          50% { transform: translate(-50%, 8px); }
        }
        @media (max-width: 768px) {
          .hero-wall {
            grid-template-columns: repeat(2, 1fr);
            transform: rotate(-4deg) scale(1.1);
          }
          .hero-col:nth-child(n+3) {
            display: none;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-col, .hero-cue {
            animation: none !important;
          }
        }
      `}</style>

      {/* 1. Animated Parallax Tilted Gallery Wall */}
      <div className="hero-wall" aria-hidden="true">
        <div className="hero-col">
          {col1Images.map((src, i) => (
            <img key={`c1-${i}`} src={src} alt="Artisan Cake Creation" loading={i < 3 ? 'eager' : 'lazy'} />
          ))}
        </div>
        <div className="hero-col">
          {col2Images.map((src, i) => (
            <img key={`c2-${i}`} src={src} alt="Celebration Cake Design" loading={i < 3 ? 'eager' : 'lazy'} />
          ))}
        </div>
        <div className="hero-col">
          {col3Images.map((src, i) => (
            <img key={`c3-${i}`} src={src} alt="Bespoke Cake Masterpiece" loading={i < 3 ? 'eager' : 'lazy'} />
          ))}
        </div>
        <div className="hero-col">
          {col4Images.map((src, i) => (
            <img key={`c4-${i}`} src={src} alt="Gourmet Wedding Tier" loading={i < 3 ? 'eager' : 'lazy'} />
          ))}
        </div>
      </div>

      {/* 2. Atmospheric Lighting and Vignette */}
      <div className="hero-warm" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />

      {/* 3. Hero Editorial Content (Centered Luxury Typography & Actions) */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 pt-20 pb-16 max-w-5xl mx-auto select-none">
        {/* Hallmark Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-amber-300 text-xs sm:text-sm font-black uppercase tracking-widest shadow-2xl mb-4 sm:mb-6 animate-in fade-in duration-700">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Chef&apos;s Cake World &bull; Kerala&apos;s Couture Atelier</span>
        </div>

        {/* Main Headline */}
        <h1 className="font-heading text-4xl xs:text-5xl sm:text-6xl md:text-7xl font-black text-white tracking-tight leading-[1.08] drop-shadow-2xl max-w-4xl mb-4 sm:mb-5">
          Handcrafted Celebration Cakes for Life&apos;s Greatest Moments
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base md:text-lg text-white/95 font-medium max-w-2xl leading-relaxed drop-shadow-md mb-8 sm:mb-10">
          Pure Callebaut Belgian chocolate, tiered wedding centerpieces, and 100% pure eggless creations baked fresh daily across 8 Kerala boutiques and delivered with midnight chilled precision.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-10">
          <Link
            href="/cakes"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-chocolate text-xs sm:text-sm font-black transition-all shadow-xl hover:shadow-2xl active:scale-95 group cursor-pointer"
          >
            <span>Explore Cake Menu</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
          </Link>

          <Link
            href="/custom-cakes"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white backdrop-blur-md text-xs sm:text-sm font-bold border border-white/30 transition-all shadow-lg active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Bespoke Atelier</span>
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold transition-all shadow-lg active:scale-95 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
            <span>WhatsApp Order</span>
          </a>
        </div>

        {/* Trust Badges Strip */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-white/95 text-xs sm:text-sm font-semibold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 shadow-xs">
            <Award className="w-3.5 h-3.5 text-amber-300" />
            <span>100% Belgian Couverture</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Segregated Eggless Line</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 shadow-xs">
            <Truck className="w-3.5 h-3.5 text-amber-300" />
            <span>Midnight &bull; 2-Hr Delivery</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 shadow-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>4.8★ (1,240+ Reviews)</span>
          </span>
        </div>
      </div>

      {/* 4. Bobbing Scroll Down Cue Arrow */}
      <a
        href="#curated-categories"
        aria-label="Scroll to cake gallery"
        className="hero-cue cursor-pointer text-[#d9ad5b] hover:text-white transition-colors"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </a>
    </section>
  );
}
