'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  tagline: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  link: string;
  ctaLabel?: string;
}

const slides: Slide[] = [
  {
    id: 1,
    title: 'Signature Celebration Cakes',
    tagline: 'Baked Fresh Daily',
    description: 'Velvety Red Velvet, mango mirror glaze, dark chocolate truffle, and signature layered cakes.',
    desktopImage: '/Hero/desktoplaptop/01.png',
    mobileImage: '/Hero/Mobiles/01M - Copy.png',
    link: '/cakes?type=cake',
    ctaLabel: 'Explore Cakes',
  },
  {
    id: 2,
    title: 'Custom & Designer Cakes',
    tagline: 'Made to Order',
    description: 'Marbled berry swirl, white truffle almond, and nutty caramel creations crafted for every occasion.',
    desktopImage: '/Hero/desktoplaptop/02.png',
    mobileImage: '/Hero/Mobiles/02M - Copy.png',
    link: '/custom-cakes',
    ctaLabel: 'Order Custom Cake',
  },
  {
    id: 3,
    title: 'Rich Plum & Fruit Classics',
    tagline: 'Heritage Recipe',
    description: 'Warm, deeply spiced fruit & nut celebration cakes soaked and baked with care.',
    desktopImage: '/Hero/desktoplaptop/03.png',
    mobileImage: '/Hero/Mobiles/03M - Copy.png',
    link: '/cakes?category=special-cakes',
  },
  {
    id: 4,
    title: 'Pistachio & Gourmet Specials',
    tagline: 'Chef Originals',
    description: 'Vibrant pistachio mirror glaze, multi-layer rainbow sponge, and chef specialty recipes.',
    desktopImage: '/Hero/desktoplaptop/04.png',
    mobileImage: '/Hero/Mobiles/04m - Copy.png',
    link: '/cakes?category=premium-cakes',
  },
  {
    id: 5,
    title: 'Artisan Slices & Pastries',
    tagline: 'Freshly Sliced Daily',
    description: 'Belgian chocolate truffle, Black Forest, White Forest, and fruit-layered single slices.',
    desktopImage: '/Hero/desktoplaptop/05.png',
    mobileImage: '/Hero/Mobiles/05m - Copy.png',
    link: '/pastries',
    ctaLabel: 'Explore Pastries',
  },
];

