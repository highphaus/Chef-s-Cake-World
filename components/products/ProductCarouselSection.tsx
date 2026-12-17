'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';

interface ProductCarouselSectionProps {
  badge?: string;
  title: string;
  categorySlug: string;
  href?: string;
  products: any[];
}

export default function ProductCarouselSection({
  badge,
  title,
  categorySlug,
  href,
  products,
}: ProductCarouselSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!products || products.length === 0) return null;

  const scrollTrack = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const clientWidth = scrollRef.current.clientWidth;
    const scrollAmount = clientWidth < 640 ? clientWidth * 0.85 : 460;
    scrollRef.current.scrollBy({
      left: dir === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 below-fold-section">
      {/* Header */}
      <div className="mb-5 sm:mb-7 pb-3 border-b border-brand-chocolate/10 flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          {badge && (
            <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1 truncate">
              {badge}
            </span>
          )}
          <h2 className="font-heading text-[clamp(1.375rem,3vw,2.15rem)] text-brand-chocolate font-extrabold tracking-tight leading-tight">
            {title}
          </h2>
        </div>
        <Link
          href={href || `/cakes?category=${categorySlug}`}
          className="text-xs sm:text-sm font-bold text-[#853205] hover:text-brand-chocolate inline-flex items-center gap-1 group whitespace-nowrap shrink-0"
        >
          <span>View All ({products.length})</span>
          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Product Track with desktop arrow navigation */}
      <div className="relative group/ctrack">
        <button
          type="button"
          onClick={() => scrollTrack('left')}
          aria-label={`Previous ${title}`}
          className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => scrollTrack('right')}
          aria-label={`Next ${title}`}
          className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-3 sm:gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {products.map((product: any) => (
            <div
              key={product._id}
              className="w-[170px] xs:w-[190px] mob-lg:w-[210px] sm:w-[225px] md:w-[240px] lg:w-[250px] shrink-0 snap-start"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

