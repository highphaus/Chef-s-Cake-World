'use client';

import React, { useState, useRef, useCallback, useEffect, type CSSProperties, type MouseEvent, type TouchEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw, Scissors, ChevronLeft, ChevronRight } from 'lucide-react';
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

export default function InteractiveCakeHero() {
  const [idx, setIdx] = useState(0);
  const [cut, setCut] = useState<number | null>(null);
  const [cutCount, setCutCount] = useState(0);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [selectedWeight, setSelectedWeight] = useState<'0.5kg' | '1kg' | '2kg'>('0.5kg');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const isAnimatingRef = useRef(false);

  // Switch flavor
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
    }, 280);
  }, []);

  // Auto-switch only when cake is whole (uncut) and user is not interacting
  useEffect(() => {
    if (isHovered || cut !== null) return;

    const timer = setInterval(() => {
      changeCake((prev) => (prev + 1) % HERO_FLAVOURS.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [isHovered, cut, changeCake]);

  const f = HERO_FLAVOURS[idx];

  const getPriceForWeight = (basePrice: number, weight: '0.5kg' | '1kg' | '2kg') => {
    if (weight === '1kg') return Math.round(basePrice * 1.85);
    if (weight === '2kg') return Math.round(basePrice * 3.5);
    return basePrice;
  };

  // Perform the slice
  const doCut = useCallback((angle: number = 35) => {
    const safeAngle = Number.isFinite(angle) ? angle : 35;
    setCut(safeAngle);
    setCutCount((n) => n + 1);

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const batch: Spark[] = Array.from({ length: 20 }, (_, i) => {
      const [x, y] = pt(R * 0.72, safeAngle + (Math.random() - 0.5) * 28);
      const [dx, dy] = pt(100 + Math.random() * 150, safeAngle + (Math.random() - 0.5) * 130);
      return {
        id: ++sparkId,
        x,
        y,
        dx,
        dy,
        spin: Number(((Math.random() - 0.5) * 540).toFixed(1)),
        dur: Math.round(750 + Math.random() * 400),
        fill: SPRINKLES[i % SPRINKLES.length],
      };
    });

    setSparks((prev) => [...prev, ...batch]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((p) => !batch.includes(p)));
    }, 1200);
  }, []);

  // Handle direct click on the cake SVG
  const handleCakeClick = (e: MouseEvent<SVGSVGElement>) => {
    e.stopPropagation();
    if (!svgRef.current) {
      doCut(35);
      return;
    }
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const angle = Number(((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1));
    doCut(angle);
  };

  // Handle touch end on mobile
  const handleCakeTouchEnd = (e: TouchEvent<SVGSVGElement>) => {
    e.stopPropagation();
    if (!svgRef.current || !e.changedTouches || e.changedTouches.length === 0) {
      doCut(35);
      return;
    }
    const touch = e.changedTouches[0];
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = touch.clientX - cx;
    const dy = touch.clientY - cy;
    const angle = Number(((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1));
    doCut(angle);
  };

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
      className="relative w-full flex flex-col justify-start overflow-x-hidden bg-white/70 py-8 sm:py-12 lg:py-14 border-y border-brand-chocolate/10"
    >
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Section Header */}
        <div className="w-full max-w-7xl mx-auto mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl lg:text-3xl text-brand-chocolate font-bold tracking-tight">
              Slice &amp; Explore
            </h2>
            <p className="text-xs text-[#573E36] mt-0.5 font-normal">
              Click or tap any cake to cut a slice and inspect its fresh layers.
            </p>
          </div>
        </div>

        {/* Unified Interactive Stage */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 xl:gap-12 w-full max-w-6xl mx-auto">
          {/* Cake Stage (Single Responsive SVG for All Viewports) */}
          <div
            className="relative flex flex-col items-center justify-center w-full max-w-[360px] xs:max-w-[400px] sm:max-w-[460px] md:max-w-[500px] shrink-0"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Aspect Square Frame */}
            <div className="relative w-full aspect-square mx-auto flex items-center justify-center select-none">
              {/* Previous Cake Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  changeCake((prev) => (prev - 1 + HERO_FLAVOURS.length) % HERO_FLAVOURS.length);
                }}
                aria-label="Previous cake flavour"
                className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-white shadow-lg border border-brand-chocolate/15 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs select-none pointer-events-auto"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Next Cake Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  changeCake((prev) => (prev + 1) % HERO_FLAVOURS.length);
                }}
                aria-label="Next cake flavour"
                className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-white shadow-lg border border-brand-chocolate/15 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs select-none pointer-events-auto"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Responsive SVG Stage */}
              <div
                className={`w-full h-full transition-all duration-300 ease-in-out ${
                  isTransitioning ? 'opacity-0 scale-95 blur-xs' : 'opacity-100 scale-100 blur-none'
                }`}
              >
                <svg
                  ref={svgRef}
                  className="w-full h-full block touch-manipulation overflow-visible select-none cursor-pointer focus:outline-none"
                  viewBox="-310 -310 620 620"
                  role="button"
                  tabIndex={0}
                  aria-label="Interactive Cake. Click or tap to cut a slice."
                  onClick={handleCakeClick}
                  onTouchEnd={handleCakeTouchEnd}
                >
                  <defs>
                    {/* Dynamic Clip Path for Main Cake Body */}
                    <clipPath id={bodyClipId}>
                      <path d={bodyPath(cut)} />
                    </clipPath>

                    {/* Fixed Clip Path for Wedge Slice */}
                    <clipPath id="cakeWedgeClipUnified">
                      <path d={sector(R, HALF)} />
                    </clipPath>

                    {/* Elevation Shadow */}
                    <filter id="cakeBodyShadowUnified" x="-15%" y="-15%" width="130%" height="135%">
                      <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#301612" floodOpacity="0.22" />
                    </filter>

                    {/* Slice Shadow */}
                    <filter id="sliceWedgeShadowUnified" x="-25%" y="-25%" width="150%" height="150%">
                      <feDropShadow dx="5" dy="12" stdDeviation="10" floodColor="#301612" floodOpacity="0.3" />
                    </filter>
                  </defs>

                  {/* Main Cake Body */}
                  <g filter="url(#cakeBodyShadowUnified)">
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

                  {/* Separated Slice Wedge */}
                  {cut !== null && (
                    <g
                      key={cutCount}
                      filter="url(#sliceWedgeShadowUnified)"
                      transform={`rotate(${cut}) translate(70, 0)`}
                      style={{
                        transition: 'transform 0.5s cubic-bezier(0.2, 1.1, 0.3, 1)',
                      }}
                    >
                      <g clipPath="url(#cakeWedgeClipUnified)">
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

                  {/* Flying Sparks on Slicing */}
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

            {/* Interactive Action Controls Below Cake */}
            <div className="mt-3 flex flex-col items-center gap-2">
              {cut !== null ? (
                <button
                  type="button"
                  onClick={() => setCut(null)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-brand-peach border border-brand-chocolate/20 text-xs font-black text-[#1a0805] transition-all shadow-sm cursor-pointer active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Whole Cake</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => doCut(35)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1a0805] hover:bg-black text-amber-300 hover:text-white text-xs font-black transition-all shadow-md cursor-pointer active:scale-95"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>Tap Cake or Click to Cut Slice</span>
                </button>
              )}

              {/* Flavor Switcher Dots */}
              <div className="flex items-center justify-center gap-1.5 mt-1">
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
                          : 'w-1.5 bg-brand-chocolate/25 hover:bg-brand-chocolate/60'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sliced Cake Details Card (Displayed when cake is sliced) */}
          {cut !== null && (
            <aside
              aria-live="polite"
              className="w-full max-w-sm lg:max-w-[340px] xl:max-w-[360px] shrink-0 animate-in fade-in slide-in-from-right-4 duration-300"
            >
              <div className="bg-white border border-brand-chocolate/15 rounded-3xl p-4 shadow-xl">
                {/* Flavour Heading & Reset Button */}
                <div className="flex items-center justify-between gap-1.5 mb-2.5">
                  <div className="min-w-0">
                    <h3 className="font-heading text-lg font-black text-[#1a0805] leading-tight truncate">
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

                {/* Real Inner Slice Photograph */}
                <div className="mb-3">
                  <div className="relative w-full h-28 xl:h-32 rounded-xl overflow-hidden border border-brand-chocolate/15 shadow-xs bg-brand-cream/30">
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

                {/* Layer Ingredients Legend */}
                <div className="mb-3 bg-brand-cream/60 rounded-xl p-2.5 border border-brand-chocolate/10">
                  <span className="text-[10px] uppercase font-black text-[#1a0805] tracking-wider block mb-1.5">
                    Fresh Layer Architecture
                  </span>
                  <ul className="flex flex-col gap-1.5 text-[11px] text-[#1a0805] font-bold">
                    {f.layers.map((layer, n) => (
                      <li key={n} className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs border border-[#1a0805]/40 shrink-0 shadow-2xs"
                          style={{ backgroundColor: toColour(layer.fill) }}
                        />
                        <span className="font-bold text-[#1a0805] truncate">{layer.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weight & Live Pricing Selector */}
                <div className="mb-3 pt-2 border-t border-brand-chocolate/10 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#1a0805]">Portion Size</span>
                    <span className="font-black text-lg text-[#1a0805]">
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
                  className="w-full py-2.5 px-4 rounded-full bg-[#1a0805] hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 group"
                >
                  <span>Order This Cake</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <p className="text-[10px] text-[#1a0805]/70 text-center mt-2 font-medium">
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
