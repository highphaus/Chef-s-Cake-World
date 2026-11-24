'use client';

import React, { useState, useRef, useCallback, useEffect, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw, Sparkles, Scissors, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  HERO_FLAVOURS,
  R,
  HALF,
  SPRINKLES,
  bodyPath,
  pt,
  sector,
  toColour,
} from '@/lib/heroCakeData';

type Spark = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  spin: number;
  dur: number;
  fill: string;
};

let sparkId = 0;

const getPointerState = (e: PointerEvent<SVGSVGElement> | MouseEvent<SVGSVGElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const dx = e.clientX - (rect.left + rect.width / 2);
  const dy = e.clientY - (rect.top + rect.height / 2);
  const scale = 620 / (rect.width || 620);
  const svgDist = Math.hypot(dx, dy) * scale;
  const angle = Number(((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(2));
  return { isOverCake: svgDist <= 300, angle };
};

export default function InteractiveCakeHero() {
  const [idx, setIdx] = useState(0);
  const [cut, setCut] = useState<number | null>(null);
  const [cutCount, setCutCount] = useState(0);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [selectedWeight, setSelectedWeight] = useState<'0.5kg' | '1kg' | '2kg'>('0.5kg');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isAnimatingRef = useRef(false);

  // Direct angle ref for knife aiming tracking with zero React re-renders
  const hoverAngleRef = useRef(-38);

  // Smooth Cake Carousel Switcher with Fade-Out / Fade-In Motion
  const changeCake = useCallback((nextVal: number | ((prev: number) => number)) => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    setIsTransitioning(true);

    setTimeout(() => {
      setIdx(nextVal);
      setCut(null);
      setSparks([]);
      setTimeout(() => {
        setIsTransitioning(false);
        isAnimatingRef.current = false;
      }, 50);
    }, 320);
  }, []);

  // Automatic Carousel Movement with Fade-In / Fade-Out Motion
  useEffect(() => {
    if (isHovered || cut !== null) return;

    const timer = setInterval(() => {
      changeCake((prev) => (prev + 1) % HERO_FLAVOURS.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [isHovered, cut, changeCake]);

  // Mobile Carousel Touch & Gesture Navigation
  const mobileSvgRef = useRef<SVGSVGElement>(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const isSwiping = useRef(false);

  const handleMobileTouchStart = (e: React.TouchEvent) => {
    setIsHovered(true);
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isSwiping.current = false;
  };

  const handleMobileTouchMove = (e: React.TouchEvent) => {
    const diffX = e.touches[0].clientX - touchStartX.current;
    const diffY = e.touches[0].clientY - touchStartY.current;
    if (Math.abs(diffX) > 10 && Math.abs(diffX) > Math.abs(diffY)) {
      isSwiping.current = true;
    }
  };

  const handleMobileTouchEnd = (e: React.TouchEvent) => {
    setIsHovered(false);
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - touchStartY.current;

    // Horizontal swipe detected -> switch cake with fade motion
    if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX < 0) {
        // Swipe left -> Next cake
        changeCake((prev) => (prev + 1) % HERO_FLAVOURS.length);
      } else {
        // Swipe right -> Previous cake
        changeCake((prev) => (prev - 1 + HERO_FLAVOURS.length) % HERO_FLAVOURS.length);
      }
    }
  };

  const f = HERO_FLAVOURS[idx];

  const getPriceForWeight = (basePrice: number, weight: '0.5kg' | '1kg' | '2kg') => {
    if (weight === '1kg') return Math.round(basePrice * 1.85);
    if (weight === '2kg') return Math.round(basePrice * 3.5);
    return basePrice;
  };

  const updateHoverGuide = useCallback((angle: number) => {
    hoverAngleRef.current = angle;
  }, []);

  const doCut = useCallback((angle: number) => {
    setCut(angle);
    setCutCount((n) => n + 1);

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const batch: Spark[] = Array.from({ length: 22 }, (_, i) => {
      const [x, y] = pt(R * 0.72, angle + (Math.random() - 0.5) * 28);
      const [dx, dy] = pt(100 + Math.random() * 150, angle + (Math.random() - 0.5) * 130);
      return {
        id: ++sparkId,
        x,
        y,
        dx,
        dy,
        spin: Number(((Math.random() - 0.5) * 540).toFixed(1)),
        dur: Math.round(800 + Math.random() * 450),
        fill: SPRINKLES[i % SPRINKLES.length],
      };
    });

    setSparks((prev) => [...prev, ...batch]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((p) => !batch.includes(p)));
    }, 1350);
  }, []);

  const handlePointerMove = useCallback(
    (e: PointerEvent<SVGSVGElement>) => {
      const { isOverCake, angle } = getPointerState(e);
      if (isOverCake) {
        updateHoverGuide(angle);
        e.currentTarget.style.cursor = 'pointer';
      } else {
        e.currentTarget.style.cursor = 'default';
      }
    },
    [updateHoverGuide]
  );

  const handlePointerLeave = useCallback((e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.style.cursor = 'default';
  }, []);

  const handleSvgClick = useCallback(
    (e: MouseEvent<SVGSVGElement>) => {
      e.stopPropagation();
      const { angle } = getPointerState(e);
      updateHoverGuide(angle);
      doCut(angle);
    },
    [doCut, updateHoverGuide]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<SVGSVGElement>) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        updateHoverGuide(hoverAngleRef.current - 12);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        updateHoverGuide(hoverAngleRef.current + 12);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        doCut(hoverAngleRef.current);
      }
    },
    [doCut, updateHoverGuide]
  );

  const themeVars = {
    '--bg': f.bg,
    '--frost': f.frost,
    '--sponge': f.sponge,
    '--fill': f.fill,
    '--accent': f.accent,
    '--ink': '#301612',
    '--paper': '#FFFFFF',
    '--plate': '#FFFFFF',
  } as CSSProperties;

  const bodyClipId = `cakeBodyClip-${cutCount}`;

  return (
    <section
      style={themeVars}
      className="relative w-full flex flex-col justify-start overflow-x-hidden bg-white/70 py-10 sm:py-14 lg:py-16 border-y border-brand-chocolate/10"
    >
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Section Header */}
        <div className="w-full max-w-7xl mx-auto mb-6 sm:mb-10 pb-3 border-b border-brand-chocolate/10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
              Interactive Flavour Atelier
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate font-extrabold">
              Slice, Explore &amp; Taste The Difference
            </h2>
            <p className="text-xs sm:text-sm text-[#573E36] mt-1 font-body max-w-2xl">
              Aim your blade over any artisan cake, tap to cut a slice, and inspect the freshly crafted inner layers, fillings, and real-time pricing.
            </p>
          </div>

          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-chocolate/8 border border-brand-chocolate/15 text-brand-chocolate text-xs font-bold shadow-2xs shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[#853205]" />
            <span>Interactive 360&deg; Slicing Experience</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 xl:gap-14 w-full">
          {/* CENTER STAGE: Photorealistic Sliceable Real Cake Stage */}
          <div className="relative flex flex-col items-center justify-start w-full max-w-[480px] sm:max-w-[540px] lg:max-w-[580px] xl:max-w-[620px] shrink-0 -mt-2 sm:-mt-4 lg:-mt-10 xl:-mt-12">
            {/* 1. DESKTOP VIEW (100% Original Slicing & Aiming Experience for Bigger Devices) */}
            <div
              className="hidden lg:flex flex-col items-center justify-center w-full"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <div className="relative w-full max-w-[440px] sm:max-w-[500px] lg:max-w-[540px] xl:max-w-[580px] 2xl:max-w-[620px] aspect-square mx-auto">
                {/* Left Arrow Button (Vertically Centered in Middle Portion) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    changeCake((prev) => (prev - 1 + HERO_FLAVOURS.length) % HERO_FLAVOURS.length);
                  }}
                  aria-label="Previous cake flavour"
                  className="absolute -left-3.5 xl:-left-6 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs select-none pointer-events-auto"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Right Arrow Button (Vertically Centered in Middle Portion) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    changeCake((prev) => (prev + 1) % HERO_FLAVOURS.length);
                  }}
                  aria-label="Next cake flavour"
                  className="absolute -right-3.5 xl:-right-6 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs select-none pointer-events-auto"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div
                  className={`w-full h-full transition-all duration-400 ease-in-out transform ${
                    isTransitioning
                      ? 'opacity-0 scale-95 blur-xs'
                      : 'opacity-100 scale-100 blur-none'
                  }`}
                >
                  <svg
                    className="relative z-10 w-full h-full block cursor-default touch-manipulation overflow-visible select-none focus:outline-none"
                    viewBox="-310 -310 620 620"
                    role="button"
                    tabIndex={0}
                    aria-label="Interactive Real Cake. Move pointer over cake to aim knife blade, click or press Enter to cut a slice."
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    onClick={handleSvgClick}
                    onKeyDown={handleKeyDown}
                  >
                    <defs>
                      {/* Dynamic Clip Path for Main Cake Body */}
                      <clipPath id={bodyClipId}>
                        <path d={bodyPath(cut)} />
                      </clipPath>

                      {/* Fixed Clip Path for Wedge Slice */}
                      <clipPath id="cakeWedgeClip">
                        <path d={sector(R, HALF)} />
                      </clipPath>

                      {/* Realistic Whole Cake Elevation Shadow */}
                      <filter id="cakeBodyShadow" x="-15%" y="-15%" width="130%" height="135%">
                        <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#301612" floodOpacity="0.22" />
                      </filter>

                      {/* Realistic Separated Wedge Slice Shadow */}
                      <filter id="sliceWedgeShadow" x="-25%" y="-25%" width="150%" height="150%">
                        <feDropShadow dx="5" dy="12" stdDeviation="10" floodColor="#301612" floodOpacity="0.3" />
                      </filter>
                    </defs>

                    {/* Main Cake Body (Photorealistic Clipped Real Image) */}
                    <g filter="url(#cakeBodyShadow)">
                      <image
                        href={f.image}
                        x={-R}
                        y={-R}
                        width={2 * R}
                        height={2 * R}
                        preserveAspectRatio="xMidYMid slice"
                        clipPath={`url(#${bodyClipId})`}
                      />
                    </g>

                    {/* Animated Cut Wedge (Real Image Pixels Counter-Rotated to Stay Perfectly Aligned) */}
                    {cut !== null && (
                      <g
                        key={cutCount}
                        className="cake-wedge"
                        style={{ '--a': `${cut}deg` } as CSSProperties}
                        filter="url(#sliceWedgeShadow)"
                      >
                        <g clipPath="url(#cakeWedgeClip)">
                          <image
                            href={f.image}
                            x={-R}
                            y={-R}
                            width={2 * R}
                            height={2 * R}
                            preserveAspectRatio="xMidYMid slice"
                            transform={`rotate(${-cut})`}
                          />
                        </g>
                      </g>
                    )}

                    {/* Flying 24K Gold Leaf & Cocoa Shaving Sparks on Cut */}
                    <g pointerEvents="none">
                      {sparks.map((p) => (
                        <rect
                          key={p.id}
                          className="cake-spark"
                          x={-6}
                          y={-2.5}
                          width={12}
                          height={5}
                          rx={2}
                          fill={p.fill}
                          style={
                            {
                              '--x': `${p.x}px`,
                              '--y': `${p.y}px`,
                              '--dx': `${p.x + p.dx}px`,
                              '--dy': `${p.y + p.dy}px`,
                              '--s': `${p.spin}deg`,
                              animationDuration: `${p.dur}ms`,
                            } as CSSProperties
                          }
                        />
                      ))}
                    </g>
                  </svg>
                </div>
              </div>

              {/* Clean Guidance Pill Below Platter (Desktop) */}
              <div className="-mt-4 relative z-20 inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/95 border border-brand-chocolate/20 shadow-sm text-xs font-semibold text-[#1a0805]">
                <Scissors className="w-4 h-4 text-brand-chocolate shrink-0" />
                {cut === null ? (
                  <span>
                    <strong className="font-black text-[#1a0805]">Move over the cake</strong> to aim blade &bull;{' '}
                    <strong className="font-black text-[#1a0805]">Tap anywhere</strong> to cut a slice
                  </span>
                ) : (
                  <span>
                    <strong className="font-black text-[#1a0805]">Slice cut cleanly!</strong> Explore layers or tap cake to slice elsewhere
                  </span>
                )}
              </div>

              {/* Carousel Pagination Dots (Desktop) */}
              <div className="flex items-center justify-center gap-2 mt-3 z-20">
                {HERO_FLAVOURS.map((flavor, index) => {
                  const isActive = index === idx;
                  return (
                    <button
                      key={flavor.id}
                      type="button"
                      onClick={() => changeCake(index)}
                      aria-label={`Switch to ${flavor.name}`}
                      title={flavor.name}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'w-7 bg-brand-chocolate shadow-xs'
                          : 'w-2 bg-brand-chocolate/20 hover:bg-brand-chocolate/45'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* 2. MOBILE VIEW (Centered Interactive Cake with Left & Right Arrow Buttons & Touch Swipe) */}
            <div className="block lg:hidden w-full relative flex flex-col items-center justify-center -mt-6 sm:-mt-8 mb-2">
              {/* Centered Cake Stage with Touch Swipe & Middle Edge Arrow Buttons */}
              <div
                className="relative w-full max-w-[310px] xs:max-w-[340px] sm:max-w-[380px] aspect-square mx-auto flex items-center justify-center select-none"
                onTouchStart={handleMobileTouchStart}
                onTouchMove={handleMobileTouchMove}
                onTouchEnd={handleMobileTouchEnd}
              >
                {/* Left Arrow Button (Vertically Centered in Middle Portion) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    changeCake((prev) => (prev - 1 + HERO_FLAVOURS.length) % HERO_FLAVOURS.length);
                  }}
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    changeCake((prev) => (prev - 1 + HERO_FLAVOURS.length) % HERO_FLAVOURS.length);
                  }}
                  aria-label="Previous cake flavour"
                  className="absolute -left-2 xs:-left-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 xs:w-11 xs:h-11 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs select-none pointer-events-auto"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Right Arrow Button (Vertically Centered in Middle Portion) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    changeCake((prev) => (prev + 1) % HERO_FLAVOURS.length);
                  }}
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    changeCake((prev) => (prev + 1) % HERO_FLAVOURS.length);
                  }}
                  aria-label="Next cake flavour"
                  className="absolute -right-2 xs:-right-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 xs:w-11 xs:h-11 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs select-none pointer-events-auto"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Symmetrical Centered Interactive SVG Cake with Fade-In / Fade-Out Motion */}
                <div
                  className={`w-full h-full transition-all duration-400 ease-in-out transform ${
                    isTransitioning
                      ? 'opacity-0 scale-95 blur-xs'
                      : 'opacity-100 scale-100 blur-none'
                  }`}
                >
                  <svg
                    ref={mobileSvgRef}
                    className="w-full h-full block touch-manipulation overflow-visible select-none cursor-pointer"
                    viewBox="-310 -310 620 620"
                    onClick={handleSvgClick}
                    onTouchEnd={(e) => {
                      e.stopPropagation();
                      const touch = e.changedTouches[0];
                      if (touch && mobileSvgRef.current) {
                        const rect = mobileSvgRef.current.getBoundingClientRect();
                        const dx = touch.clientX - (rect.left + rect.width / 2);
                        const dy = touch.clientY - (rect.top + rect.height / 2);
                        const angle = Number(((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(2));
                        doCut(angle);
                      }
                    }}
                  >
                    <defs>
                      <clipPath id={`${bodyClipId}-mob`}>
                        <path d={bodyPath(cut)} />
                      </clipPath>
                      <clipPath id="cakeWedgeClip-mob">
                        <path d={sector(R, HALF)} />
                      </clipPath>
                      <filter id="cakeBodyShadow-mob" x="-15%" y="-15%" width="130%" height="135%">
                        <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#301612" floodOpacity="0.22" />
                      </filter>
                      <filter id="sliceWedgeShadow-mob" x="-25%" y="-25%" width="150%" height="150%">
                        <feDropShadow dx="5" dy="12" stdDeviation="10" floodColor="#301612" floodOpacity="0.3" />
                      </filter>
                    </defs>

                    {/* Main Cake Body */}
                    <g filter="url(#cakeBodyShadow-mob)">
                      <image
                        href={f.image}
                        x={-R}
                        y={-R}
                        width={2 * R}
                        height={2 * R}
                        preserveAspectRatio="xMidYMid slice"
                        clipPath={`url(#${bodyClipId}-mob)`}
                      />
                    </g>

                    {/* Animated Cut Wedge */}
                    {cut !== null && (
                      <g
                        key={cutCount}
                        className="cake-wedge"
                        style={{ '--a': `${cut}deg` } as CSSProperties}
                        filter="url(#sliceWedgeShadow-mob)"
                      >
                        <g clipPath="url(#cakeWedgeClip-mob)">
                          <image
                            href={f.image}
                            x={-R}
                            y={-R}
                            width={2 * R}
                            height={2 * R}
                            preserveAspectRatio="xMidYMid slice"
                            transform={`rotate(${-cut})`}
                          />
                        </g>
                      </g>
                    )}

                    {/* Flying sparks */}
                    <g pointerEvents="none">
                      {sparks.map((p) => (
                        <rect
                          key={p.id}
                          className="cake-spark"
                          x={-6}
                          y={-2.5}
                          width={12}
                          height={5}
                          rx={2}
                          fill={p.fill}
                          style={
                            {
                              '--x': `${p.x}px`,
                              '--y': `${p.y}px`,
                              '--dx': `${p.x + p.dx}px`,
                              '--dy': `${p.y + p.dy}px`,
                              '--s': `${p.spin}deg`,
                              animationDuration: `${p.dur}ms`,
                            } as CSSProperties
                          }
                        />
                      ))}
                    </g>
                  </svg>
                </div>
              </div>

              {/* Mobile Carousel Guidance */}
              <div className="mt-2 text-center flex flex-col items-center">
                {cut !== null ? (
                  <button
                    type="button"
                    onClick={() => setCut(null)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-brand-peach border border-brand-chocolate/25 text-xs font-black text-[#1a0805] transition-all shadow-xs cursor-pointer active:scale-95"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Whole Cake</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/95 border border-brand-chocolate/20 shadow-xs text-[11px] font-bold text-[#1a0805]">
                    <Scissors className="w-3.5 h-3.5 text-brand-chocolate" />
                    <span>Swipe to switch &bull; Tap cake to slice</span>
                  </div>
                )}

                {/* Mobile Carousel Pagination Dots */}
                <div className="flex items-center justify-center gap-1.5 mt-2.5 z-20">
                  {HERO_FLAVOURS.map((flavor, index) => {
                    const isActive = index === idx;
                    return (
                      <button
                        key={flavor.id}
                        type="button"
                        onClick={() => changeCake(index)}
                        aria-label={`Switch to ${flavor.name}`}
                        title={flavor.name}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'w-6 bg-brand-chocolate shadow-xs'
                            : 'w-1.5 bg-brand-chocolate/35 hover:bg-brand-chocolate/70'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Revealed Only When Cake Is Cut */}
          {cut !== null && (
            <aside
              aria-live="polite"
              className="w-full max-w-sm lg:max-w-[340px] xl:max-w-[370px] shrink-0 lg:self-start animate-in fade-in slide-in-from-right-4 duration-300"
            >
              <div className="bg-white border border-brand-chocolate/20 rounded-3xl p-3.5 xl:p-4 shadow-xl">
                {/* Flavour Heading & Reset Button */}
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <div className="min-w-0">
                    <h3 className="font-heading text-lg xl:text-xl font-black text-[#1a0805] leading-tight truncate">
                      {f.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCut(null)}
                    className="p-1.5 rounded-xl hover:bg-brand-cream text-[#1a0805] border border-brand-chocolate/15 transition-colors shrink-0 cursor-pointer"
                    title="Reset Whole Cake"
                    aria-label="Reset whole cake"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

              {/* Real Inner Slice Photograph (Shown Only When Cake Is Cut) */}
              {cut !== null && (
                <div className="mb-2.5">
                  <div className="relative w-full h-28 xl:h-32 rounded-xl overflow-hidden border border-brand-chocolate/20 shadow-xs bg-brand-cream/30 animate-in fade-in zoom-in-95 duration-300">
                    <img
                      src={f.innerImage}
                      alt={`${f.name} inner slice layers`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-white/95 backdrop-blur-xs border border-brand-chocolate/20 text-[10px] font-black text-[#1a0805] shadow-xs">
                      Freshly Sliced &bull; Inside View
                    </div>
                  </div>
                </div>
              )}

              {/* Layer Ingredients Legend - Stacked Vertically ("down by down") */}
              <div className="mb-2.5 bg-brand-cream/60 rounded-xl p-2.5 border border-brand-chocolate/15">
                <span className="text-[10px] uppercase font-black text-[#1a0805] tracking-wider block mb-1.5">
                  Artisan Layer Architecture
                </span>
                <ul className="flex flex-col gap-1.5 text-[11px] xl:text-[12px] text-[#1a0805] font-bold">
                  {f.layers.map((layer, n) => (
                    <li key={n} className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-[#1a0805]/40 shrink-0 shadow-2xs"
                        style={{ backgroundColor: toColour(layer.fill) }}
                      />
                      <span className="font-bold text-[#1a0805]">{layer.name}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weight & Live Pricing Selector */}
              <div className="mb-2.5 pt-2 border-t border-brand-chocolate/15 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#1a0805]">Portion Size</span>
                  <span className="font-black text-lg xl:text-xl text-[#1a0805]">
                    ₹{getPriceForWeight(f.priceNum, selectedWeight).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(['0.5kg', '1kg', '2kg'] as const).map((w) => {
                    const active = selectedWeight === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setSelectedWeight(w)}
                        className={`py-1.5 rounded-lg text-xs font-black border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1a0805] text-white border-[#1a0805] shadow-xs'
                            : 'bg-white text-[#1a0805] border-brand-chocolate/20 hover:border-brand-chocolate/50'
                        }`}
                      >
                        {w.replace('kg', ' kg')}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA Button */}
              <Link
                href={`/cakes/${f.slug}`}
                className="w-full py-2.5 px-4 rounded-full bg-[#1a0805] hover:bg-brand-caramel text-white font-bold text-xs xl:text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-95 group"
              >
                <span>Order This Cake</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <p className="text-[10px] xl:text-[10.5px] text-[#1a0805] text-center mt-2 font-bold">
                Baked Fresh Daily &bull; 2-Hr Kerala Delivery
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  </section>
);
}
