'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Sparkles } from 'lucide-react';

interface ShowcaseSet {
  theme: string;
  subtitle: string;
  centerCake: {
    title: string;
    tag: string;
    price: string;
    image: string;
    link: string;
  };
  leftCake: {
    title: string;
    tag: string;
    price: string;
    image: string;
    link: string;
  };
  rightCake: {
    title: string;
    tag: string;
    price: string;
    image: string;
    link: string;
  };
}

const showcaseSets: ShowcaseSet[] = [
  {
    theme: 'Pure Couverture Indulgence',
    subtitle: '70% Belgian dark chocolate, silky ganache, and hand-rolled truffles',
    centerCake: {
      title: 'Royal Belgian Truffle',
      tag: 'Chef’s Signature',
      price: '₹750',
      image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
      link: '/cakes?search=Belgian',
    },
    leftCake: {
      title: 'Salted Caramel Praline',
      tag: 'Gourmet Crunch',
      price: '₹750',
      image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
      link: '/cakes?search=Caramel',
    },
    rightCake: {
      title: 'Dark Forest Ganache',
      tag: 'Classic Reserve',
      price: '₹680',
      image: '/hero-cakes/black-forest.jpg',
      link: '/cakes?search=Forest',
    },
  },
  {
    theme: 'Fresh Harvest Patisserie',
    subtitle: 'Slow-simmered berry coulis, mascarpone velvet, and edible florals',
    centerCake: {
      title: 'Wild Berry Mascarpone',
      tag: 'Artisan Favorite',
      price: '₹800',
      image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
      link: '/cakes?search=Berry',
    },
    leftCake: {
      title: 'Floral Velvet Blossom',
      tag: 'Botanical Craft',
      price: '₹750',
      image: '/story/ccstory23.jpg',
      link: '/cakes?search=Floral',
    },
    rightCake: {
      title: 'Golden Citrus Bliss',
      tag: 'Citrus Zest',
      price: '₹650',
      image: '/hero-cakes/golden-lemon.jpg',
      link: '/cakes?search=Lemon',
    },
  },
  {
    theme: 'Haute Celebration Atelier',
    subtitle: 'Architectural sugar sculpting, tiered wedding centerpieces, and custom luxury',
    centerCake: {
      title: 'Grand Tiered Wedding Pavilion',
      tag: 'Bespoke Centerpiece',
      price: 'Custom Order',
      image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
      link: '/custom-cakes',
    },
    leftCake: {
      title: 'Pastel Cherry Blossom',
      tag: 'Delicate Petals',
      price: '₹720',
      image: '/hero-cakes/cherry-blush.jpg',
      link: '/cakes?search=Blush',
    },
    rightCake: {
      title: 'Silk Vanilla Buttercream',
      tag: 'Madagascar Bean',
      price: '₹600',
      image: '/hero-cakes/vanilla-buttercream.jpg',
      link: '/cakes?search=Vanilla',
    },
  },
];

