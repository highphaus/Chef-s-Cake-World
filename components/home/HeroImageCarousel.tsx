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
    mobileImage: '/Hero/Mobiles/01M (1).png',
    link: '/cakes?type=cake',
    ctaLabel: 'Explore Cakes',
  },
  {
    id: 2,
    title: 'Designer & Floral Creations',
    tagline: 'Made to Order',
    description: 'Marbled berry swirl, white truffle almond, and nutty caramel creations crafted for every occasion.',
    desktopImage: '/Hero/desktoplaptop/02.png',
    mobileImage: '/Hero/Mobiles/02M (1).png',
    link: '/custom-cakes',
    ctaLabel: 'Order Custom Cake',
  },
  {
    id: 3,
    title: 'Rich Plum & Fruit Classics',
    tagline: 'Heritage Recipe',
    description: 'Warm, deeply spiced fruit & nut celebration cakes soaked and baked with care.',
    desktopImage: '/Hero/desktoplaptop/03.png',
    mobileImage: '/Hero/Mobiles/03M (1).png',
    link: '/cakes?category=plum-cakes',
    ctaLabel: 'Explore Plum Cakes',
  },
  {
    id: 4,
    title: 'Pistachio & Gourmet Specials',
    tagline: 'Chef Originals',
    description: 'Vibrant pistachio mirror glaze, multi-layer rainbow sponge, and chef specialty recipes.',
    desktopImage: '/Hero/desktoplaptop/04.png',
    mobileImage: '/Hero/Mobiles/04m (1).png',
    link: '/cakes?category=premium-cakes',
    ctaLabel: 'Explore Premium Cakes',
  },
  {
    id: 5,
    title: 'Layered Celebration Slices',
    tagline: 'Crafted Fresh Daily',
    description: 'Belgian chocolate truffle, Black Forest, Red Velvet, butterscotch, and rainbow layered creations.',
    desktopImage: '/Hero/desktoplaptop/05.png',
    mobileImage: '/Hero/Mobiles/05m (1).png',
    link: '/cakes',
    ctaLabel: 'Explore Cakes',
  },
  {
    id: 6,
    title: 'Custom Theme & Kids Cakes',
    tagline: 'Bespoke Theme Cakes',
    description: 'Princess, jungle safari, cartoon & multi-tier custom birthday cakes crafted to your photo or idea.',
    desktopImage: '/Hero/desktoplaptop/06.png',
    mobileImage: '/Hero/Mobiles/06m.png',
    link: '/custom-cakes',
    ctaLabel: 'Customize Your Cake',
  },
  {
    id: 7,
    title: 'Christmas & New Year Plum Cakes',
    tagline: 'Festive Collection',
    description: 'Rich Plum Cake, Exotic Plum, Jealousy Plum, Carrot & Dates, and Pure Ghee Cake packed for gifting.',
    desktopImage: '/Hero/desktoplaptop/07.png',
    mobileImage: '/Hero/Mobiles/07m.png',
    link: '/cakes?category=plum-cakes',
    ctaLabel: 'Shop Plum Cakes',
  },
];

export default function HeroImageCarousel() {
  const [current, setCurrent] = useState(0);
  const [preloadNext, setPreloadNext] = useState(false);
  const pointerStartXRef = useRef<number | null>(null);
  const pointerEndXRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchEndRef = useRef<{ x: number; y: number } | null>(null);

  const SLIDE_DURATION = 5000;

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

      {/* Bottom gradient scrim on mobile for crisp text legibility; left-side editorial scrim on desktop */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent md:bg-gradient-to-r md:from-black/85 md:via-black/45 md:to-transparent pointer-events-none" />

      {/* 2. Left-Aligned Editorial Typography Stage (Bottom-left on mobile, vertically centered left on desktop) */}
      <div className="relative z-20 flex h-full w-full justify-end pb-7 pt-20 pl-4 pr-10 md:py-0 md:pl-20 lg:pl-24 md:pr-8 flex-col md:justify-center items-start pointer-events-none">
        <div
          key={activeSlide.id}
          className="w-full max-w-[300px] sm:max-w-[350px] md:max-w-[390px] lg:max-w-[430px] text-left space-y-1.5 sm:space-y-3 md:space-y-4 pointer-events-auto"
        >
          {/* Editorial Index & Eyebrow */}
          <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.26em] font-medium text-brand-gold [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
            <span className="tabular-nums">0{current + 1} / 0{slides.length}</span>
            <span>{activeSlide.tagline}</span>
          </div>

          {/* Editorial Display Headline */}
          <h1 className="font-rounded text-[clamp(1.35rem,5.4vw,2rem)] md:text-[clamp(1.95rem,3.6vw,3.1rem)] font-semibold text-white tracking-[-0.015em] leading-[1.08] [text-shadow:0_2px_18px_rgba(0,0,0,0.55)]">
            {activeSlide.title}
          </h1>

          {/* Concise Editorial Copy */}
          <p className="text-[11.5px] sm:text-[13.5px] md:text-[15px] text-white/90 leading-[1.45] font-normal max-w-[32ch] md:max-w-[34ch] [text-shadow:0_1px_12px_rgba(0,0,0,0.65)] line-clamp-2 sm:line-clamp-none">
            {activeSlide.description}
          </p>

          {/* Hairline Editorial CTA */}
          <div className="pt-1 sm:pt-1.5 md:pt-2">
            <Link
              href={activeSlide.link}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 sm:gap-2.5 px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 min-h-[38px] sm:min-h-[44px] bg-black/35 backdrop-blur-[2px] border border-white/75 hover:bg-brand-gold hover:border-brand-gold hover:text-brand-chocolate text-white text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] transition-all duration-300 group cursor-pointer"
            >
              <span>{activeSlide.ctaLabel || 'Explore Cakes'}</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Side Navigation Arrows (Visible on Both Left & Right Sides on Mobile and Desktop) */}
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
        className="flex absolute left-2.5 sm:left-4 md:left-5 lg:left-6 top-[40%] md:top-1/2 -translate-y-1/2 z-40 w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/30 items-center justify-center transition-colors active:scale-90 cursor-pointer shadow-lg hover:border-brand-gold"
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2]" />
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
        className="flex absolute right-2.5 sm:right-4 md:right-5 lg:right-6 top-[40%] md:top-1/2 -translate-y-1/2 z-40 w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/30 items-center justify-center transition-colors active:scale-90 cursor-pointer shadow-lg hover:border-brand-gold"
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2]" />
      </button>
    </section>
  );
}
