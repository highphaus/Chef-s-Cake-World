'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Crown,
  Star
} from 'lucide-react';

const heroSlides = [
  {
    id: 1,
    tag: 'Signature Couverture',
    title: 'Royal Belgian Chocolate Truffle',
    highlight: 'Pure Callebaut 70% Dark Ganache',
    description: 'Double-layered Belgian couverture ganache over moist Dutch cocoa sponge, finished with hand-rolled truffles and 24K edible gold dust.',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    innerImage: '/hero section/Cut inner/4f1706623960289a6c81ea446e9baef1.jpg',
    innerLabel: 'Lush 5-Layer Ganache',
    link: '/cakes?search=Belgian',
    price: '₹750 / kg'
  },
  {
    id: 2,
    tag: 'Fresh Harvest Patisserie',
    title: 'Wild Berry Mascarpone Velvet',
    highlight: 'Madagascar Vanilla & Fresh Berry Coulis',
    description: 'Silken whipped Italian mascarpone mousse layered with slow-simmered strawberry coulis and ultra-tender crimson sponge.',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    innerImage: '/hero section/Cut inner/6d7a427cd0c48be5f486a4220aa6a805.jpg',
    innerLabel: 'Fresh Fruit Coulis Layers',
    link: '/cakes?search=Berry',
    price: '₹800 / kg'
  },
  {
    id: 3,
    tag: 'Artisan Gourmet Drip',
    title: 'Golden Caramel Hazelnut Praline',
    highlight: 'Slow-Cooked Salted Caramel & Roasted Nibs',
    description: 'Rich dark chocolate cake crowned with golden salted caramel drips, roasted hazelnut crunch, and handcrafted chocolate shards.',
    image: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    innerImage: '/hero section/Cut inner/4f1706623960289a6c81ea446e9baef1.jpg',
    innerLabel: 'Caramel Crunch Inside',
    link: '/cakes?search=Caramel',
    price: '₹750 / kg'
  },
  {
    id: 4,
    tag: 'Haute Bridal Couture',
    title: 'Grand Tiered Wedding Pavilion',
    highlight: 'Architectural Sugar Sculpting & Edible Florals',
    description: 'Bespoke multi-tiered celebration centerpieces handcrafted for Kerala’s grandest weddings, engagement ceremonies, and anniversaries.',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    innerImage: '/hero section/Cut inner/6d7a427cd0c48be5f486a4220aa6a805.jpg',
    innerLabel: 'Multi-Tier Custom Crumb',
    link: '/custom-cakes',
    price: 'Bespoke Consultation'
  }
];

