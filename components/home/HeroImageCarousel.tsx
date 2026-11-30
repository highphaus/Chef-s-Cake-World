'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  tagline: string;
  description: string;
  image: string;
  link: string;
}

const slides: Slide[] = [
  {
    id: 1,
    title: 'Customized Cakes',
    tagline: 'Bespoke Celebration Atelier',
    description: 'Artisanal hand-crafted centerpieces sculpted to your exact vision and milestone moments.',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    link: '/custom-cakes',
  },
  {
    id: 2,
    title: 'Birthday Cakes',
    tagline: 'Signature Belgian Truffles',
    description: 'Decadent 70% Callebaut dark ganache, moist cocoa sponge, and fresh whipped berry creams.',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    link: '/cakes?category=birthday-cakes',
  },
  {
    id: 3,
    title: 'Wedding Cakes',
    tagline: 'Grand Nuptial Masterpieces',
    description: 'Architectural multi-tiered luxury tiers adorned with edible 24K gold foil and delicate sugar blooms.',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    link: '/cakes?category=wedding-cakes',
  },
  {
    id: 4,
    title: 'Anniversary Cakes',
    tagline: 'Romantic Heritage Creations',
    description: 'Velvety textures, European mascarpone, and fresh fruit ambrosia honoring lasting love.',
    image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    link: '/cakes?category=anniversary-cakes',
  },
  {
    id: 5,
    title: 'Chocolate Cakes',
    tagline: 'Pure Belgian Couverture',
    description: 'Pure Callebaut chocolate mousse, crunchy hazelnut praline, and silky dark ganache drips.',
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

  // Unified pointer swipe support for both desktop mouse drag and mobile touch gestures
  const handlePointerDown = (e: React.PointerEvent) => {
    touchStartXRef.current = e.clientX;
    touchEndXRef.current = null;
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    if (touchStartXRef.current !== null) {
      touchEndXRef.current = e.clientX;
    }
  };
  const handlePointerUp = () => {
    if (touchStartXRef.current !== null && touchEndXRef.current !== null) {
      const diff = touchStartXRef.current - touchEndXRef.current;
      if (diff > 45) nextSlide();
      else if (diff < -45) prevSlide();
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  const activeSlide = slides[current];

  return (
    <section
      className="relative w-full h-screen h-[100dvh] min-h-[580px] overflow-hidden bg-[#1A0502] text-white select-none cursor-grab active:cursor-grabbing"
      aria-label="Chef's Cake World Hero Carousel"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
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

            {/* Gentle Left-Side Scrim for Crisp Text Legibility (Right Side Cake Stays 100% Clear & Crisp) */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent pointer-events-none" />
          </div>
        );
      })}

      {/* 2. Main Content Stage (Anchored on the Left Side with Refined Editorial Hierarchy) */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 flex flex-col justify-center items-start">
        <div className="max-w-xl text-left space-y-3.5 sm:space-y-4 animate-in fade-in duration-500">
          {/* Refined Tagline Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[10px] xs:text-[11px] uppercase tracking-[0.25em] font-black text-amber-300 shadow-xs">
            <span>{activeSlide.tagline}</span>
          </div>

          {/* Category Title */}
          <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.1] uppercase drop-shadow-lg">
            {activeSlide.title}
          </h1>

          {/* Curated Description */}
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal max-w-md drop-shadow">
            {activeSlide.description}
          </p>

          {/* Elevated Action Button */}
          <div className="pt-2 sm:pt-3">
            <Link
              href={activeSlide.link}
              className="inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-chocolate text-xs sm:text-sm font-black transition-all shadow-xl hover:shadow-amber-400/30 active:scale-95 cursor-pointer uppercase tracking-wider group"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5] group-hover:translate-x-1 transition-transform" />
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
