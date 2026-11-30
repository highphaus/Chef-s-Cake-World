'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight, MessageCircle, Sparkles } from 'lucide-react';

interface Slide {
  id: number;
  tag: string;
  title: string;
  highlight: string;
  price: string;
  image: string;
  link: string;
}

const slides: Slide[] = [
  {
    id: 1,
    tag: 'Signature Couverture',
    title: 'Royal Belgian Chocolate Truffle',
    highlight: '70% Callebaut dark ganache, moist Dutch cocoa sponge & edible 24K gold dust',
    price: 'From ₹750 · 1kg',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    link: '/cakes?search=Belgian',
  },
  {
    id: 2,
    tag: 'Haute Bridal Couture',
    title: 'Grand Tiered Wedding Pavilion',
    highlight: 'Architectural sugar sculpting, handcrafted sugar petals & bespoke celebration tiers',
    price: 'Bespoke Consultation',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    link: '/custom-cakes',
  },
  {
    id: 3,
    tag: 'Fresh Harvest Patisserie',
    title: 'Wild Berry Mascarpone Velvet',
    highlight: 'Silken Italian mascarpone mousse, slow-simmered forest berry coulis & crimson sponge',
    price: 'From ₹800 · 1kg',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    link: '/cakes?search=Berry',
  },
  {
    id: 4,
    tag: 'Artisan Gourmet Drip',
    title: 'Golden Caramel Hazelnut Praline',
    highlight: 'Dark chocolate drip cake crowned with roasted hazelnut crunch & sea-salt caramel',
    price: 'From ₹750 · 1kg',
    image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    link: '/cakes?search=Caramel',
  },
  {
    id: 5,
    tag: 'Botanical Craft',
    title: 'Artisan Rose Petal Celebration',
    highlight: 'Hand-piped buttercream florals, Madagascar vanilla sponge & delicate strawberry cream',
    price: 'From ₹700 · 1kg',
    image: '/story/ccstory23.jpg',
    link: '/cakes',
  },
];

export default function HeroImageCarousel() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  const SLIDE_DURATION = 5000; // 5 seconds per slide

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
    setProgress(0);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
    setProgress(0);
  }, []);

  const goToSlide = (index: number) => {
    setCurrent(index);
    setProgress(0);
  };

  // Auto-play progress loop
  useEffect(() => {
    if (isPaused) return;

    const intervalTime = 50;
    const step = (intervalTime / SLIDE_DURATION) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextSlide();
          return 0;
        }
        return prev + step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndXRef.current = e.touches[0].clientX;
  };
  const handleTouchEnd = () => {
    if (!touchStartXRef.current || !touchEndXRef.current) return;
    const diff = touchStartXRef.current - touchEndXRef.current;
    if (diff > 50) nextSlide();
    else if (diff < -50) prevSlide();
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  const activeSlide = slides[current];
  const whatsappUrl = `https://wa.me/919847960677?text=${encodeURIComponent(
    `Hello Chef's Cake World, I would like to order/inquire about the ${activeSlide.title}!`
  )}`;

  return (
    <section
      className="relative w-full h-[82vh] min-h-[580px] max-h-[820px] overflow-hidden bg-[#1A0502] text-white select-none"
      aria-label="Chef's Cake World Signature Carousel Hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Full-Bleed Background Images with Smooth Cross-Fade & Ken Burns Effect */}
      {slides.map((s, idx) => {
        const isActive = idx === current;
        return (
          <div
            key={s.id}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Background Image with subtle cinematic zoom when active */}
            <img
              src={s.image}
              alt={s.title}
              className={`w-full h-full object-cover object-center transform transition-transform duration-[6000ms] ease-out ${
                isActive ? 'scale-105' : 'scale-100'
              }`}
              loading={idx === 0 ? 'eager' : 'lazy'}
            />

            {/* Gradient Overlays for High Legibility & Warm Atmospheric Glow */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/30 lg:bg-gradient-to-r lg:from-black/85 lg:via-black/50 lg:to-transparent" />
            <div className="absolute inset-0 bg-radial-at-c from-transparent via-transparent to-black/60 pointer-events-none" />
          </div>
        );
      })}

      {/* 2. Main Content Stage (Minimal, Elegant, High-Contrast Typography) */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-14 sm:pb-18 lg:justify-center lg:pb-0">
        <div className="max-w-2xl space-y-4 sm:space-y-6">
          
          {/* Eyebrow Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 backdrop-blur-md border border-amber-300/40 text-amber-300 text-xs font-black tracking-wider uppercase shadow-md animate-in fade-in duration-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{activeSlide.tag}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-300/60" />
            <span className="text-white/80">{activeSlide.price}</span>
          </div>

          {/* Majestic Headline */}
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] drop-shadow-lg">
            {activeSlide.title}
          </h1>

          {/* Subtitle / Description */}
          <p className="text-sm sm:text-base md:text-lg text-white/90 font-medium leading-relaxed max-w-xl drop-shadow-md">
            {activeSlide.highlight}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            <Link
              href={activeSlide.link}
              className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-chocolate text-xs sm:text-sm font-black transition-all shadow-lg hover:shadow-amber-400/20 active:scale-95 cursor-pointer"
            >
              <span>Explore This Cake</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-black transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
              <span>WhatsApp Order</span>
            </a>
          </div>

          {/* Micro Value Indicators */}
          <div className="flex items-center gap-4 pt-1 text-[11px] sm:text-xs font-bold text-white/85">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 ring-2 ring-emerald-400/30" />
              100% Eggless Option
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 ring-2 ring-amber-400/30" />
              Pure Couverture Chocolate
            </span>
          </div>

        </div>
      </div>

      {/* 3. Unique Floating Thumbnail Preview Rail (Bottom Right on Desktop) */}
      <div className="hidden lg:flex absolute bottom-8 right-8 z-30 items-center gap-3 p-2.5 rounded-2xl bg-black/50 backdrop-blur-md border border-white/15 shadow-2xl">
        {slides.map((s, idx) => {
          const isActive = idx === current;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => goToSlide(idx)}
              className={`group relative w-16 h-16 rounded-xl overflow-hidden transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'ring-2 ring-amber-400 scale-105 shadow-md'
                  : 'opacity-50 hover:opacity-90 hover:scale-100'
              }`}
              title={s.title}
              aria-label={`Switch to ${s.title}`}
            >
              <img
                src={s.image}
                alt={s.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
              
              {/* Active Slide Progress Line at bottom of thumbnail */}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-50 ease-linear"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* 4. Left & Right Navigation Arrows */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous Slide"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-xl hover:border-amber-400/60"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next Slide"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-xl hover:border-amber-400/60"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
      </button>

      {/* 5. Mobile Indicator Progress Dots */}
      <div className="flex lg:hidden absolute bottom-4 left-1/2 -translate-x-1/2 z-30 items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15">
        {slides.map((_, idx) => {
          const isActive = idx === current;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => goToSlide(idx)}
              className="p-1 cursor-pointer"
              aria-label={`Slide ${idx + 1}`}
            >
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isActive ? 'w-6 bg-amber-400' : 'w-1.5 bg-white/40'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* 6. Bottom Edge Ambient Glow for Smooth Seamless Page Transition */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-b from-transparent to-[#FAF6F0] z-20 pointer-events-none" />
    </section>
  );
}
