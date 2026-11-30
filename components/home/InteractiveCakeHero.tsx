'use client';

import React, { useState, useRef, useCallback, useEffect, type CSSProperties, type MouseEvent, type TouchEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw, Scissors, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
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
  const [hoverAngle, setHoverAngle] = useState<number | null>(null);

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

  // Auto-switch only when whole and not hovered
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
    const safeAngle = Number.isFinite(angle) ? Math.round(angle) : 35;
    setCut(safeAngle);
    setCutCount((n) => n + 1);

    const batch: Spark[] = Array.from({ length: 22 }, (_, i) => {
      const [x, y] = pt(R * 0.72, safeAngle + (Math.random() - 0.5) * 28);
      const [dx, dy] = pt(100 + Math.random() * 140, safeAngle + (Math.random() - 0.5) * 120);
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

  // Calculate pointer angle relative to cake center
  const getAngleFromEvent = (clientX: number, clientY: number): number => {
    if (!svgRef.current) return 35;
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    return Number(((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1));
  };

  const handleMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    const angle = getAngleFromEvent(e.clientX, e.clientY);
    setHoverAngle(angle);
  };

  const handleMouseLeave = () => {
    setHoverAngle(null);
  };

  // Direct click on the cake SVG: if whole -> cuts slice; if cut -> resets to whole
  const handleCakeClick = (e: MouseEvent<SVGSVGElement>) => {
    e.stopPropagation();
    if (cut !== null) {
      setCut(null);
      return;
    }
    const angle = getAngleFromEvent(e.clientX, e.clientY);
    doCut(angle);
  };

  // Direct touch on mobile
  const handleCakeTouchEnd = (e: TouchEvent<SVGSVGElement>) => {
    e.stopPropagation();
    if (cut !== null) {
      setCut(null);
      return;
    }
    if (!e.changedTouches || e.changedTouches.length === 0) {
      doCut(35);
      return;
    }
    const touch = e.changedTouches[0];
    const angle = getAngleFromEvent(touch.clientX, touch.clientY);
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

  // Unique clipPath ID per cut action forces Chrome/Safari/Edge to invalidate SVG mask cache immediately
  const bodyClipId = `cakeBodyClip-${cutCount}`;

  return (
    <section
      style={themeVars}
      className="relative w-full flex flex-col justify-start overflow-x-hidden bg-[#FAF6F0] py-8 sm:py-12 lg:py-14 border-y border-brand-chocolate/10"
    >
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-black text-[#853205] tracking-[0.2em] block mb-1">
              Interactive Cake Studio
            </span>
            <h2 className="font-heading text-xl sm:text-2xl lg:text-3xl text-brand-chocolate font-black tracking-tight">
              Slice, Taste &amp; Explore
            </h2>
            <p className="text-xs text-[#573E36] mt-0.5 font-medium">
              Click or tap any cake to cut a slice and inspect its fresh layers, fillings, and real-time pricing.
            </p>
          </div>
        </div>

        {/* Unified Interactive Stage (Cake Platter on Left/Center, Atelier Info on Right) */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 xl:gap-16 w-full max-w-5xl mx-auto">
          {/* 1. Cake Platter Stage */}
          <div
            className="relative flex flex-col items-center justify-center w-full max-w-[340px] xs:max-w-[380px] sm:max-w-[420px] md:max-w-[460px] shrink-0"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Square Frame with Symmetrical Navigation Arrows */}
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
                className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-white shadow-lg border border-brand-chocolate/15 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs select-none pointer-events-auto"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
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
                className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-white shadow-lg border border-brand-chocolate/15 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs select-none pointer-events-auto"
              >
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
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
                  viewBox="-300 -300 600 600"
                  role="button"
                  tabIndex={0}
                  aria-label="Interactive Cake. Click or tap to cut a slice."
                  onClick={handleCakeClick}
                  onTouchEnd={handleCakeTouchEnd}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                >
                  <defs>
                    {/* Unique Clip Path per cut state so Chromium never reuses cached mask */}
                    <clipPath id={bodyClipId}>
                      <path d={bodyPath(cut)} />
                    </clipPath>

                    {/* Fixed Clip Path for 34-degree Wedge Slice */}
                    <clipPath id="wedgeSliceClip">
                      <path d={sector(R, HALF)} />
                    </clipPath>

                    {/* Elevation Shadow */}
                    <filter id="cakeDropShadow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="#301612" floodOpacity="0.25" />
                    </filter>
                  </defs>

                  {/* Outer Luxury Cake Platter Ring */}
                  <circle cx="0" cy="0" r={R + 14} fill="#FFFFFF" stroke="#E8B984" strokeWidth="2.5" opacity="0.9" filter="url(#cakeDropShadow)" />
                  <circle cx="0" cy="0" r={R + 7} fill="none" stroke="#E8B984" strokeWidth="1" strokeDasharray="3 4" opacity="0.6" />

                  {/* Main Cake Body */}
                  <g clipPath={`url(#${bodyClipId})`}>
                    <image
                      href={f.image}
                      x={-R}
                      y={-R}
                      width={2 * R}
                      height={2 * R}
                      preserveAspectRatio="xMidYMid slice"
                    />
                  </g>

                  {/* Exposed Bevel Highlight along Cut Edges */}
                  {cut !== null && (
                    <path
                      d={bodyPath(cut)}
                      fill="none"
                      stroke="rgba(48, 22, 18, 0.35)"
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Separated Animated Slice Wedge (Uses CSS Keyframes from globals.css) */}
                  {cut !== null && (
                    <g
                      key={cutCount}
                      className="cake-wedge"
                      style={{ '--a': `${cut}deg` } as CSSProperties}
                      filter="url(#cakeDropShadow)"
                    >
                      <g clipPath="url(#wedgeSliceClip)">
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
                      <path
                        d={sector(R, HALF)}
                        fill="none"
                        stroke="rgba(255, 248, 236, 0.85)"
                        strokeWidth={2}
                        strokeLinejoin="round"
                      />
                    </g>
                  )}

                  {/* Live Aiming Knife Blade Guide (Shown on hover when whole) */}
                  {cut === null && hoverAngle !== null && (
                    <g transform={`rotate(${hoverAngle})`} pointerEvents="none">
                      <path
                        d={sector(R + 6, HALF)}
                        fill="rgba(255, 255, 255, 0.18)"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        strokeDasharray="6 4"
                      />
                      <line
                        x1="0"
                        y1="0"
                        x2={R + 15}
                        y2="0"
                        stroke="#F59E0B"
                        strokeWidth={2.5}
                        strokeDasharray="4 3"
                      />
                      <polygon
                        points={`${R + 15},-5 ${R + 26},0 ${R + 15},5`}
                        fill="#F59E0B"
                      />
                    </g>
                  )}

                  {/* Sparks on Slicing */}
                  <g pointerEvents="none">
                    {sparks.map((p) => (
                      <rect
                        key={p.id}
                        className="cake-spark"
                        x={-5}
                        y={-2}
                        width={10}
                        height={4}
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

            {/* Quick Slicing Controls & Flavour Navigation */}
            <div className="mt-4 flex flex-col items-center gap-2.5">
              {cut !== null ? (
                <button
                  type="button"
                  onClick={() => setCut(null)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-amber-50 border border-brand-chocolate/20 text-xs font-black text-[#1a0805] transition-all shadow-sm cursor-pointer active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Whole Cake</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => doCut(35)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1a0805] hover:bg-black text-amber-300 hover:text-white text-xs font-black transition-all shadow-md cursor-pointer active:scale-95"
                >
                  <Scissors className="w-4 h-4" />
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

          {/* 2. Interactive Cake Atelier Details Card (Always Visible, Responsive) */}
          <aside
            aria-live="polite"
            className="w-full max-w-sm lg:max-w-[340px] xl:max-w-[360px] shrink-0"
          >
            <div className="bg-white border border-brand-chocolate/15 rounded-3xl p-5 shadow-xl">
              {/* Header: Flavour Title & Tag */}
              <div className="flex items-start justify-between gap-2 mb-3 pb-2.5 border-b border-brand-chocolate/10">
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 block">
                    {f.shortName}
                  </span>
                  <h3 className="font-heading text-lg font-black text-[#1a0805] leading-tight truncate">
                    {f.name}
                  </h3>
                  <p className="text-[11px] text-[#573E36] line-clamp-1 mt-0.5">
                    {f.tag}
                  </p>
                </div>
                {cut !== null && (
                  <button
                    type="button"
                    onClick={() => setCut(null)}
                    className="p-1.5 rounded-xl hover:bg-brand-cream text-[#1a0805] border border-brand-chocolate/15 transition-colors shrink-0 cursor-pointer"
                    title="Reset Whole Cake"
                    aria-label="Reset whole cake"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Real Photographic Cross-Section View */}
              <div className="mb-3.5">
                <div className="relative w-full h-32 rounded-xl overflow-hidden border border-brand-chocolate/15 shadow-xs bg-[#FAF6F0]">
                  <img
                    src={f.innerImage}
                    alt={`${f.name} inner slice layers`}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-xs border border-brand-chocolate/20 text-[10px] font-black text-[#1a0805] shadow-xs flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    <span>{cut !== null ? 'Freshly Sliced • Inside View' : 'Inside Cross-Section'}</span>
                  </div>
                </div>
              </div>

              {/* Layer Ingredients Architecture */}
              <div className="mb-3.5 bg-[#FAF6F0] rounded-xl p-3 border border-brand-chocolate/10">
                <span className="text-[10px] uppercase font-black text-[#1a0805] tracking-wider block mb-2">
                  Layer Ingredients Architecture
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

              {/* Portion Size & Live Real-Time Pricing */}
              <div className="mb-4 pt-2.5 border-t border-brand-chocolate/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#1a0805]">Portion Size</span>
                  <span className="font-black text-xl text-brand-chocolate">
                    ₹{getPriceForWeight(f.priceNum, selectedWeight).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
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

              {/* Call-To-Action Button */}
              {cut !== null ? (
                <Link
                  href={`/cakes/${f.slug}`}
                  className="w-full py-3 px-4 rounded-full bg-[#1a0805] hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 group"
                >
                  <span>Order This Cake</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => doCut(35)}
                  className="w-full py-3 px-4 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-chocolate font-black text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer uppercase tracking-wider"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>Cut A Slice Now</span>
                </button>
              )}

              <p className="text-[10px] text-[#1a0805]/70 text-center mt-2.5 font-medium">
                Baked Fresh Daily &bull; 2-Hr Kerala Delivery
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
