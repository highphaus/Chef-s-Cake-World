'use client';

import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function FourPillars() {
  const pillarsScrollRef = useRef<HTMLDivElement>(null);

  const scrollPillars = (direction: 'left' | 'right') => {
    if (!pillarsScrollRef.current) return;
    const clientWidth = pillarsScrollRef.current.clientWidth;
    const scrollAmount = clientWidth < 640 ? clientWidth * 0.8 : 320;
    pillarsScrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const pillars = [
    {
      num: '01',
      title: 'Pure Callebaut Couverture',
      desc: 'Imported 70% dark Belgian cocoa butter. We strictly reject hydrogenated vegetable fat substitutes used in ordinary cakes.',
      highlight: 'Wieze, Belgium Sourcing',
    },
    {
      num: '02',
      title: 'Segregated Vegetarian Line',
      desc: 'Our dedicated eggless atelier operates with segregated utensils, European yogurt culture, and pure organic vanilla.',
      highlight: '100% Certified Purity',
    },
    {
      num: '03',
      title: 'Chime-of-Midnight Dispatch',
      desc: 'Custom chilled delivery vehicles ensure your cake arrives between 11:30 PM & 12:00 AM with immaculate glaze and zero tilt.',
      highlight: 'Temperature-Controlled Transit',
    },
    {
      num: '04',
      title: 'Architectural Sugar Artistry',
      desc: 'Every wedding and custom tier is handcrafted with food-grade edible 24K gold foil and botanically accurate sugar peonies.',
      highlight: 'Bespoke Couture Craft',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10 flex items-end justify-between gap-3">
        <div>
          <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
            Uncompromised Standards
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate font-extrabold">
            The Four Pillars of Distinction
          </h2>
        </div>

        <span className="hidden lg:inline text-xs text-brand-chocolate/75 font-semibold font-body">
          Audited Culinary Integrity &bull; Since 2012
        </span>
      </div>

      {/* Four Pillars Carousel on Mobile / 4-Col Grid on Desktop with Left & Right Centered Buttons */}
      <div className="relative">
        {/* Left Arrow Button on Mobile */}
        <button
          type="button"
          onClick={() => scrollPillars('left')}
          aria-label="Previous Pillar"
          className="flex lg:hidden absolute left-0 xs:left-1 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-amber-300 shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Right Arrow Button on Mobile */}
        <button
          type="button"
          onClick={() => scrollPillars('right')}
          aria-label="Next Pillar"
          className="flex lg:hidden absolute right-0 xs:right-1 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-amber-300 shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div
          ref={pillarsScrollRef}
          className="flex lg:grid lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto lg:overflow-visible scroll-smooth pb-3 -mx-4 px-4 lg:mx-0 lg:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {pillars.map((pillar) => (
            <div
              key={pillar.num}
              className="w-[260px] xs:w-[280px] sm:w-[320px] lg:w-auto shrink-0 lg:shrink snap-start p-6 rounded-2xl bg-white border border-brand-chocolate/12 shadow-[0_2px_12px_rgba(42,6,0,0.04)] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-brand-chocolate text-amber-300 font-heading font-black text-xs tracking-widest shadow-xs">
                  PILLAR {pillar.num}
                </span>
                <h3 className="font-heading text-lg sm:text-xl font-bold text-brand-chocolate leading-snug">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-brand-chocolate/85 font-medium font-body leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-brand-chocolate/10 text-xs font-bold text-[#853205] font-body flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#853205] inline-block shrink-0" />
                <span>{pillar.highlight}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
