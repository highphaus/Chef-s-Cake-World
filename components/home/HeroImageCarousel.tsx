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
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  const SLIDE_DURATION = 4000; // Continuous 4-second auto-scroll interval

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  const goToSlide = (index: number) => {
    setCurrent(index);
  };

  // Continuous auto-scrolling: advances every 4 seconds, restarts cleanly on interaction
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION);

    return () => clearInterval(timer);
  }, [current]);

  // Touch swipe support for mobile/tablet gestures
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
      className="relative w-full h-screen h-[100dvh] min-h-[580px] overflow-hidden bg-[#1A0502] text-white select-none"
      aria-label="Chef's Cake World Hero Carousel"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Full-Screen Background Images with Cross-Fade & Ambient Motion */}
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

            {/* Crisp Crystal-Clear Photo (Cloudy Fog & Heavy Gradient Overlays Completely Removed) */}
            <div className="absolute inset-0 bg-black/10 pointer-events-none" />
          </div>
        );
      })}

      {/* 2. Main Content Stage (Centered Full-Screen Hero with Small Refined Writings) */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center pb-14 sm:pb-16 lg:pb-0">
        <div className="max-w-2xl space-y-3 sm:space-y-4 animate-in fade-in duration-500">
          {/* Small Refined Category Title */}
          <h1 className="font-heading text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-white tracking-widest leading-snug drop-shadow-md uppercase">
            {activeSlide.title}
          </h1>

          {/* Compact Action Button */}
          <div className="pt-1 sm:pt-2">
            <Link
              href={activeSlide.link}
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-chocolate text-[11px] sm:text-xs font-bold transition-all shadow-lg hover:shadow-amber-400/20 active:scale-95 cursor-pointer uppercase tracking-wider"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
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

      {/* 4. Minimal Centered Indicator Dots */}
      <div className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/50 backdrop-blur-md border border-white/20">
        {slides.map((_, idx) => {
          const isActive = idx === current;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
              className="p-1 cursor-pointer transition-transform active:scale-90"
            >
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  isActive ? 'w-8 bg-amber-400 shadow-sm' : 'w-2 bg-white/40 hover:bg-white/80'
                }`}
              />
            </button>
          );
        })}
      </div>


    </section>
  );
}
