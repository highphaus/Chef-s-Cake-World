'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const carouselImages = [
  {
    id: 1,
    src: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    alt: 'Royal Belgian Chocolate Truffle Cake',
    link: '/cakes?search=Belgian',
  },
  {
    id: 2,
    src: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    alt: 'Grand Tiered Wedding Celebration Cake',
    link: '/custom-cakes',
  },
  {
    id: 3,
    src: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    alt: 'Wild Berry Mascarpone Velvet Cake',
    link: '/cakes?search=Berry',
  },
  {
    id: 4,
    src: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
    alt: 'Golden Caramel Hazelnut Praline Cake',
    link: '/cakes?search=Caramel',
  },
  {
    id: 5,
    src: '/story/ccstory23.jpg',
    alt: 'Artisan Floral Rose Celebration Cake',
    link: '/cakes',
  },
];

export default function HeroImageCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % carouselImages.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + carouselImages.length) % carouselImages.length);
  }, []);

  // Auto-play timer (advances every 4 seconds, pauses when user hovers)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 4000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  // Touch swipe handling for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartXRef.current || !touchEndXRef.current) return;
    const diff = touchStartXRef.current - touchEndXRef.current;
    if (diff > 50) {
      nextSlide();
    } else if (diff < -50) {
      prevSlide();
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  return (
    <section
      className="relative w-full pt-16 sm:pt-20 lg:pt-22 pb-4 bg-[#FAF6F0]"
      aria-label="Chef's Cake World Hero Image Carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div
          className="relative w-full h-[280px] xs:h-[340px] sm:h-[420px] md:h-[500px] lg:h-[560px] xl:h-[600px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-amber-900/10 bg-[#260A05]"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Images Track */}
          {carouselImages.map((image, index) => {
            const isActive = index === currentIndex;
            return (
              <div
                key={image.id}
                className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
                }`}
                aria-hidden={!isActive}
              >
                <Link
                  href={image.link}
                  className="block relative w-full h-full cursor-pointer select-none"
                  tabIndex={isActive ? 0 : -1}
                  title={image.alt}
                >
                  {/* Ambient backdrop using the cake image */}
                  <img
                    src={image.src}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-40 brightness-75 pointer-events-none"
                  />

                  {/* Primary sharp cake photography */}
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="relative z-10 w-full h-full object-contain sm:object-cover sm:object-center block"
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </Link>
              </div>
            );
          })}

          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-lg"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next Slide"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-lg"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
          </button>

          {/* Slide Indicator Dots / Pills */}
          <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/15">
            {carouselImages.map((_, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className="p-1 cursor-pointer"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      active ? 'w-6 sm:w-8 bg-amber-400' : 'w-2 bg-white/60 hover:bg-white'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