export default function CoutureHeroSection() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [fading, setFading] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCurrentIdx((prev) => (prev + 1) % showcaseSets.length);
        setFading(false);
      }, 400);
    }, 4800);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const current = showcaseSets[currentIdx];

  const whatsappUrl = `https://wa.me/919847960677?text=${encodeURIComponent(
    `Hello Chef's Cake World, I would like to inquire about the ${current.centerCake.title}!`
  )}`;

  return (
    <section
      id="couture-showcase"
      className="relative w-full bg-[#FAF6F0] py-12 sm:py-16 lg:py-20 overflow-hidden border-b border-amber-900/10"
      aria-label="Chef's Cake World Signature Cake Showcase"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Minimal Header (Limited Writings, High Elegance) */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100/80 border border-amber-300/60 text-amber-900 text-xs font-black tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Chef&apos;s Signature Showcase</span>
          </div>

          <h2
            className={`font-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-[#260A05] tracking-tight leading-tight transition-opacity duration-400 ${
              fading ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {current.theme}
          </h2>

          <p
            className={`text-xs sm:text-sm md:text-base text-[#61453D] font-medium transition-opacity duration-400 ${
              fading ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {current.subtitle}
          </p>

          {/* Minimal Clean Action Buttons */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/cakes"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#320500] hover:bg-black text-amber-300 hover:text-white text-xs sm:text-sm font-black transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>Explore All Cakes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-black transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
              <span>WhatsApp Order</span>
            </a>
          </div>
        </div>

        {/* Visual-First Triple Cake Gallery (Creative, Image-Rich, Non-Interactive) */}
        <div
          className={`grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-center transition-all duration-500 ${
            fading ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100'
          }`}
        >
          {/* 1. Left Companion Cake */}
          <Link
            href={current.leftCake.link}
            className="hidden md:block md:col-span-3 group relative rounded-3xl overflow-hidden aspect-[3/4] bg-white shadow-lg border border-amber-900/10 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
          >
            <img
              src={current.leftCake.image}
              alt={current.leftCake.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white space-y-0.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                {current.leftCake.tag}
              </span>
              <h3 className="font-heading text-sm font-extrabold line-clamp-1 leading-snug">
                {current.leftCake.title}
              </h3>
              <p className="text-xs text-amber-200 font-black">
                {current.leftCake.price}
              </p>
            </div>
          </Link>

          {/* 2. Main Centerpiece Cake (Taller, Majestic Showcase) */}
          <Link
            href={current.centerCake.link}
            className="col-span-1 md:col-span-6 group relative rounded-[32px] sm:rounded-[40px] overflow-hidden aspect-[4/5] bg-white shadow-2xl border-2 border-amber-400/50 hover:shadow-amber-500/10 transition-all duration-300 hover:-translate-y-1"
          >
            <img
              src={current.centerCake.image}
              alt={current.centerCake.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            
            {/* Top Badge */}
            <div className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 text-[#260A05] text-[11px] font-black shadow-md">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>100% Eggless Option</span>
            </div>

            {/* Bottom Floating Card */}
            <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-md border border-amber-900/10 shadow-xl flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 block">
                  {current.centerCake.tag}
                </span>
                <h3 className="font-heading text-base sm:text-lg font-black text-[#260A05] truncate">
                  {current.centerCake.title}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs sm:text-sm font-black text-amber-700 block">
                  {current.centerCake.price}
                </span>
                <span className="text-[10px] font-bold text-emerald-700">
                  Ready to Order
                </span>
              </div>
            </div>
          </Link>

          {/* 3. Right Companion Cake */}
          <Link
            href={current.rightCake.link}
            className="hidden md:block md:col-span-3 group relative rounded-3xl overflow-hidden aspect-[3/4] bg-white shadow-lg border border-amber-900/10 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
          >
            <img
              src={current.rightCake.image}
              alt={current.rightCake.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white space-y-0.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                {current.rightCake.tag}
              </span>
              <h3 className="font-heading text-sm font-extrabold line-clamp-1 leading-snug">
                {current.rightCake.title}
              </h3>
              <p className="text-xs text-amber-200 font-black">
                {current.rightCake.price}
              </p>
            </div>
          </Link>

          {/* Mobile Companion Peek (Shown only on small screens) */}
          <div className="grid grid-cols-2 gap-3 md:hidden">
            <Link
              href={current.leftCake.link}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-white shadow-md border border-amber-900/10"
            >
              <img
                src={current.leftCake.image}
                alt={current.leftCake.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-2 left-2 right-2 text-white">
                <p className="text-[11px] font-extrabold truncate">{current.leftCake.title}</p>
                <p className="text-[10px] text-amber-300 font-black">{current.leftCake.price}</p>
              </div>
            </Link>

            <Link
              href={current.rightCake.link}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-white shadow-md border border-amber-900/10"
            >
              <img
                src={current.rightCake.image}
                alt={current.rightCake.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-2 left-2 right-2 text-white">
                <p className="text-[11px] font-extrabold truncate">{current.rightCake.title}</p>
                <p className="text-[10px] text-amber-300 font-black">{current.rightCake.price}</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Minimal Progress Indicator Dots */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {showcaseSets.map((s, idx) => (
            <div
              key={s.theme}
              className={`h-1.5 rounded-full transition-all duration-400 ${
                idx === currentIdx
                  ? 'w-8 bg-amber-600'
                  : 'w-2 bg-amber-300/60'
              }`}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
