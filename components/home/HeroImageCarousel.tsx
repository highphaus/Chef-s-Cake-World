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
    title: 'Custom Cakes',
    tagline: 'Made to Order',
    description: 'Fresh sponge and pure dairy cream shaped around your theme, colors, and celebration.',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    link: '/custom-cakes',
  },
  {
    id: 2,
    title: 'Birthday Cakes',
    tagline: 'Baked Fresh Daily',
    description: 'Light, fluffy sponge layers finished with rich chocolate and fresh cream every morning.',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    link: '/cakes?category=birthday-cakes',
  },
  {
    id: 3,
    title: 'Wedding Cakes',
    tagline: 'Tiered Specials',
    description: 'Graceful multi-tier cakes made by hand for weddings and family receptions.',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    link: '/cakes?category=wedding-cakes',
  },
  {
    id: 4,
    title: 'Anniversary Cakes',
    tagline: 'Celebrate Together',
    description: 'Smooth fresh cream cakes with gentle flavors made to share on your special day.',
    image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    link: '/cakes?category=anniversary-cakes',
  },
  {
    id: 5,
    title: 'Chocolate Cakes',
    tagline: 'Rich Belgian Cocoa',
    description: 'Moist chocolate cake topped with silky dark chocolate in every single slice.',
    image: '/hero-cakes/black-forest.jpg',
    link: '/cakes?category=chocolate-cakes',
  },
];

export default function HeroImageCarousel() {
  const [current, setCurrent] = useState(0);
  const pointerStartXRef = useRef<number | null>(null);
  const pointerEndXRef = useRef<number | null>(null);

  const SLIDE_DURATION = 4500;

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  // Continuous auto-scrolling (resets cleanly whenever current slide changes)
  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setCurrent((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION);

    return () => clearInterval(timer);
  }, [current]);

  // Unified pointer swipe support (ignores clicks originating on interactive buttons or links)
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    pointerStartXRef.current = e.clientX;
    pointerEndXRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (pointerStartXRef.current !== null) {
      pointerEndXRef.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    if (pointerStartXRef.current !== null && pointerEndXRef.current !== null) {
      const diff = pointerStartXRef.current - pointerEndXRef.current;
      if (diff > 45) nextSlide();
      else if (diff < -45) prevSlide();
    }
    pointerStartXRef.current = null;
    pointerEndXRef.current = null;
  };

  const activeSlide = slides[current];

  return (
    <section
      id="hero-section"
      className="relative w-full h-screen h-[100dvh] min-h-[580px] overflow-hidden bg-[#1A0502] text-white select-none cursor-grab active:cursor-grabbing"
      aria-label="Chef's Cake World Hero Carousel"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* 1. Full-Screen Background Images */}
      {slides.map((s, idx) => {
        const isActive = idx === current;
        return (
          <div
            key={s.id}
            className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-out pointer-events-none ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* Ambient blurred fill matching the slide colors */}
            <img
              src={s.image}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-2xl opacity-45 select-none"
              loading="eager"
              decoding="async"
            />
            {/* Zoomed-out cake photo showing the complete cake without cropping */}
            <div className="relative z-10 w-full md:w-[62%] lg:w-[58%] ml-auto h-full flex items-center justify-center px-6 sm:px-10 md:pr-16 pt-20 pb-8">
              <img
                src={s.image}
                alt={s.title}
                draggable={false}
                className="max-h-full max-w-full w-auto h-auto object-contain rounded-2xl shadow-2xl select-none"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        );
      })}

      {/* Clean Left-Side Editorial Scrim (Leaves Cake Photography Bright & Clear) */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/70 via-black/25 to-transparent pointer-events-none" />

      {/* 2. Left-Aligned Editorial Typography Stage */}
      <div className="relative z-20 h-full max-w-7xl mx-auto pl-14 pr-14 sm:pl-20 sm:pr-20 lg:pl-24 lg:pr-16 flex flex-col justify-center items-start pointer-events-none">
        <div
          key={activeSlide.id}
          className="max-w-lg text-left space-y-3.5 sm:space-y-4 pointer-events-auto"
        >
          {/* Editorial Index & Eyebrow */}
          <div className="flex items-center gap-3 text-[10.5px] sm:text-[11px] uppercase tracking-[0.28em] font-medium text-brand-gold [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
            <span className="tabular-nums">0{current + 1} / 0{slides.length}</span>
            <span className="w-7 sm:w-9 h-px bg-brand-gold/80" />
            <span>{activeSlide.tagline}</span>
          </div>

          {/* Editorial Display Headline */}
          <h1 className="font-heading text-3xl sm:text-4xl md:text-[44px] lg:text-[52px] font-medium text-white tracking-[-0.025em] leading-[1.08] [text-shadow:0_2px_18px_rgba(0,0,0,0.45)]">
            {activeSlide.title}
          </h1>

          {/* Thin Editorial Accent Rule */}
          <div className="w-12 h-[1.5px] bg-brand-gold/85" />

          {/* Concise Editorial Copy */}
          <p className="text-[13px] sm:text-[15px] text-white/90 leading-[1.6] font-normal max-w-[36ch] [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]">
            {activeSlide.description}
          </p>

          {/* Hairline Editorial CTA */}
          <div className="pt-2">
            <Link
              href={activeSlide.link}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-3 px-6 py-3 bg-black/25 backdrop-blur-[2px] border border-white/75 hover:bg-brand-gold hover:border-brand-gold hover:text-brand-chocolate text-white text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 group cursor-pointer"
            >
              <span>Explore Cakes</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Left & Right Navigation Arrows */}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          prevSlide();
        }}
        aria-label="Previous Slide"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/25 flex items-center justify-center transition-colors active:scale-90 cursor-pointer shadow-lg hover:border-brand-gold"
      >
        <ChevronLeft className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2]" />
      </button>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          nextSlide();
        }}
        aria-label="Next Slide"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/25 flex items-center justify-center transition-colors active:scale-90 cursor-pointer shadow-lg hover:border-brand-gold"
      >
        <ChevronRight className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2]" />
      </button>
    </section>
  );
}
