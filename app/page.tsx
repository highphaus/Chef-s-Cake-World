'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Clock,
  Phone,
  MapPin,
  Navigation,
  ChevronLeft,
  ChevronRight,
  Star,
  ExternalLink,
} from 'lucide-react';
import { isProductAvailableAtBranch } from '@/lib/branchesData';
import {
  MASTER_PRODUCTS,
  MASTER_CATEGORIES,
  HOMEPAGE_DISPLAY_CATEGORIES,
  applyAdminProductOverrides,
} from '@/lib/productsData';
import ProductCard from '@/components/products/ProductCard';
import PincodeCheckerModal from '@/components/common/PincodeCheckerModal';
import ActiveBranchBar from '@/components/common/ActiveBranchBar';
import { useBranch } from '@/context/BranchContext';
import HeroImageCarousel from '@/components/home/HeroImageCarousel';
import HomeCustomCakeSection from '@/components/custom-cakes/HomeCustomCakeSection';

function GoogleLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

const customerReviews = [
  {
    id: 1,
    name: 'Pooja Nair',
    initial: 'P',
    color: 'bg-rose-100 text-rose-800 border-rose-200',
    location: 'Attingal Main Branch',
    badge: 'Local Guide',
    date: '1 week ago',
    cake: 'Royal Belgian Chocolate Truffle',
    rating: 5,
    comment:
      'The Royal Belgian Chocolate Truffle was the highlight of my parents’ 60th birthday! Rich, smooth, and balanced sweetness with pure cocoa flavor. Delivered right at midnight in Attingal in neat cooled packaging.',
  },
  {
    id: 2,
    name: 'Rohan & Arya',
    initial: 'R',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    location: 'Kazhakootam Shop',
    badge: 'Verified Buyer',
    date: '2 weeks ago',
    cake: 'Custom 3-Tier Floral Cake',
    rating: 5,
    comment:
      'Chef’s Cake World made our engagement party unforgettable! We shared a photo of a 3-tier pastel floral cake and they made it perfectly. Every guest loved both the design and the soft cake inside.',
  },
  {
    id: 3,
    name: 'Anjali Menon',
    initial: 'A',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    location: 'Ulloor, Trivandrum',
    badge: 'Local Guide',
    date: '3 weeks ago',
    cake: 'Signature Red Velvet (100% Eggless)',
    rating: 5,
    comment:
      'As a strict vegetarian family, finding good eggless cakes that are not heavy or rubbery is rare in Kerala. Chef’s Cake World’s Eggless Red Velvet is soft, moist, and topped with real cream cheese. Easy 5 stars!',
  },
  {
    id: 4,
    name: 'Dr. Vishnu Prasad',
    initial: 'V',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    location: 'Kumarapuram, Trivandrum',
    badge: 'Verified Buyer',
    date: '1 month ago',
    cake: 'Fresh Berry Vanilla Cream',
    rating: 5,
    comment:
      'Great quality and fresh ingredients. Ordered for my daughter’s 1st birthday. The sponge was super light, filled with real strawberry jam and zero artificial taste. Helpful customer support and fast home delivery.',
  },
  {
    id: 5,
    name: 'Siddharth Rajan',
    initial: 'S',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    location: 'Technopark / Kazhakootam',
    badge: 'Local Guide',
    date: '1 month ago',
    cake: 'Lotus Biscoff Salted Caramel',
    rating: 5,
    comment:
      'Ordered a 3 kg Lotus Biscoff cake for our team celebration at Technopark. The caramel crunch and smooth cream layers tasted amazing. Arrived chilled and safe within 45 minutes. Everyone in office loved it!',
  },
  {
    id: 6,
    name: 'Fathima & Sameer',
    initial: 'F',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    location: 'Alamcode Branch',
    badge: 'Verified Buyer',
    date: '1 month ago',
    cake: 'Hazelnut Crunch Chocolate Cake',
    rating: 5,
    comment:
      'Chef’s Cake World Alamcode shop always does a great job. The roasted hazelnut crunch with milk chocolate is delicious. The custom gold cake topper made our anniversary extra special.',
  },
  {
    id: 7,
    name: 'Deepak Varma',
    initial: 'D',
    color: 'bg-teal-100 text-teal-800 border-teal-200',
    location: 'Attingal, Kerala',
    badge: 'Local Guide',
    date: '2 months ago',
    cake: 'Classic Black Forest Cake',
    rating: 5,
    comment:
      'Hands down the best Black Forest in the area! Real cherries, rich dark chocolate flakes, and fresh whipped cream. Not loaded with heavy sugar syrup like ordinary bakeries. Very clean shop and polite staff.',
  },
  {
    id: 8,
    name: 'Meera Krishnan',
    initial: 'M',
    color: 'bg-pink-100 text-pink-800 border-pink-200',
    location: 'Kazhakootam Bypass',
    badge: 'Verified Buyer',
    date: '2 months ago',
    cake: 'Classic Vancho Fantasy',
    rating: 5,
    comment:
      'The classic Kerala favorite Vancho done with premium white and dark chocolate ganache. It melted in the mouth. Booking through their online portal was effortless and WhatsApp coordination was instantaneous.',
  },
  {
    id: 9,
    name: 'Akhil Chandran',
    initial: 'A',
    color: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    location: 'Ulloor Branch',
    badge: 'Local Guide',
    date: '3 months ago',
    cake: 'Tender Coconut Supreme',
    rating: 5,
    comment:
      'Pure tropical indulgence! You get fresh tender coconut malai bits in every slice with feather-light sponge. Clean, hygienic presentation and friendly service. Highly recommend Chef’s Cake World for any special celebration in Trivandrum.',
  },
  {
    id: 10,
    name: 'Nisha Binu',
    initial: 'N',
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    location: 'Attingal Main Road',
    badge: 'Verified Buyer',
    date: '3 months ago',
    cake: 'Nutella Ferrero Rocher Drip',
    rating: 5,
    comment:
      'Ordered for my husband’s birthday surprise. The drip finish with whole Ferrero Rocher pralines and roasted hazelnut mousse was luxurious. Packaging was robust and kept the cake chilled until cutting time. 10/10!',
  },
];

