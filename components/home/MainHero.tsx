'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Sparkles, ChevronRight } from 'lucide-react';

const bannerSlides = [
  {
    id: 1,
    tag: 'Artisan Couverture',
    title: 'Pure Belgian Truffle & Decadent Bakes',
    subtitle: 'Handcrafted with 70% Callebaut dark chocolate, velvety ganache, and edible gold.',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    badge: 'Chef’s Signature',
    link: '/cakes?search=Belgian',
  },
  {
    id: 2,
    tag: 'Haute Couture',
    title: 'Bespoke Designer Wedding Tiers',
    subtitle: 'Architectural sugar artistry and delicate florals handcrafted for grand celebrations.',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    badge: 'Custom Atelier',
    link: '/custom-cakes',
  },
  {
    id: 3,
    tag: 'Fresh Harvest',
    title: 'Wild Berry Mascarpone Velvet',
    subtitle: 'Whipped Italian mascarpone mousse layered with slow-simmered berry coulis.',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    badge: 'Fresh Patisserie',
    link: '/cakes?search=Berry',
  },
  {
    id: 4,
    tag: 'Gourmet Crunch',
    title: 'Golden Caramel Hazelnut Praline',
    subtitle: 'Dark cocoa sponge drizzled with warm sea-salt caramel and roasted hazelnuts.',
    image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    badge: 'Customer Favorite',
    link: '/cakes?search=Caramel',
  },
];

export default function MainHero() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startAutoSlide = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      goToSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 5000);
  };

  useEffect(() => {
    startAutoSlide();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const goToSlide = (next: number | ((prev: number) => number)) => {
    setIsFading(true);
    setTimeout(() => {
      setCurrentIdx(next);
      setIsFading(false);
    }, 350);
  };

  const slide = bannerSlides[currentIdx];

  const whatsappUrl = `https://wa.me/919847960677?text=${encodeURIComponent(
    `Hello Chef's Cake World, I want to order/inquire about ${slide.title}!`
  )}`;

  return (
    <section
      className="relative w-full min-h-[580px] lg:min-h-[660px] pt-24 sm:pt-28 pb-12 sm:pb-16 bg-[#FFFDF9] overflow-hidden border-b border-amber-900/10 flex items-center"
      aria-label="Chef's Cake World Main Hero"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* LEFT: Minimal, High-Impact Luxury Branding & Actions (6 Columns) */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            
            {/* Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-300 text-amber-950 text-xs font-black tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Kerala&apos;s Premier Artisan Patisserie</span>
            </div>

            {/* Display Headline with Smooth Fade */}
            <div
              className={`space-y-3 transition-opacity duration-350 ${
                isFading ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
              }`}
            >
              <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-[#260A05] tracking-tight leading-[1.08]">
                {slide.title}
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-[#5C3E36] font-medium leading-relaxed max-w-lg">
                {slide.subtitle}
              </p>
            </div>

            {/* Action Buttons (Minimal & Bright) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/cakes"
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 rounded-full bg-[#301612] hover:bg-black text-amber-300 hover:text-white text-xs sm:text-sm font-black transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <span>Explore Cake Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/custom-cakes"
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-full bg-white hover:bg-amber-50 text-[#301612] text-xs sm:text-sm font-black border border-amber-900/20 transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <span>Bespoke Design</span>
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4.5 sm:px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-black transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            </div>

            {/* 3 Value Pillars (Compact Minimal Tags) */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-amber-900/10 text-xs font-bold text-[#5C3E36]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                100% Eggless Option
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                Pure Couverture Chocolate
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                Midnight Delivery Available
              </span>
            </div>

            {/* Slide Navigation Dots */}
            <div className="flex items-center gap-2 pt-2">
              {bannerSlides.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    goToSlide(idx);
                    startAutoSlide();
                  }}
                  className="p-1 cursor-pointer group"
                  aria-label={`Go to slide ${idx + 1}`}
                >
                  <div
                    className={`h-2 rounded-full transition-all duration-400 ${
                      idx === currentIdx
                        ? 'w-8 bg-[#301612]'
                        : 'w-2 bg-amber-200 group-hover:bg-amber-400'
                    }`}
                  />
                </button>
              ))}
            </div>

          </div>

          {/* RIGHT: Grand Cake Spotlight Canvas (6 Columns) */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-full max-w-[480px] aspect-[4/5] rounded-[36px] sm:rounded-[44px] overflow-hidden bg-white shadow-2xl border-2 border-amber-300/50">
              
              {/* Main Cake Photography with Soft Zoom Effect */}
              <img
                src={slide.image}
                alt={slide.title}
                className={`w-full h-full object-cover transition-all duration-700 ease-out transform ${
                  isFading ? 'opacity-0 scale-95 blur-xs' : 'opacity-100 scale-100 blur-none'
                }`}
              />

              {/* Gentle Vignette Gradient for Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15 pointer-events-none" />

              {/* Top Floating Badge */}
              <div className="absolute top-4 sm:top-5 left-4 sm:left-5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#260A05] text-xs font-black shadow-md">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>{slide.badge}</span>
              </div>

              {/* Bottom Floating Title Card */}
              <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-md border border-amber-900/10 shadow-xl flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 block">
                    {slide.tag}
                  </span>
                  <h2 className="font-heading text-base sm:text-lg font-black text-[#260A05] truncate">
                    {slide.title}
                  </h2>
                </div>
                <Link
                  href={slide.link}
                  className="shrink-0 w-9 h-9 rounded-full bg-[#301612] text-amber-300 hover:bg-black hover:text-white flex items-center justify-center transition-colors shadow-xs"
                  aria-label={`View ${slide.title}`}
                >
                  <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                </Link>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
