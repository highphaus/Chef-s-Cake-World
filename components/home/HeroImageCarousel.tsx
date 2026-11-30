'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  image: string;
  link: string;
}

const slides: Slide[] = [
  {
    id: 1,
    title: 'Customized Cakes',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    link: '/custom-cakes',
  },
  {
    id: 2,
    title: 'Birthday Cakes',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    link: '/cakes?category=birthday-cakes',
  },
  {
    id: 3,
    title: 'Wedding Cakes',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    link: '/cakes?category=wedding-cakes',
  },
  {
    id: 4,
    title: 'Anniversary Cakes',
    image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    link: '/cakes?category=anniversary-cakes',
  },
  {
    id: 5,
    title: 'Chocolate Cakes',
    image: '/hero-cakes/black-forest.jpg',
    link: '/cakes?category=chocolate-cakes',
  },
];

export default function HeroImageCarousel() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  const SLIDE_DURATION = 4500; // 4.5 seconds auto-scroll per slide

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  const goToSlide = (index: number) => {
    setCurrent(index);
  };

  // Auto-scroll loop
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, SLIDE_DURATION);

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

  return (
    <section
      className="relative w-full h-[80vh] min-h-[520px] max-h-[780px] overflow-hidden bg-[#1A0502] text-white select-none"
      aria-label="Chef's Cake World Hero Carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Full-Bleed Background Images with Smooth Cross-Fade */}
      {slides.map((s, idx) => {
        const isActive = idx === current;
        return (
          <div
            key={s.id}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={s.image}
              alt={s.title}
              className={`w-full h-full object-cover object-center transform transition-transform duration-[6000ms] ease-out ${
                isActive ? 'scale-105' : 'scale-100'
              }`}
              loading={idx === 0 ? 'eager' : 'lazy'}
            />

            {/* Gradient Overlays for High Legibility & Warm Atmospheric Glow */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30 lg:bg-gradient-to-r lg:from-black/80 lg:via-black/40 lg:to-transparent" />
            <div className="absolute inset-0 bg-radial-at-c from-transparent via-transparent to-black/50 pointer-events-none" />
          </div>
        );
      })}

      {/* 2. Main Content Stage (Strictly Category Title & Action Button - All other writings removed) */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16 sm:pb-20 lg:justify-center lg:pb-0">
        <div className="max-w-2xl space-y-4 sm:space-y-5 animate-in fade-in duration-400">
          {/* Majestic Category Title Only */}
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.05] drop-shadow-2xl uppercase">
            {activeSlide.title}
          </h1>

          {/* Action Button */}
          <div className="pt-2">
            <Link
              href={activeSlide.link}
              className="inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-chocolate text-xs sm:text-sm font-black transition-all shadow-xl hover:shadow-amber-400/20 active:scale-95 cursor-pointer uppercase tracking-wider"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Left & Right Navigation Arrows */}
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

      {/* 4. Minimal Centered Indicator Dots (Small thumbnails completely removed as requested) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
        {slides.map((_, idx) => {
          const isActive = idx === current;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
              className="p-1 cursor-pointer"
            >
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isActive ? 'w-6 bg-amber-400 shadow-xs' : 'w-1.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* 5. Bottom Edge Ambient Glow for Smooth Seamless Page Transition */}
      <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-b from-transparent to-[#FAF6F0] z-20 pointer-events-none" />
    </section>
  );
}