export default function CoutureHeroSection() {
  const [active, setActive] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startAutoSlide = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      goToSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
  };

  useEffect(() => {
    startAutoSlide();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const goToSlide = (target: number | ((prev: number) => number)) => {
    setIsFading(true);
    setTimeout(() => {
      setActive(target);
      setIsFading(false);
    }, 300);
  };

  const handlePrev = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    goToSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    startAutoSlide();
  };

  const handleNext = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    goToSlide((prev) => (prev + 1) % heroSlides.length);
    startAutoSlide();
  };

  const slide = heroSlides[active];

  const whatsappUrl = `https://wa.me/919847960677?text=${encodeURIComponent(
    `Hello Chef's Cake World, I would like to order the ${slide.title}!`
  )}`;

  return (
    <section
      id="couture-atelier"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EE] to-[#FFFDF9] text-[#2A0500] py-14 sm:py-18 lg:py-24 border-b border-amber-900/10"
      aria-label="Chef's Cake World Signature Cake Showcase Hero"
    >
      {/* Light Warm Atmospheric Lighting Accents */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-gradient-to-br from-amber-400/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-gradient-to-tl from-amber-300/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* LEFT COLUMN: Minimalist Editorial Title, Details & Actions (7 Columns) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7">
            
            {/* Slide Category Tag & Hallmarks */}
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black uppercase tracking-wider shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{slide.tag}</span>
              </span>
              <span className="text-[11px] font-extrabold text-amber-800/80 uppercase tracking-widest hidden sm:inline-block">
                Atelier Edition No. 0{active + 1}
              </span>
            </div>

            {/* Display Headline with Smooth Fade & Bright Colors */}
            <div
              className={`space-y-3 transition-opacity duration-300 ease-in-out ${
                isFading ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
              }`}
            >
              <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-[#2A0500] tracking-tight leading-[1.08] drop-shadow-sm">
                {slide.title}
              </h2>
              <p className="text-base sm:text-lg text-amber-700 font-extrabold font-body">
                {slide.highlight}
              </p>
              <p className="text-xs sm:text-sm text-[#4A2820] max-w-xl font-medium leading-relaxed">
                {slide.description}
              </p>
            </div>

            {/* Bright Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <Link
                href={slide.link}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-black transition-all shadow-md hover:shadow-xl active:scale-95 group cursor-pointer"
              >
                <span>Order This Cake</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
              </Link>

              <Link
                href="/custom-cakes"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-amber-50 text-[#2A0500] text-xs sm:text-sm font-black border border-amber-900/20 transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <Crown className="w-4 h-4 text-amber-600" />
                <span>Bespoke Atelier</span>
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-black transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            </div>

            {/* Carousel Navigation Bars & Arrows */}
            <div className="flex items-center gap-4 pt-3 border-t border-amber-900/10">
              {/* Prev / Next Arrows */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-9 h-9 rounded-full bg-white hover:bg-amber-100 text-[#2A0500] flex items-center justify-center transition-colors border border-amber-900/15 cursor-pointer shadow-xs"
                  aria-label="Previous featured cake"
                  title="Previous cake"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-9 h-9 rounded-full bg-white hover:bg-amber-100 text-[#2A0500] flex items-center justify-center transition-colors border border-amber-900/15 cursor-pointer shadow-xs"
                  aria-label="Next featured cake"
                  title="Next cake"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Slide Progress Indicators */}
              <div className="flex items-center gap-2 flex-1">
                {heroSlides.map((s, idx) => {
                  const isActive = idx === active;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (timerRef.current) clearInterval(timerRef.current);
                        goToSlide(idx);
                        startAutoSlide();
                      }}
                      className="group py-2 flex-1 cursor-pointer"
                      aria-label={`Go to ${s.title}`}
                      title={s.title}
                    >
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          isActive
                            ? 'bg-amber-500 shadow-xs'
                            : 'bg-amber-200/60 group-hover:bg-amber-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: The Grand Cake Stage in Bright Warm Lighting (5 Columns) */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Ambient Background Aura */}
            <div className="absolute w-[360px] sm:w-[440px] h-[360px] sm:h-[440px] bg-gradient-to-tr from-amber-300/30 via-orange-200/40 to-transparent rounded-full blur-3xl pointer-events-none" />

            {/* Main Stage Card on Warm Crisp Surface */}
            <div className="relative w-full max-w-[440px] aspect-[4/5] rounded-[32px] overflow-hidden border-2 border-amber-300/60 shadow-2xl bg-white">
              {/* Active Cake Photograph with Silky Fade-In / Fade-Out */}
              <img
                src={slide.image}
                alt={slide.title}
                className={`w-full h-full object-cover object-center transition-all duration-500 ease-in-out transform ${
                  isFading ? 'opacity-0 scale-95 blur-xs' : 'opacity-100 scale-100 blur-none'
                }`}
              />

              {/* Gentle Bottom Gradient for Text Legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />

              {/* Price & Freshness Tag at top */}
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-amber-200 text-[#2A0500] text-xs font-black shadow-md">
                <span className="text-amber-700">{slide.price}</span>
              </div>

              {/* Top Right Hallmark */}
              <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Baked Fresh</span>
              </div>

              {/* Bottom Inset Cake Name Badge */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-amber-900/10 shadow-lg space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                  Featured Masterpiece
                </span>
                <h3 className="font-heading text-base font-extrabold text-[#2A0500] leading-tight">
                  {slide.title}
                </h3>
                <p className="text-[11px] text-[#5C3D34] font-medium line-clamp-1">
                  {slide.highlight}
                </p>
              </div>
            </div>

            {/* Overlapping Secondary Inside-Cut Medallion */}
            <div className="absolute -bottom-5 -left-4 sm:-left-6 w-24 sm:w-28 h-24 sm:h-28 rounded-full overflow-hidden border-3 border-amber-400 shadow-2xl bg-white flex items-center justify-center group z-20">
              <img
                src={slide.innerImage}
                alt={`${slide.title} inner slice view`}
                className={`w-full h-full object-cover object-center transition-all duration-500 ${
                  isFading ? 'opacity-0 scale-90' : 'opacity-100 scale-100'
                }`}
              />
              <div className="absolute inset-0 bg-black/25 flex items-center justify-center p-1 text-center">
                <span className="text-[8.5px] font-black uppercase tracking-tight text-white drop-shadow-md bg-black/75 px-2 py-0.5 rounded-full border border-white/20">
                  Inside View
                </span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