// Shared horizontal carousel scroll controller (avoids snap-back conflicts and dead overflow-free arrows)
function useCarouselTrack(desktopStep: number, depsKey: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  const targetLeftRef = useRef<number | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const rafId = requestAnimationFrame(update);
    el.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', update);
      ro?.disconnect();
      window.removeEventListener('resize', update);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, [update, depsKey]);

  const scroll = useCallback(
    (direction: 'left' | 'right') => {
      const el = ref.current;
      if (!el) return;
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (maxScroll <= 0) return;
      const base = targetLeftRef.current !== null ? targetLeftRef.current : el.scrollLeft;
      const step = el.clientWidth < 640 ? Math.max(200, Math.round(el.clientWidth * 0.78)) : desktopStep;
      const target =
        direction === 'left'
          ? Math.max(0, base - step)
          : Math.min(maxScroll, base + step);
      targetLeftRef.current = target;
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        targetLeftRef.current = null;
      }, 500);
      el.scrollTo({ left: target, behavior: 'smooth' });
    },
    [desktopStep]
  );

  const resetScroll = useCallback(() => {
    targetLeftRef.current = null;
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    ref.current?.scrollTo({ left: 0, behavior: 'smooth' });
  }, []);

  return { ref, canLeft, canRight, hasOverflow: canLeft || canRight, scroll, resetScroll };
}

