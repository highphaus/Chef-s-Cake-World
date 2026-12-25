import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Cake, Award, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    "Discover the Chef's Cake World story — freshly baked Belgian chocolate cakes, festive plum cakes, and 100% pure eggless celebration cakes across Kerala.",
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: "About Chef's Cake World | Freshly Baked Celebration Cakes",
    description:
      "Freshly baked celebration cakes made daily with pure cocoa butter, Belgian chocolate, and dedicated 100% eggless kitchens across Kerala.",
    url: '/about',
  },
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-10 sm:space-y-14">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-peach text-brand-chocolate text-xs font-bold uppercase tracking-wider border border-brand-chocolate/10">
          <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
          <span>Our Story</span>
        </div>
        <h1 className="font-heading text-[clamp(1.625rem,4vw,2.75rem)] leading-tight text-brand-chocolate">
          The Chef&apos;s Cake World Story
        </h1>
        <p className="text-sm sm:text-base text-brand-chocolate/80 leading-relaxed font-body">
          Freshly baked celebration cakes made with real ingredients and care across Kerala.
        </p>
      </div>

      {/* Narrative Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 items-center">
        <div className="aspect-[4/3] rounded-2xl sm:rounded-3xl overflow-hidden bg-brand-chocolate/10 shadow-xl border-4 border-white relative">
          <Image
            src="/Cakes/black forest.webp"
            alt="Chef baking fresh cakes in kitchen"
            fill
            sizes="(max-width: 768px) 100vw, 500px"
            priority
            className="object-cover"
          />
        </div>

        <div className="space-y-3 sm:space-y-4 text-xs sm:text-sm text-brand-chocolate/80 leading-relaxed">
          <h2 className="font-heading text-[clamp(1.25rem,3vw,1.625rem)] leading-tight text-brand-chocolate">
            Baked With Passion &amp; Real Ingredients
          </h2>
          <p>
            Started by passionate bakers, <strong>Chef&apos;s Cake World</strong> follows one simple rule:
            your special occasions deserve real food. We never use cheap artificial flavors or pre-frozen sponges.
          </p>
          <p>
            Instead, we use pure cocoa butter and rich 70% dark Belgian chocolate.
            Every morning at 6:00 AM, our ovens bake fresh cake batches across our Kerala kitchens.
          </p>
          <p>
            Whether it is a small family birthday or a big 500-guest wedding, our bakers make every cake with the same
            care for great taste and clean design.
          </p>
        </div>
      </div>

      {/* Core Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-2 sm:pt-6">
        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-2.5 sm:space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-peach flex items-center justify-center text-brand-caramel font-bold">
            <Cake className="w-5 h-5" />
          </div>
          <h3 className="font-heading text-lg text-brand-chocolate">Fresh Daily Baking</h3>
          <p className="text-xs text-brand-chocolate/70 leading-relaxed">
            No freezer storage. Every cake order is baked fresh on the day of delivery from your nearest shop.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-peach flex items-center justify-center text-brand-caramel font-bold">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="font-heading text-lg text-brand-chocolate">Real Chocolate</h3>
          <p className="text-xs text-brand-chocolate/70 leading-relaxed">
            Made with rich Belgian chocolate ganache, real vanilla beans, and fresh cream cheese.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-peach flex items-center justify-center text-brand-caramel font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-heading text-lg text-brand-chocolate">100% Pure Eggless</h3>
          <p className="text-xs text-brand-chocolate/70 leading-relaxed">
            Dedicated eggless baking that stays super soft, moist, and delicious without using eggs.
          </p>
        </div>
      </div>
    </div>
  );
}

