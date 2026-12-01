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
      title: 'Real Belgian Chocolate',
      desc: 'Made with pure 70% dark Belgian chocolate instead of cheap vegetable oil substitutes used in regular cakes.',
      highlight: 'Pure Ingredients',
    },
    {
      num: '02',
      title: '100% Eggless Kitchen',
      desc: 'Our eggless cakes are baked in a separate vegetarian area with clean tools and pure vanilla.',
      highlight: '100% Pure Veg',
    },
    {
      num: '03',
      title: 'On-Time Cold Delivery',
      desc: 'Delivered in cooled vehicles — including midnight delivery — so your cake arrives fresh and neat.',
      highlight: 'Safe Cold Delivery',
    },
    {
      num: '04',
      title: 'Custom Cake Designs',
      desc: 'Hand-decorated wedding and birthday cakes made to match your exact photo or party theme.',
      highlight: 'Made to Order',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-5 sm:mb-8 pb-3 border-b border-brand-chocolate/10 flex items-end justify-between gap-3">
        <div>
          <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
            Why Choose Us
          </span>
          <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
            What Makes Our Cakes Special
          </h2>
        </div>

        <span className="hidden lg:inline text-xs text-brand-chocolate/75 font-semibold font-body shrink-0">
          Baked Fresh Daily &bull; Since 2012
        </span>
      </div>

      {/* Four Pillars Carousel on Mobile & Tablet / 4-Col Grid on Desktop */}
      <div className="relative">
        {/* Left Arrow Button on Tablet+ (Hidden below sm so native swipe has zero overlay on 320px cards) */}
        <button
          type="button"
          onClick={() => scrollPillars('left')}
          aria-label="Previous Pillar"
          className="hidden sm:flex lg:hidden absolute -left-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-amber-300 shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Right Arrow Button on Tablet+ */}
        <button
          type="button"
          onClick={() => scrollPillars('right')}
          aria-label="Next Pillar"
          className="hidden sm:flex lg:hidden absolute -right-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-amber-300 shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div
          ref={pillarsScrollRef}
          className="flex lg:grid lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6 overflow-x-auto lg:overflow-visible scroll-smooth pb-3 -mx-4 px-4 lg:mx-0 lg:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {pillars.map((pillar) => (
            <div
              key={pillar.num}
              className="w-[265px] xs:w-[285px] sm:w-[305px] lg:w-auto shrink-0 lg:shrink snap-start p-4 xs:p-5 sm:p-6 rounded-2xl bg-white border border-brand-chocolate/12 shadow-[0_2px_12px_rgba(42,6,0,0.04)] hover:shadow-md transition-all flex flex-col justify-between"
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