export default function HomePage() {
  const { branches, selectedBranch, branchOnlyMode } = useBranch();
  const [catalogRevision, setCatalogRevision] = useState(0);

  useEffect(() => {
    const onCatalogUpdate = () => setCatalogRevision((r) => r + 1);
    window.addEventListener('ccw:catalog-updated', onCatalogUpdate);
    window.addEventListener('ccw:store-inventory-updated', onCatalogUpdate);
    return () => {
      window.removeEventListener('ccw:catalog-updated', onCatalogUpdate);
      window.removeEventListener('ccw:store-inventory-updated', onCatalogUpdate);
    };
  }, []);

  // Dedicated Pastry Items from Master Products (scoped to nearest branch if active)
  const dedicatedPastries = useMemo(() => {
    void catalogRevision;
    const source = applyAdminProductOverrides(MASTER_PRODUCTS).filter((p) => p.itemType === 'pastry');
    if (branchOnlyMode && selectedBranch) {
      return source.filter((p) => isProductAvailableAtBranch(p, selectedBranch.branchCode));
    }
    return source;
  }, [branchOnlyMode, selectedBranch, catalogRevision]);

  const branchesCarousel = useCarouselTrack(340, branchOnlyMode ? selectedBranch?.branchCode : branches.length);
  const categoryCarousel = useCarouselTrack(360, HOMEPAGE_DISPLAY_CATEGORIES.length);
  const reviewsCarousel = useCarouselTrack(390, customerReviews.length);

  // Excel Categories in the Homepage Category Carousel
  const displayCategories = HOMEPAGE_DISPLAY_CATEGORIES;
  const [selectedHomeCategory, setSelectedHomeCategory] = useState<string>('all');
  const [randomSeed, setRandomSeed] = useState<number | null>(null);

  useEffect(() => {
    setRandomSeed(Math.floor(Math.random() * 1_000_000) + 1);
  }, []);

  // All Excel Cakes (scoped to nearest branch if active)
  const allExcelCakes = useMemo(() => {
    void catalogRevision;
    const base = applyAdminProductOverrides(MASTER_PRODUCTS).filter((p) => p.itemType !== 'pastry');
    if (branchOnlyMode && selectedBranch) {
      return base.filter((p) => isProductAvailableAtBranch(p, selectedBranch.branchCode));
    }
    return base;
  }, [branchOnlyMode, selectedBranch, catalogRevision]);

  const activeProducts = useMemo(() => {
    void catalogRevision;
    const pool =
      selectedHomeCategory !== 'all'
        ? allExcelCakes.filter((p) => p.category?.slug === selectedHomeCategory)
        : allExcelCakes;

    const withImages = pool.filter((p) => p.images && p.images.length > 0);
    const withoutImages = pool.filter((p) => !p.images || p.images.length === 0);

    if (randomSeed === null) {
      return [...withImages, ...withoutImages];
    }

    const shuffle = <T,>(items: T[], seedOffset: number) => {
      const arr = [...items];
      let s = randomSeed + seedOffset;
      for (let i = arr.length - 1; i > 0; i--) {
        s = (s * 1664525 + 1013904223) >>> 0;
        const j = s % (i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };

    // Show every cake in the pool in random order, keeping photographed cakes at the top
    return [...shuffle(withImages, 0), ...shuffle(withoutImages, 97)];
  }, [allExcelCakes, selectedHomeCategory, randomSeed, catalogRevision]);

  const cakesCarousel = useCarouselTrack(460, `${selectedHomeCategory}-${activeProducts.length}`);

  const handleSelectHomeCategory = (slug: string) => {
    setSelectedHomeCategory(slug);
    setRandomSeed(Math.floor(Math.random() * 1_000_000) + 1);
    cakesCarousel.resetScroll();
  };

  const visibleBranches = useMemo(() => {
    if (branchOnlyMode && selectedBranch) {
      return branches.filter((b) => b.branchCode === selectedBranch.branchCode);
    }
    return branches;
  }, [branches, branchOnlyMode, selectedBranch]);

  return (
    <div className="space-y-12 sm:space-y-20 lg:space-y-28 pb-14 sm:pb-20 max-w-full bg-brand-cream text-brand-chocolate selection:bg-brand-caramel selection:text-white">
      {/* ─────────────────────────────────────────────────────────────
          SECTION 1: HERO IMAGE CAROUSEL
      ────────────────────────────────────────────────────────────── */}
      <HeroImageCarousel />

      {selectedBranch && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mb-4 sm:-mb-10">
          <ActiveBranchBar />
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: BROWSE BY CATEGORY (Editorial Bakery Lookbook)
      ────────────────────────────────────────────────────────────── */}
      <section id="curated-categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-5 sm:mb-8 pb-3 border-b border-brand-chocolate/10">
          <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-black tracking-tight leading-tight">
            Choose Your Favorite Cake
          </h2>
        </div>

        {/* Editorial Category Carousel Track */}
        <div className="relative group/ctrack">
          {/* Left Arrow Button */}
          {categoryCarousel.hasOverflow && (
            <button
              type="button"
              onClick={() => categoryCarousel.scroll('left')}
              disabled={!categoryCarousel.canLeft}
              aria-label="Previous Category"
              className="flex absolute left-1 sm:-left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold disabled:opacity-35 disabled:cursor-not-allowed shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          {/* Right Arrow Button */}
          {categoryCarousel.hasOverflow && (
            <button
              type="button"
              onClick={() => categoryCarousel.scroll('right')}
              disabled={!categoryCarousel.canRight}
              aria-label="Next Category"
              className="flex absolute right-1 sm:-right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold disabled:opacity-35 disabled:cursor-not-allowed shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <div
            ref={categoryCarousel.ref}
            className="flex gap-3.5 sm:gap-5 lg:gap-6 overflow-x-auto no-scrollbar scrollbar-none pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {displayCategories.map((cat: any) => (
              <Link
                key={cat.slug}
                href={cat.href || `/cakes?category=${cat.slug}`}
                className="group flex flex-col shrink-0 w-[148px] xs:w-[160px] mob-lg:w-[172px] sm:w-[185px] md:w-[205px] lg:w-[225px] transition-transform duration-500 hover:-translate-y-1.5 select-none"
              >
                {/* Pure, Clean Cake Photography Frame */}
                <div className="relative aspect-square w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#FAF6F0] shadow-sm group-hover:shadow-lg transition-all duration-500 border border-amber-900/10">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 175px, (max-width: 1024px) 205px, 225px"
                    quality={80}
                    loading="lazy"
                    className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </div>

                {/* All Writings Strictly Under the Picture */}
                <div className="pt-2.5 space-y-0.5 text-left">
                  <h3 className="font-heading font-black text-xs sm:text-sm md:text-base text-[#260A05] group-hover:text-[#853205] transition-colors line-clamp-1 leading-snug">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-[#853205] font-bold group-hover:text-brand-chocolate inline-flex items-center gap-1 transition-colors">
                    <span>{cat.slug === 'pastries' ? 'View Pastries' : cat.slug === 'pies' ? 'View Pies' : 'View Cakes'}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 4: CAKES SHOWCASE (Random Cakes Across Categories)
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-4 sm:mb-6 pb-3 border-b border-brand-chocolate/10 space-y-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
              Fresh From Our Ovens
            </span>
            <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
              {selectedHomeCategory === 'all'
                ? 'Explore Our Cakes'
                : MASTER_CATEGORIES.find((c) => c.slug === selectedHomeCategory)?.name || 'Explore Our Cakes'}
            </h2>
          </div>

          {/* Interactive Category Switcher Pills */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scrollbar-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <button
              type="button"
              onClick={() => handleSelectHomeCategory('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 cursor-pointer ${
                selectedHomeCategory === 'all'
                  ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                  : 'bg-white/80 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/50'
              }`}
            >
              All
            </button>
            {MASTER_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleSelectHomeCategory(cat.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 cursor-pointer ${
                  selectedHomeCategory === cat.slug
                    ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                    : 'bg-white/80 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Scrolling All Cakes Carousel with Arrow Buttons */}
        <div className="relative group/ptrack">
          {cakesCarousel.hasOverflow && (
            <button
              type="button"
              onClick={() => cakesCarousel.scroll('left')}
              disabled={!cakesCarousel.canLeft}
              aria-label="Previous Cakes"
              className="flex absolute left-1 sm:-left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold disabled:opacity-35 disabled:cursor-not-allowed shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          {cakesCarousel.hasOverflow && (
            <button
              type="button"
              onClick={() => cakesCarousel.scroll('right')}
              disabled={!cakesCarousel.canRight}
              aria-label="Next Cakes"
              className="flex absolute right-1 sm:-right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold disabled:opacity-35 disabled:cursor-not-allowed shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <div
            ref={cakesCarousel.ref}
            className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto no-scrollbar scrollbar-none pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {activeProducts.map((product: any) => (
              <div
                key={product._id}
                className="w-[165px] xs:w-[180px] sm:w-[210px] md:w-[225px] lg:w-[230px] shrink-0"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>

        {/* Centered Explore More Cakes Button */}
        <div className="mt-7 sm:mt-8 flex justify-center">
          <Link
            href={
              selectedHomeCategory === 'all'
                ? '/cakes?type=cake'
                : `/cakes?category=${selectedHomeCategory}`
            }
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white font-bold text-xs sm:text-sm transition-all shadow-md group"
          >
            <span>Explore More</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 5: INTERACTIVE CUSTOMIZE CAKE ORDERING STUDIO
      ────────────────────────────────────────────────────────────── */}
      <HomeCustomCakeSection />


      {/* ─────────────────────────────────────────────────────────────
          SECTION 6: CLIENT TESTIMONIALS (Google Reviews Integration)
          Brought immediately after the product cards
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 below-fold-section">
        <div className="mb-5 sm:mb-8 pb-4 border-b border-brand-chocolate/10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#853205]">
                <GoogleLogo className="w-3.5 h-3.5" />
                <span>Customer Reviews</span>
              </span>
              <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/80">
                4.8 ★ (1,240+)
              </span>
            </div>
            <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
              What Our Customers Say
            </h2>
          </div>

          <a
            href="https://www.google.com/search?q=Chef's+Cake+World+Attingal+reviews"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-white hover:bg-brand-chocolate text-brand-chocolate hover:text-brand-gold border border-brand-chocolate/15 text-xs font-bold transition-all shadow-2xs self-start sm:self-auto shrink-0"
          >
            <GoogleLogo className="w-3.5 h-3.5" />
            <span>View on Google</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Scrolling Review Cards: Open, breathing layout across mobile, tablet & desktop */}
        <div className="relative group/rtrack">
          {/* Left Arrow Button */}
          {reviewsCarousel.hasOverflow && (
            <button
              type="button"
              onClick={() => reviewsCarousel.scroll('left')}
              disabled={!reviewsCarousel.canLeft}
              aria-label="Previous Review"
              className="flex absolute left-1 sm:-left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold disabled:opacity-35 disabled:cursor-not-allowed shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          {/* Right Arrow Button */}
          {reviewsCarousel.hasOverflow && (
            <button
              type="button"
              onClick={() => reviewsCarousel.scroll('right')}
              disabled={!reviewsCarousel.canRight}
              aria-label="Next Review"
              className="flex absolute right-1 sm:-right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold disabled:opacity-35 disabled:cursor-not-allowed shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <div
            ref={reviewsCarousel.ref}
            className="flex gap-4 sm:gap-5 lg:gap-6 overflow-x-auto pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {customerReviews.map((rev) => (
              <article
                key={rev.id}
                className="w-[82vw] max-w-[330px] sm:w-[340px] lg:w-[365px] sm:max-w-none shrink-0 p-5 sm:p-6 rounded-2xl bg-white border border-brand-chocolate/10 shadow-[0_4px_16px_rgba(42,6,0,0.04)] flex flex-col justify-between gap-4 hover:border-brand-caramel/40 transition-colors"
              >
                <div className="space-y-3.5">
                  {/* Card Header: Reviewer + Stars */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 ${rev.color}`}
                      >
                        {rev.initial}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-heading font-bold text-sm text-brand-chocolate truncate leading-snug">
                          {rev.name}
                        </h3>
                        <p className="text-[11px] text-brand-chocolate/60 truncate flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-brand-caramel shrink-0" />
                          <span className="truncate">{rev.location}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 pt-0.5">
                      <div className="flex text-amber-500">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Clean Review Quote */}
                  <p className="text-[13px] sm:text-sm text-brand-chocolate/85 leading-relaxed font-body line-clamp-4">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                {/* Clean Card Footer: Cake Item + Date */}
                <div className="pt-3 border-t border-brand-chocolate/8 flex items-center justify-between gap-2 text-[11px] font-body">
                  <span className="font-semibold text-brand-caramel truncate">
                    {rev.cake}
                  </span>
                  <span className="text-brand-chocolate/50 shrink-0">
                    {rev.date}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 6: ARTISAN PASTRIES & GOURMET SLICES
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 below-fold-section">
        <div className="mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10">
          <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
            Single Slices &amp; Celebration Packs
          </span>
          <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
            Fresh Pastries &amp; Cake Slices
          </h2>
          <p className="text-xs sm:text-sm text-[#573E36] mt-1 font-body">
            Freshly made single pastry slices prepared daily with rich chocolate, cream cheese, and fresh fruit.
          </p>
        </div>

        {/* Strictly up to 3 Compact Pastries Cards on Homepage (Unified Card Width) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {dedicatedPastries.slice(0, 3).map((pastry: any) => (
            <div key={pastry._id} className="min-w-0">
              <ProductCard product={pastry} />
            </div>
          ))}
        </div>

        {/* Centered Explore More Pastries Button */}
        <div className="mt-7 sm:mt-8 flex justify-center">
          <Link
            href="/pastries"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white font-bold text-xs sm:text-sm transition-all shadow-md group"
          >
            <span>Explore More</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 9: OUR PATISSERIES (Boutique Network)
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 below-fold-section">
        <div className="mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10 flex items-end justify-between gap-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
              {branchOnlyMode && selectedBranch ? 'Your Nearest Shop' : 'Our Shops'}
            </span>
            <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
              {branchOnlyMode && selectedBranch
                ? selectedBranch.name
                : `Visit Our ${branches.length} Signature Cake Shops`}
            </h2>
          </div>
          <span className="text-xs text-brand-chocolate/65 font-body hidden sm:inline shrink-0">
            {branchOnlyMode && selectedBranch
              ? 'Same-day pickup & express delivery from your selected shop'
              : `Same-day pickup & delivery across ${branches.length} locations`}
          </span>
        </div>

        {/* Horizontal Scrolling Track of Shops */}
        <div className="relative group/btrack">
          {/* Left Arrow Button (shown when scrollable) */}
          {visibleBranches.length > 1 && branchesCarousel.hasOverflow && (
            <button
              type="button"
              onClick={() => branchesCarousel.scroll('left')}
              disabled={!branchesCarousel.canLeft}
              aria-label="Previous Boutique"
              className="flex absolute left-1 sm:-left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold disabled:opacity-35 disabled:cursor-not-allowed shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          {/* Right Arrow Button (shown when scrollable) */}
          {visibleBranches.length > 1 && branchesCarousel.hasOverflow && (
            <button
              type="button"
              onClick={() => branchesCarousel.scroll('right')}
              disabled={!branchesCarousel.canRight}
              aria-label="Next Boutique"
              className="flex absolute right-1 sm:-right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold disabled:opacity-35 disabled:cursor-not-allowed shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <div
            ref={branchesCarousel.ref}
            className="flex gap-3.5 sm:gap-5 overflow-x-auto pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {visibleBranches.map((b) => (
              <div
                key={b.branchCode}
                className="w-[265px] xs:w-[285px] sm:w-[305px] shrink-0 bg-white rounded-2xl p-3 sm:p-4 border border-brand-chocolate/10 shadow-[0_2px_12px_rgba(42,6,0,0.03)] hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden"
              >
                {/* Branch Boutique Image Portion */}
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-gradient-to-br from-brand-peach/50 via-brand-cream to-brand-chocolate/10 mb-3 group/img">
                  <Image
                    src={b.image || '/Branches/Ambalathinkara.webp'}
                    alt={`${b.name} Boutique`}
                    fill
                    sizes="(max-width: 640px) 290px, 315px"
                    quality={80}
                    loading="lazy"
                    className={`relative z-[1] transition-transform duration-500 ease-out ${
                      b.imageZoomOut
                        ? 'object-contain group-hover/img:scale-[1.03]'
                        : 'object-cover group-hover/img:scale-105'
                    }`}
                  />
                  <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute top-2 left-2 z-[3] text-[9px] font-bold px-2 py-0.5 rounded-full bg-brand-chocolate/95 text-brand-gold shadow-xs">
                    {b.branchCode.replace('CCW-', '')}
                  </span>
                  <span className="absolute bottom-2 left-2 z-[3] flex items-center gap-1.5 text-[10px] font-semibold text-white drop-shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Open Now</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-heading text-base font-bold text-brand-chocolate truncate">
                    {b.shortName}
                  </h3>
                  <p className="text-xs text-brand-chocolate/70 leading-relaxed line-clamp-2 font-body">
                    {b.address}
                  </p>
                  <div className="text-[11px] text-brand-chocolate/65 pt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
                    <span>{b.openingHours}</span>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-brand-chocolate/8 flex items-center gap-2">
                  <a
                    href={`tel:${b.rawPhone}`}
                    className="btn font-body font-semibold flex-1 py-1.5 px-2 rounded-xl bg-brand-cream/60 hover:bg-brand-caramel hover:text-white text-brand-chocolate text-[11px] transition-all flex items-center justify-center gap-1"
                  >
                    <Phone className="w-3 h-3 text-brand-caramel" />
                    <span>Call</span>
                  </a>
                  <a
                    href={b.mapUrl || `https://maps.google.com/?q=${encodeURIComponent(b.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn font-body font-semibold py-1.5 px-3 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white text-[11px] transition-all flex items-center justify-center gap-1"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Map</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 7: DELIVERY PINCODE CONCIERGE
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 below-fold-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center bg-white rounded-3xl p-4 xs:p-5 sm:p-10 border border-brand-chocolate/10 shadow-xs">
          <div className="lg:col-span-6 space-y-2.5 sm:space-y-3">
            <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block">
              Home Delivery
            </span>
            <h2 className="font-heading text-[clamp(1.25rem,2.6vw,1.95rem)] text-brand-chocolate leading-snug">
              Check Fast Delivery to Your Area
            </h2>
            <p className="text-xs sm:text-sm text-brand-chocolate/75 leading-relaxed font-body">
              Every cake is baked fresh on the day of delivery at the Chef&apos;s Cake World shop closest to your home.
              Enter your PIN code to check delivery times.
            </p>
          </div>

          <div className="lg:col-span-6">
            <PincodeCheckerModal />
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 9: BRAND PROMISE
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 below-fold-section">
        <div className="rounded-3xl bg-white border border-brand-chocolate/10 p-5 xs:p-7 sm:p-12 lg:p-16 text-center space-y-3.5 sm:space-y-4 max-w-3xl mx-auto shadow-xs">
          <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block">
            Our Promise
          </span>
          <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate leading-snug">
            Freshly Baked to Order, Crafted for Every Celebration
          </h2>
          <p className="text-xs sm:text-sm text-brand-chocolate/75 leading-relaxed font-body pt-1">
            At Chef&apos;s Cake World, we pair artisan pastry craft with real Belgian chocolate and fresh farm dairy &mdash; baked fresh each day and never stored frozen.
          </p>
          <div className="pt-3">
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-caramel hover:text-brand-chocolate transition-colors font-body"
            >
              <span>Read Our Story</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
