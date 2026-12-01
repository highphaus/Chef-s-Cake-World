'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MASTER_CATEGORIES } from '@/lib/productsData';
import FourPillars from '@/components/common/FourPillars';

export default function CategoriesPage() {
  const catList = MASTER_CATEGORIES.slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs uppercase font-extrabold text-[#853205] tracking-widest block">
          Our Cake Menu
        </span>
        <h1 className="hero-title font-heading text-brand-chocolate">
          Cake Categories
        </h1>
        <p className="text-sm sm:text-base text-brand-chocolate/80 leading-relaxed font-body">
          Browse our freshly baked cake categories, made daily with real dairy cream, fresh fruits, and fine chocolate.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
        {catList.map((cat) => (
          <Link
            key={cat.slug}
            href={`/cakes?category=${cat.slug}`}
            className="group flex flex-col items-center bg-white rounded-2xl p-3 xs:p-4 sm:p-5 border border-brand-chocolate/8 hover:border-brand-caramel/40 shadow-2xs hover:shadow-md transition-all text-center"
          >
            <div className="relative w-20 h-20 xs:w-24 xs:h-24 sm:w-32 sm:h-32 rounded-full p-1 border-2 border-brand-chocolate/10 group-hover:border-brand-caramel transition-all duration-300 shadow-2xs bg-white">
              <div className="w-full h-full rounded-full overflow-hidden bg-brand-cream/30">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                />
              </div>
            </div>
            <h3 className="font-heading font-bold text-sm sm:text-base text-brand-chocolate group-hover:text-brand-caramel transition-colors mt-3.5 leading-tight truncate w-full px-1">
              {cat.name}
            </h3>
            <span className="text-[11px] sm:text-xs text-brand-caramel font-semibold mt-1 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              <span>View Cakes</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        ))}
      </div>

      {/* The Four Pillars of Distinction */}
      <div className="pt-8 border-t border-brand-chocolate/10">
        <FourPillars />
      </div>
    </div>
  );
}

