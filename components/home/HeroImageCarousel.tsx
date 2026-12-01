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
    tagline: 'Bespoke Editions',
    description: 'Sculpted bespoke centerpieces tailored to your milestone celebrations and personal aesthetic.',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    link: '/custom-cakes',
  },
  {
    id: 2,
    title: 'Birthday Cakes',
    tagline: 'Signature Celebrations',
    description: 'Handcrafted Belgian couverture sponge layered with fresh dairy cream and toasted pralines.',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    link: '/cakes?category=birthday-cakes',
  },
  {
    id: 3,
    title: 'Wedding Cakes',
    tagline: 'Nuptial Architecture',
    description: 'Graceful multi-tiered centerpieces finished with delicate sugar florals and edible gold leaf.',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    link: '/cakes?category=wedding-cakes',
  },
  {
    id: 4,
    title: 'Anniversary Cakes',
    tagline: 'Romantic Heritage',
    description: 'Velvety mascarpone textures and seasonal fruit compotes celebrating timeless milestones.',
    image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    link: '/cakes?category=anniversary-cakes',
  },
  {
    id: 5,
    title: 'Chocolate Cakes',
    tagline: '70% Belgian Couverture',
    description: 'Rich Callebaut dark ganache poured warm over moist, cloud-light artisan cocoa sponge.',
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

  const goToSlide = (index: number) => {
    setCurrent(index);
  };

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
            <img
              src={s.image}
              alt={s.title}
              draggable={false}
              className="w-full h-full object-cover object-center select-none"
              loading="eager"
              decoding="async"
            />
          </div>
        );
      })}

      {/* Clean Left-Side Editorial Scrim (Leaves Cake Photography Bright & Clear) */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/70 via-black/25 to-transparent pointer-events-none" />

      {/* 2. Left-Aligned Editorial Typography Stage */}
      <div className="relative z-20 h-full max-w-7xl mx-auto pl-14 pr-14 sm:pl-20 sm:pr-20 lg:pl-24 lg:pr-16 flex flex-col justify-center items-start pointer-events-none">
        <div
          key={activeSlide.id}
          className="max-w-md text-left space-y-3 sm:space-y-4 pointer-events-auto"
        >
          {/* Editorial Index & Eyebrow */}
          <div className="flex items-center gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] font-medium text-brand-gold">
            <span>0{current + 1} / 0{slides.length}</span>
            <span className="w-6 sm:w-8 h-px bg-brand-gold/70" />
            <span>{activeSlide.tagline}</span>
          </div>

          {/* Refined Editorial Display Headline */}
          <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-light text-white tracking-[-0.015em] leading-[1.15]">
            {activeSlide.title}
          </h1>

          {/* Concise Editorial Copy */}
          <p className="text-xs sm:text-[13px] text-white/80 leading-relaxed font-light max-w-sm tracking-wide">
            {activeSlide.description}
          </p>

          {/* Hairline Editorial CTA */}
          <div className="pt-2">
            <Link
              href={activeSlide.link}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-3 px-6 py-2.5 border border-white/65 hover:bg-white hover:text-brand-chocolate text-white text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.22em] transition-all duration-300 group cursor-pointer"
            >
              <span>Explore Collection</span>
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

      {/* 4. Centered Indicator Dots */}
      <div className="absolute bottom-7 sm:bottom-9 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 border border-white/20">
        {slides.map((_, idx) => {
          const isActive = idx === current;
          return (
            <button
              key={idx}
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                goToSlide(idx);
              }}
              aria-label={`Slide ${idx + 1}`}
              className="p-1 cursor-pointer transition-transform active:scale-90"
            >
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isActive ? 'w-7 bg-brand-gold' : 'w-1.5 bg-white/45 hover:bg-white/80'
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