export default function HeroImageCarousel() {
  const [current, setCurrent] = useState(0);
  const [preloadNext, setPreloadNext] = useState(false);
  const pointerStartXRef = useRef<number | null>(null);
  const pointerEndXRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchEndRef = useRef<{ x: number; y: number } | null>(null);

  const SLIDE_DURATION = 6500;

  useEffect(() => {
    const t = setTimeout(() => setPreloadNext(true), 2200);
    return () => clearTimeout(t);
  }, []);

  const nextSlide = useCallback(() => {
    setPreloadNext(true);
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setPreloadNext(true);
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  // Continuous auto-scrolling without resetting interval listeners on every tick
  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      nextSlide();
    }, SLIDE_DURATION);

    return () => clearInterval(timer);
  }, [nextSlide]);

  // Native mobile touch swipe support (horizontal swipe changes slides while keeping vertical scroll smooth)
  const handleTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
    touchEndRef.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchEndRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = () => {
    if (touchStartRef.current && touchEndRef.current) {
      const dx = touchStartRef.current.x - touchEndRef.current.x;
      const dy = touchStartRef.current.y - touchEndRef.current.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0) nextSlide();
        else prevSlide();
      }
    }
    touchStartRef.current = null;
    touchEndRef.current = null;
  };

  // Mouse drag swipe support on desktop (ignores touch pointers so touch uses native handlers above)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    pointerStartXRef.current = e.clientX;
    pointerEndXRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if (pointerStartXRef.current !== null) {
      pointerEndXRef.current = e.clientX;
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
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
      style={{ touchAction: 'pan-y' }}
      className="relative w-full h-[82dvh] min-h-[500px] max-h-[700px] md:h-[92dvh] lg:h-[100dvh] md:min-h-[560px] md:max-h-none overflow-hidden bg-[#1A0502] text-white select-none cursor-grab active:cursor-grabbing"
      aria-label="Chef's Cake World Hero Carousel"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* 1. Full-Screen Background Images (Mount prev/next adjacent slides immediately; all after warmup) */}
      {slides.map((s, idx) => {
        const isActive = idx === current;
        const isAdjacent =
          idx === (current + 1) % slides.length ||
          idx === (current - 1 + slides.length) % slides.length;
        const shouldMount = idx === 0 || isActive || isAdjacent || preloadNext;
        if (!shouldMount) return null;
        return (
          <div
            key={s.id}
            className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-out pointer-events-none ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <Image
              src={s.desktopImage}
              alt={s.title}
              fill
              sizes="(min-width: 768px) 100vw, 1px"
              quality={idx === 0 ? 85 : 80}
              priority={idx === 0}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              draggable={false}
              className="hidden md:block object-cover object-center select-none"
            />
            <Image
              src={s.mobileImage}
              alt={s.title}
              fill
              sizes="(max-width: 767px) 100vw, 1px"
              quality={idx === 0 ? 78 : 72}
              loading={idx === 0 ? 'eager' : 'lazy'}
              draggable={false}
              className="block md:hidden object-cover object-center select-none"
            />
          </div>
        );
      })}

      {/* Subtle bottom vignette on mobile for arrows; left-side editorial scrim on desktop */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/35 via-transparent to-transparent md:bg-gradient-to-r md:from-black/85 md:via-black/45 md:to-transparent pointer-events-none" />

      {/* 2. Left-Aligned Editorial Typography Stage (Desktop/laptop only; hidden on mobile so photos shine cleanly) */}
      <div className="relative z-20 hidden md:flex h-full w-full py-0 md:pl-20 lg:pl-24 md:pr-8 flex-col justify-center items-start pointer-events-none">
        <div
          key={activeSlide.id}
          className="w-full max-w-[270px] xs:max-w-[295px] sm:max-w-[340px] md:max-w-[390px] lg:max-w-[430px] text-left space-y-2 sm:space-y-3 md:space-y-4 pointer-events-auto"
        >
          {/* Editorial Index & Eyebrow */}
          <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.26em] font-medium text-brand-gold [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
            <span className="tabular-nums">0{current + 1} / 0{slides.length}</span>
            <span>{activeSlide.tagline}</span>
          </div>

          {/* Editorial Display Headline */}
          <h1 className="font-heading text-[clamp(1.45rem,5.8vw,2.25rem)] md:text-[clamp(1.9rem,3.4vw,3rem)] font-medium text-white tracking-[-0.025em] leading-[1.08] [text-shadow:0_2px_18px_rgba(0,0,0,0.45)]">
            {activeSlide.title}
          </h1>

          {/* Concise Editorial Copy */}
          <p className="text-xs sm:text-[13.5px] md:text-[15px] text-white/90 leading-[1.5] font-normal max-w-[28ch] sm:max-w-[32ch] md:max-w-[34ch] [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]">
            {activeSlide.description}
          </p>

          {/* Hairline Editorial CTA */}
          <div className="pt-1 sm:pt-1.5 md:pt-2">
            <Link
              href={activeSlide.link}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 sm:gap-2.5 px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 min-h-[40px] sm:min-h-[44px] bg-black/25 backdrop-blur-[2px] border border-white/75 hover:bg-brand-gold hover:border-brand-gold hover:text-brand-chocolate text-white text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] transition-all duration-300 group cursor-pointer"
            >
              <span>{activeSlide.ctaLabel || 'Explore Cakes'}</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Mobile Bottom Bar: Left-Aligned Prev/Next Arrows & Right Swipe Hint */}
      <div className="md:hidden absolute bottom-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              prevSlide();
            }}
            aria-label="Previous Slide"
            className="flex w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/30 items-center justify-center transition-colors active:scale-90 cursor-pointer shadow-lg hover:border-brand-gold"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2]" />
          </button>
          <button
            type="button"
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              nextSlide();
            }}
            aria-label="Next Slide"
            className="flex w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/30 items-center justify-center transition-colors active:scale-90 cursor-pointer shadow-lg hover:border-brand-gold"
          >
            <ChevronRight className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        <button
          type="button"
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            nextSlide();
          }}
          aria-label="Swipe for next slide"
          className="pointer-events-auto inline-flex items-center gap-1.5 text-xs font-normal text-white/95 [text-shadow:0_1px_8px_rgba(0,0,0,0.65)] py-1 px-1 cursor-pointer active:scale-95 transition-transform"
        >
          <span>Swipe</span>
          <ArrowRight className="w-3.5 h-3.5 text-brand-gold stroke-[1.5]" />
        </button>
      </div>

      {/* 4. Desktop/Laptop Side Navigation Arrows */}
      <button
        type="button"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          prevSlide();
        }}
        aria-label="Previous Slide"
        className="hidden md:flex absolute left-5 lg:left-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/30 items-center justify-center transition-colors active:scale-90 cursor-pointer shadow-lg hover:border-brand-gold"
      >
        <ChevronLeft className="w-5 h-5 stroke-[2]" />
      </button>

      <button
        type="button"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          nextSlide();
        }}
        aria-label="Next Slide"
        className="hidden md:flex absolute right-5 lg:right-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/30 items-center justify-center transition-colors active:scale-90 cursor-pointer shadow-lg hover:border-brand-gold"
      >
        <ChevronRight className="w-5 h-5 stroke-[2]" />
      </button>
    </section>
  );
}
