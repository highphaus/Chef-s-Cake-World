'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  HeartHandshake,
  Store,
  Star,
  CheckCircle2,
  Cake,
  Award,
  Phone,
  MapPin,
  Truck,
  Navigation,
  ChevronLeft,
  ChevronRight,
  Flame,
  Feather,
  Crown,
  Layers,
  Zap,
  Check,
  ShoppingBag,
  Eye,
  BadgePercent,
  ExternalLink,
  CakeSlice
} from 'lucide-react';
import { api } from '@/lib/api';
import { OFFICIAL_BRANCHES } from '@/lib/branchesData';
import { MASTER_PRODUCTS } from '@/lib/productsData';
import ProductCard from '@/components/products/ProductCard';
import PincodeCheckerModal from '@/components/common/PincodeCheckerModal';
import InteractiveCakeHero from '@/components/home/InteractiveCakeHero';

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
      'The Royal Belgian Chocolate Truffle was an absolute showstopper for my parents’ 60th birthday celebration! Rich, velvety, and balanced sweetness with authentic couverture cocoa. Delivered right at midnight in Attingal with pristine refrigerated packaging.',
  },
  {
    id: 2,
    name: 'Rohan & Arya',
    initial: 'R',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    location: 'Kazhakootam Atelier',
    badge: 'Verified Buyer',
    date: '2 weeks ago',
    cake: 'Bespoke 3-Tier Fondant Atelier',
    rating: 5,
    comment:
      'Chef’s Cake World made our engagement ceremony unforgettable! We shared a moodboard for a 3-tier pastel floral fondant cake and they executed it flawlessly. Every guest at the venue complimented both the design and the sponge moistness.',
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
      'As a strict vegetarian family, finding high-end eggless celebration cakes that do not feel dense or rubbery is rare in Kerala. Chef’s Cake World’s Eggless Red Velvet is cloud-soft, moist, and authentic cream cheese frosted. 5 stars without hesitation!',
  },
  {
    id: 4,
    name: 'Dr. Vishnu Prasad',
    initial: 'V',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    location: 'Kumarapuram, Trivandrum',
    badge: 'Verified Buyer',
    date: '1 month ago',
    cake: 'Fresh Berry Vanilla Mascarpone',
    rating: 5,
    comment:
      'Impeccable craftsmanship and fresh ingredients. Ordered for my daughter’s 1st birthday. The sponge was cloud-light, layered with real strawberry compote and zero chemical aftertastes. Friendly concierge support and prompt doorstep delivery.',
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
      'Ordered 3 kg Lotus Biscoff cake for our product launch team at Technopark. The caramelized speculoos crunch and silky cream layers were sensational. Arrived chilled and intact within 45 minutes of dispatch. Everyone in office loved it!',
  },
  {
    id: 6,
    name: 'Fathima & Sameer',
    initial: 'F',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    location: 'Alamcode Branch',
    badge: 'Verified Buyer',
    date: '1 month ago',
    cake: 'Hazelnut Praline Crunch Luxe',
    rating: 5,
    comment:
      'Chef’s Cake World Alamcode branch always exceeds expectations. Roasted Piedmont hazelnut crunch with dark milk ganache is world-class confectionery. The personalized gold cake topper and knife set made our anniversary super special.',
  },
  {
    id: 7,
    name: 'Deepak Varma',
    initial: 'D',
    color: 'bg-teal-100 text-teal-800 border-teal-200',
    location: 'Attingal, Kerala',
    badge: 'Local Guide',
    date: '2 months ago',
    cake: 'German Black Forest Gateau',
    rating: 5,
    comment:
      'Hands down the best Black Forest in the district! Real Morello cherries, dark Belgian shavings, and freshly whipped dairy cream. Not loaded with artificial syrup like ordinary bakeries. Super clean boutique atelier and respectful staff.',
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

export default function HomePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [bestSellers, setBestSellers] = useState<any[]>([]);
  const [activeCategoryTab, setActiveCategoryTab] = useState<'all' | 'chocolate' | 'birthday' | 'eggless' | 'wedding' | 'pastries'>('all');



  // Fetch initial live products from API
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.getCategories().catch(() => ({ categories: [] })),
          api.getProducts('limit=12').catch(() => ({ products: [] })),
        ]);
        if (catRes.categories && catRes.categories.length > 0) {
          setCategories(catRes.categories);
        }
        if (prodRes.products && prodRes.products.length > 0) {
          setBestSellers(prodRes.products);
        }
      } catch (err) {
        // Fallback remains active
      }
    };
    fetchHomeData();
  }, []);

  // Product Showcase Scroll Track
  const productScrollRef = useRef<HTMLDivElement>(null);
  const scrollProducts = (dir: 'left' | 'right') => {
    if (!productScrollRef.current) return;
    const clientWidth = productScrollRef.current.clientWidth;
    const scrollAmount = clientWidth < 640 ? clientWidth * 0.85 : 460;
    productScrollRef.current.scrollBy({
      left: dir === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  // Dedicated Pastries Scroll Track
  const pastriesScrollRef = useRef<HTMLDivElement>(null);
  const scrollPastries = (dir: 'left' | 'right') => {
    if (!pastriesScrollRef.current) return;
    const clientWidth = pastriesScrollRef.current.clientWidth;
    const scrollAmount = clientWidth < 640 ? clientWidth * 0.85 : 460;
    pastriesScrollRef.current.scrollBy({
      left: dir === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  // Dedicated Pastry Items from Master Products
  const dedicatedPastries = useMemo(() => {
    const list = MASTER_PRODUCTS.filter((p) => p.itemType === 'pastry');
    return list.length > 0 ? list : pastriesAndSweets;
  }, []);

  // Branches Carousel Movement & Navigation
  const branchesScrollRef = useRef<HTMLDivElement>(null);
  const [isBranchesPaused, setIsBranchesPaused] = useState(false);

  const scrollBranches = (direction: 'left' | 'right') => {
    if (!branchesScrollRef.current) return;
    const clientWidth = branchesScrollRef.current.clientWidth;
    const scrollAmount = clientWidth < 640 ? clientWidth * 0.85 : 340;
    branchesScrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    if (isBranchesPaused) return;

    const timer = setInterval(() => {
      if (branchesScrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = branchesScrollRef.current;
        const step = clientWidth < 640 ? clientWidth * 0.85 : 340;
        if (scrollLeft + clientWidth >= scrollWidth - 15) {
          branchesScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          branchesScrollRef.current.scrollBy({ left: step, behavior: 'smooth' });
        }
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [isBranchesPaused]);

  // Mobile Category Carousel Navigation
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const scrollCategory = (direction: 'left' | 'right') => {
    if (!categoryScrollRef.current) return;
    const clientWidth = categoryScrollRef.current.clientWidth;
    const scrollAmount = clientWidth < 640 ? clientWidth * 0.75 : 300;
    categoryScrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  // Pillars Carousel Movement & Navigation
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

  // Reviews Carousel Movement & Navigation
  const reviewsScrollRef = useRef<HTMLDivElement>(null);
  const [isReviewsPaused, setIsReviewsPaused] = useState(false);

  const scrollReviews = (direction: 'left' | 'right') => {
    if (!reviewsScrollRef.current) return;
    const clientWidth = reviewsScrollRef.current.clientWidth;
    const scrollAmount = clientWidth < 640 ? clientWidth * 0.85 : 360;
    reviewsScrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    if (isReviewsPaused) return;

    const timer = setInterval(() => {
      if (reviewsScrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = reviewsScrollRef.current;
        const step = clientWidth < 640 ? clientWidth * 0.85 : 360;
        if (scrollLeft + clientWidth >= scrollWidth - 15) {
          reviewsScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          reviewsScrollRef.current.scrollBy({ left: step, behavior: 'smooth' });
        }
      }
    }, 4500);

    return () => clearInterval(timer);
  }, [isReviewsPaused]);

  // Master Categories
  // Master Categories: Exactly 1 row of 4 premier collections
  const DEFAULT_CATEGORIES = [
    {
      name: 'Birthday Favorites',
      slug: 'birthday-cakes',
      image: '/Cakes/d3a5afe4913cfb730896c2b6a1cce517.jpg',
      blurb: 'Artisanal birthday & celebration cakes baked fresh daily.',
    },
    {
      name: 'Belgian Couverture',
      slug: 'chocolate-cakes',
      image: '/Cakes/cake.jpg',
      blurb: 'Single-origin 70% Callebaut dark ganache creations.',
    },
    {
      name: 'Artisan Pastries',
      slug: 'pastries',
      image: '/Cakes/38499c1ae99d95bfe134d660e4c5d6ea.jpg',
      blurb: 'French wild blueberry cheesecake, truffles & slices.',
    },
    {
      name: 'Pure Eggless',
      slug: 'eggless-cakes',
      image: '/Cakes/6077fa416087bf801e907887a53cfe1d.jpg',
      blurb: 'Certified pure vegetarian oven with cloud-soft moisture.',
    },
  ];

  const displayCategories = (categories.length > 0
    ? categories.map((cat: any, idx: number) => ({
        ...DEFAULT_CATEGORIES[idx % DEFAULT_CATEGORIES.length],
        ...cat,
        image: cat.image || DEFAULT_CATEGORIES[idx % DEFAULT_CATEGORIES.length].image,
        blurb: cat.blurb || DEFAULT_CATEGORIES[idx % DEFAULT_CATEGORIES.length].blurb,
      }))
    : DEFAULT_CATEGORIES).slice(0, 4);

  // Master Curated Product Lists
  const displayBestSellers = bestSellers.length > 0 ? bestSellers : [
    {
      _id: 'sample-1',
      name: 'Royal Belgian Chocolate Truffle Cake',
      slug: 'royal-belgian-chocolate-truffle-cake',
      description: 'Layers of moist dark chocolate sponge draped in silky 70% Callebaut Belgian ganache.',
      basePrice: 699,
      images: ['/Cakes/cake.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Belgian Truffle'],
      averageRating: 4.9,
      reviewCount: 142,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'sample-2',
      name: 'Fresh Red Velvet Cream Cheese Luxe',
      slug: 'fresh-red-velvet-cream-cheese-luxe',
      description: 'Velvety crimson sponge layered with whipped Philadelphia cream cheese frosting.',
      basePrice: 749,
      images: ['/Cakes/38499c1ae99d95bfe134d660e4c5d6ea.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Classic Cream Cheese'],
      averageRating: 4.85,
      reviewCount: 98,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'sample-3',
      name: 'Lotus Biscoff Speculoos Dream Cake',
      slug: 'lotus-biscoff-speculoos-dream-cake',
      description: 'Caramelized cinnamon sponge, creamy Biscoff mousse, and crunchy biscuit crumble.',
      basePrice: 799,
      images: ['/Cakes/6077fa416087bf801e907887a53cfe1d.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Lotus Speculoos'],
      averageRating: 4.95,
      reviewCount: 76,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'sample-4',
      name: 'Exotic Fresh Seasonal Fruit Ambrosia',
      slug: 'exotic-fresh-seasonal-fruit-ambrosia',
      description: 'Light vanilla sponge crowned with fresh kiwi, strawberries, blueberries, and mangoes.',
      basePrice: 699,
      images: ['/Cakes/d3a5afe4913cfb730896c2b6a1cce517.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Fresh Vanilla Fruit'],
      averageRating: 4.8,
      reviewCount: 64,
      isBestSeller: false,
      egglessAvailable: true,
    },
    {
      _id: 'sample-5',
      name: 'Decadent Dark Truffle & Roasted Hazelnut',
      slug: 'decadent-dark-truffle-roasted-hazelnut',
      description: 'Pure 70% single-origin Callebaut couverture with mirror drip and roasted hazelnuts.',
      basePrice: 749,
      images: ['/Cakes/da137e0e2f85163498af483676d4ccd8.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Roasted Hazelnut Dark'],
      averageRating: 4.94,
      reviewCount: 310,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'sample-6',
      name: 'Grand Tiered Golden Wedding Masterpiece',
      slug: 'grand-tiered-golden-wedding-masterpiece',
      description: 'Three-tiered royal wedding cake adorned with edible 24K gold leaf and sugar peonies.',
      basePrice: 3499,
      images: ['/Cakes/b3392f499749364b011f93c6634cf890.jpg'],
      availableWeights: ['3 kg', '4 kg', '5 kg'],
      availableFlavours: ['Belgian Truffle & Vanilla'],
      averageRating: 5.0,
      reviewCount: 31,
      isBestSeller: false,
      egglessAvailable: true,
    }
  ];

  const chocolateCakes = [
    {
      _id: 'choc-1',
      name: 'Decadent Dark Truffle & Roasted Hazelnut',
      slug: 'decadent-dark-truffle-roasted-hazelnut',
      description: 'Pure 70% single-origin Callebaut couverture with mirror drip and roasted hazelnuts.',
      basePrice: 749,
      images: ['/Cakes/3b109e1a28abe394a7b3a23ecf94450b.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Roasted Hazelnut Dark'],
      averageRating: 4.94,
      reviewCount: 310,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'choc-2',
      name: 'Royal Belgian Chocolate Truffle Cake',
      slug: 'royal-belgian-chocolate-truffle-cake',
      description: 'Three tiers of moist chocolate sponge smothered in silky Callebaut ganache and curls.',
      basePrice: 699,
      images: ['/Cakes/cake.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Belgian Truffle'],
      averageRating: 4.96,
      reviewCount: 142,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'choc-3',
      name: 'Triple Chocolate Mousse Drip Cake',
      slug: 'triple-chocolate-mousse-drip-cake',
      description: 'Dark, milk, and white Belgian chocolate mousse layers over a crunchy cocoa base.',
      basePrice: 799,
      images: ['/Cakes/2bb7cee4f7aea565457d0eec341cb3d7.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Triple Mousse'],
      averageRating: 4.91,
      reviewCount: 86,
      isBestSeller: false,
      egglessAvailable: true,
    },
    {
      _id: 'choc-4',
      name: 'Ferrero Rocher Hazelnut Praline Luxe',
      slug: 'ferrero-rocher-hazelnut-praline-luxe',
      description: 'Nutella mousse, crushed wafer crunch, whole Ferrero rochers, and dark ganache drip.',
      basePrice: 899,
      images: ['/Cakes/49d646997a3a90a8d9104f47746cf1b5.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Ferrero Nutella'],
      averageRating: 4.98,
      reviewCount: 124,
      isBestSeller: true,
      egglessAvailable: true,
    }
  ];

  const birthdayCakes = [
    {
      _id: 'bday-1',
      name: 'Golden Butterscotch Caramel Crunch',
      slug: 'golden-butterscotch-caramel-crunch',
      description: 'Moist vanilla sponge with crunchy butterscotch praline and rich caramel drizzle.',
      basePrice: 649,
      images: ['/Cakes/80752952afded3b566677838ba839337.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Butterscotch Praline'],
      averageRating: 4.85,
      reviewCount: 79,
      isBestSeller: false,
      egglessAvailable: true,
    },
    {
      _id: 'bday-2',
      name: 'Fresh Red Velvet Birthday Special',
      slug: 'fresh-red-velvet-cream-cheese-luxe',
      description: 'Crimson cocoa sponge draped in whipped Philadelphia cream cheese with celebratory plaque.',
      basePrice: 749,
      images: ['/Cakes/372a0db0f1591612b07a001b2d8cc6f7.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Cream Cheese'],
      averageRating: 4.9,
      reviewCount: 110,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'bday-3',
      name: 'Classic Black Forest Cherry Royale',
      slug: 'classic-black-forest-cherry-royale',
      description: 'Layers of chocolate sponge, tart Morello cherries, and fresh dairy cream rosettes.',
      basePrice: 599,
      images: ['/Cakes/be4642911468d018066e50e8d9392619.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Cherry Royale'],
      averageRating: 4.88,
      reviewCount: 88,
      isBestSeller: false,
      egglessAvailable: true,
    }
  ];

  const egglessCakes = [
    {
      _id: 'egg-1',
      name: 'Signature Pure Eggless Red Velvet',
      slug: 'fresh-red-velvet-cream-cheese-luxe',
      description: '100% vegetarian formulation with cloud-like moistness and light cream cheese frosting.',
      basePrice: 749,
      images: ['/Cakes/c0b4391c72a48711cfe4eff6e5274523.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Vegetarian Velvet'],
      averageRating: 4.93,
      reviewCount: 220,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'egg-2',
      name: 'Pure Eggless Belgian Chocolate Truffle',
      slug: 'royal-belgian-chocolate-truffle-cake',
      description: 'Pure Callebaut 70% dark chocolate mousse on vegetarian chocolate sponge.',
      basePrice: 699,
      images: ['/Cakes/cake.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Eggless Belgian Truffle'],
      averageRating: 4.96,
      reviewCount: 310,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'egg-3',
      name: 'Pure Eggless Mango Alphonso Ambrosia',
      slug: 'exotic-fresh-seasonal-fruit-ambrosia',
      description: 'Ratnagiri Alphonso mango compote layered with light vanilla cream and white chocolate.',
      basePrice: 749,
      images: ['/Cakes/e8b9a0c87a7d23ac176188e63655a4d1.jpg'],
      availableWeights: ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Alphonso Mango'],
      averageRating: 4.9,
      reviewCount: 74,
      isBestSeller: false,
      egglessAvailable: true,
    }
  ];

  const weddingCakes = [
    {
      _id: 'wed-1',
      name: 'Grand Tiered Golden Wedding Masterpiece',
      slug: 'grand-tiered-golden-wedding-masterpiece',
      description: 'Three-tiered royal wedding cake adorned with edible 24K gold leaf and sugar peonies.',
      basePrice: 3499,
      images: ['/Cakes/b3392f499749364b011f93c6634cf890.jpg'],
      availableWeights: ['3 kg', '4 kg', '5 kg'],
      availableFlavours: ['Belgian Truffle & Vanilla'],
      averageRating: 5.0,
      reviewCount: 31,
      isBestSeller: false,
      egglessAvailable: true,
    },
    {
      _id: 'wed-2',
      name: 'Sculpted Ivory & 24K Edible Gold Tier',
      slug: 'grand-tiered-golden-wedding-masterpiece',
      description: 'Two-tier ivory fondant cake accented with 24K gold foil and delicate sugar pearls.',
      basePrice: 2499,
      images: ['/Cakes/38499c1ae99d95bfe134d660e4c5d6ea.jpg'],
      availableWeights: ['2 kg', '3 kg'],
      availableFlavours: ['Red Velvet Truffle'],
      averageRating: 4.95,
      reviewCount: 48,
      isBestSeller: false,
      egglessAvailable: true,
    }
  ];

  const pastriesAndSweets = [
    {
      _id: 'pastry-1',
      name: 'Signature Belgian Chocolate Truffle Pastry',
      slug: 'signature-belgian-chocolate-truffle-pastry',
      description: 'Moist cocoa sponge layered with 70% Callebaut Belgian dark ganache and cocoa pearls.',
      basePrice: 129,
      images: ['/Cakes/6077fa416087bf801e907887a53cfe1d.jpg'],
      availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
      availableFlavours: ['Belgian Dark Truffle'],
      averageRating: 4.95,
      reviewCount: 182,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'pastry-2',
      name: 'Red Velvet Cream Cheese Pastry',
      slug: 'red-velvet-cream-cheese-pastry',
      description: 'Crimson cocoa sponge with whipped Philadelphia cream cheese and velvet crumble.',
      basePrice: 139,
      images: ['/Cakes/d3a5afe4913cfb730896c2b6a1cce517.jpg'],
      availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
      availableFlavours: ['Cream Cheese'],
      averageRating: 4.89,
      reviewCount: 145,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'sweet-1',
      name: 'Artisan French Macarons Gift Box',
      slug: 'artisan-french-macarons-gift-box',
      description: 'Handcrafted Parisian macarons: Pistachio, Truffle, Salted Caramel, Raspberry, Vanilla.',
      basePrice: 349,
      images: ['/Cakes/da137e0e2f85163498af483676d4ccd8.jpg'],
      availableWeights: ['Box of 6', 'Box of 12'],
      availableFlavours: ['Assorted Parisian Flavors'],
      averageRating: 4.94,
      reviewCount: 160,
      isBestSeller: true,
      egglessAvailable: true,
    }
  ];

  // Dynamic filter products by active tab
  const getTabProducts = () => {
    switch (activeCategoryTab) {
      case 'chocolate':
        return chocolateCakes;
      case 'birthday':
        return birthdayCakes;
      case 'eggless':
        return egglessCakes;
      case 'wedding':
        return weddingCakes;
      case 'pastries':
        return pastriesAndSweets;
      case 'all':
      default:
        return displayBestSellers;
    }
  };

  const activeProducts = getTabProducts();

  return (
    <div className="space-y-16 sm:space-y-24 lg:space-y-28 pb-20 max-w-full bg-brand-cream text-brand-chocolate selection:bg-brand-caramel selection:text-white">
      {/* ─────────────────────────────────────────────────────────────
          SECTION 1: THE INTERACTIVE CAKE HERO ("Cut the first slice")
      ────────────────────────────────────────────────────────────── */}
      <InteractiveCakeHero />

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: CURATED COLLECTIONS (EDITORIAL GALLERY PLATES)
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-5 sm:mb-8 pb-3 border-b border-brand-chocolate/10 gap-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block mb-1">
              Curated Ateliers
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate font-extrabold">
              Explore By Category
            </h2>
            <p className="text-xs sm:text-sm text-[#573E36] mt-1 font-body">
              Handcrafted artisanal cakes & gourmet patisserie baked fresh daily for your celebration
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
            <Link
              href="/categories"
              className="text-xs sm:text-sm font-bold text-[#301612] hover:text-brand-caramel flex items-center gap-1.5 group font-body px-3.5 py-1.5 rounded-full border border-brand-chocolate/15 bg-white hover:border-brand-caramel transition-all shadow-2xs"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Mobile Horizontal Carousel Container with Left & Right Centered Buttons */}
        <div className="relative md:hidden">
          {/* Left Arrow Button (Centered on Left Edge in Middle Portion) */}
          <button
            type="button"
            onClick={() => scrollCategory('left')}
            aria-label="Previous category"
            className="absolute left-0 xs:left-1 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button (Centered on Right Edge in Middle Portion) */}
          <button
            type="button"
            onClick={() => scrollCategory('right')}
            aria-label="Next category"
            className="absolute right-0 xs:right-1 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 flex items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={categoryScrollRef}
            className="flex flex-nowrap gap-3.5 overflow-x-auto scroll-smooth pb-3 px-1 -mx-1 snap-x snap-mandatory scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]"
          >
          {displayCategories.map((cat: any) => (
            <Link
              key={`mobile-${cat.slug}`}
              href={`/cakes?category=${cat.slug}`}
              className="group flex flex-col w-[235px] xs:w-[255px] shrink-0 snap-start bg-white rounded-2xl border border-brand-chocolate/10 shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden active:scale-[0.99]"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-chocolate/5">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>

              {/* Body Content & Explore CTA */}
              <div className="p-3.5 flex flex-col justify-between flex-1 gap-2 bg-white">
                <div>
                  <h3 className="font-heading font-extrabold text-sm text-brand-chocolate group-hover:text-brand-caramel transition-colors line-clamp-1">
                    {cat.name}
                  </h3>
                  {cat.blurb && (
                    <p className="text-[11px] text-[#573E36] line-clamp-2 mt-1 leading-snug font-body">
                      {cat.blurb}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-brand-chocolate/8 flex items-center justify-end mt-auto">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-[#301612] text-[#E8B984] group-hover:bg-brand-caramel group-hover:text-[#301612] transition-all shadow-xs">
                    Explore
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

        {/* Curated Category Grid: 4 columns on desktop (Hidden on mobile) */}
        <div className="hidden md:grid md:grid-cols-4 gap-5 lg:gap-6">
          {displayCategories.map((cat: any) => (
            <Link
              key={cat.slug}
              href={`/cakes?category=${cat.slug}`}
              className="group flex flex-col bg-white rounded-2xl sm:rounded-3xl border border-brand-chocolate/10 hover:border-brand-caramel/60 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-chocolate/5">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              </div>

              {/* Body Content & Explore CTA */}
              <div className="p-3 sm:p-4 flex flex-col justify-between flex-1 gap-2 bg-white">
                <div>
                  <h3 className="font-heading font-extrabold text-xs sm:text-base text-brand-chocolate group-hover:text-brand-caramel transition-colors line-clamp-1">
                    {cat.name}
                  </h3>
                  {cat.blurb && (
                    <p className="text-[11px] sm:text-xs text-[#573E36] line-clamp-1 sm:line-clamp-2 mt-1 leading-snug font-body">
                      {cat.blurb}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-brand-chocolate/8 flex items-center justify-end mt-auto">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-[#301612] text-[#E8B984] group-hover:bg-brand-caramel group-hover:text-[#301612] transition-all shadow-xs">
                    Explore
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 4: THE SIGNATURE EDIT (Interactive Master Showcase)
          Replaces 6 repetitive carousels with an interactive luxury switcher
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 gap-4 pb-3 border-b border-brand-chocolate/10">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block mb-1">
              The Signature Edit
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate font-extrabold">
              Masterwork Creations
            </h2>
          </div>

          {/* Interactive Category Filter Tabs (MNC Clean Pill Switcher) */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {[
              { id: 'all', label: 'All Curations' },
              { id: 'chocolate', label: 'Belgian Truffle' },
              { id: 'birthday', label: 'Celebration' },
              { id: 'eggless', label: '100% Eggless' },
              { id: 'wedding', label: 'Wedding Tiers' },
              { id: 'pastries', label: 'Patisserie' },
            ].map((tab) => {
              const isSelected = activeCategoryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategoryTab(tab.id as any)}
                  className={`btn font-body font-semibold px-3 sm:px-4 py-1.5 rounded-full text-xs transition-all whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-brand-chocolate text-brand-gold shadow-xs'
                      : 'bg-white hover:bg-brand-peach/40 text-brand-chocolate/75 border border-brand-chocolate/10'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid / Track with Left & Right Centered Buttons */}
        <div className="relative group/ptrack">
          {/* Left Arrow Button (Centered on Left Edge in Middle Portion) */}
          <button
            type="button"
            onClick={() => scrollProducts('left')}
            aria-label="Previous Products"
            className="flex absolute left-0 sm:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button (Centered on Right Edge in Middle Portion) */}
          <button
            type="button"
            onClick={() => scrollProducts('right')}
            aria-label="Next Products"
            className="flex absolute right-0 sm:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={productScrollRef}
            className="flex gap-3.5 sm:gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {activeProducts.map((product: any) => (
              <div
                key={product._id}
                className="w-[230px] xs:w-[250px] sm:w-[260px] md:w-[220px] lg:w-[240px] shrink-0 snap-start"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 5: CLIENT TESTIMONIALS (Google Reviews Integration)
          Brought immediately after the product cards
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-8 pb-4 border-b border-brand-chocolate/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-brand-chocolate/12 shadow-2xs text-[10.5px] font-bold text-brand-chocolate">
                <GoogleLogo className="w-3.5 h-3.5" />
                <span>Verified Google Reviews</span>
              </span>
              <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Feed &bull; 4.8 / 5.0
              </span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate font-extrabold">
              What Kerala Celebrants Say
            </h2>
          </div>

          {/* Google Summary Badge */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white border border-brand-chocolate/12 shadow-xs">
              <GoogleLogo className="w-5 h-5" />
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-heading font-extrabold text-sm text-brand-chocolate leading-none">4.8</span>
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-500" />
                    ))}
                  </div>
                </div>
                <span className="text-[10.5px] text-brand-chocolate/70 font-semibold font-body">
                  1,240+ Verified Reviews
                </span>
              </div>
            </div>

            <a
              href="https://www.google.com/search?q=Chef's+Cake+World+Attingal+reviews"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-xs"
            >
              <span>View on Google</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Scrolling Review Quotes with Left & Right Centered Buttons */}
        <div className="relative group/rtrack">
          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={() => scrollReviews('left')}
            aria-label="Previous Review"
            className="flex absolute left-0 sm:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => scrollReviews('right')}
            aria-label="Next Review"
            className="flex absolute right-0 sm:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={reviewsScrollRef}
            onMouseEnter={() => setIsReviewsPaused(true)}
            onMouseLeave={() => setIsReviewsPaused(false)}
            onTouchStart={() => setIsReviewsPaused(true)}
            onTouchEnd={() => setIsReviewsPaused(false)}
            className="flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {customerReviews.map((rev) => (
              <div
                key={rev.id}
                className="w-[290px] xs:w-[320px] sm:w-[360px] shrink-0 snap-start p-5 sm:p-6 rounded-2xl bg-white border border-brand-chocolate/10 shadow-[0_4px_16px_rgba(42,6,0,0.04)] flex flex-col justify-between hover:border-brand-caramel/40 transition-colors"
              >
                <div className="space-y-3">
                  {/* Google Verified Card Header */}
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-brand-chocolate/8">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border shadow-2xs shrink-0 ${rev.color}`}
                      >
                        {rev.initial}
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-xs sm:text-sm text-brand-chocolate block truncate">
                          {rev.name}
                        </span>
                        <span className="text-[10px] text-brand-chocolate/60 flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 fill-emerald-100 shrink-0" />
                          <span>{rev.badge}</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 bg-brand-cream/60 px-2 py-1 rounded-lg border border-brand-chocolate/8">
                      <GoogleLogo className="w-3.5 h-3.5" />
                      <span className="text-[9.5px] font-bold text-brand-chocolate/70">Google</span>
                    </div>
                  </div>

                  {/* Stars + Date + Cake Tag */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex text-amber-500">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      ))}
                    </div>
                    <span className="text-[10px] font-medium text-brand-chocolate/50 font-body">
                      {rev.date}
                    </span>
                  </div>

                  {/* Cake Flavor Pill */}
                  <div>
                    <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brand-peach/40 text-brand-chocolate border border-brand-chocolate/10 font-body">
                      {rev.cake}
                    </span>
                  </div>

                  {/* Review Text */}
                  <p className="text-xs sm:text-sm text-brand-chocolate/85 italic leading-relaxed font-body">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                {/* Branch Location Footer */}
                <div className="pt-3 mt-3 border-t border-brand-chocolate/8 flex items-center justify-between text-xs font-body">
                  <span className="text-[10.5px] font-semibold text-brand-caramel flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{rev.location}</span>
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Verified 5.0 ★
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 6: ARTISAN PASTRIES & GOURMET SLICES
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10 gap-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block mb-1">
              Single Slices &amp; Celebration Packs
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate font-extrabold">
              Artisan Pastries &amp; Gourmet Slices
            </h2>
            <p className="text-xs sm:text-sm text-[#573E36] mt-1 font-body">
              Individual patisserie slices crafted fresh daily from 70% Belgian chocolate, New York cream cheese, and French fruit coulis.
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
            <Link
              href="/pastries"
              className="text-xs sm:text-sm font-bold text-[#301612] hover:text-brand-caramel flex items-center gap-1.5 group font-body px-3.5 py-1.5 rounded-full border border-brand-chocolate/15 bg-white hover:border-brand-caramel transition-all shadow-2xs"
            >
              <span>Explore All Pastries</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Pastries Product Track with Centered Navigation Buttons */}
        <div className="relative group/pstrack">
          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={() => scrollPastries('left')}
            aria-label="Previous Pastries"
            className="flex absolute left-0 sm:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => scrollPastries('right')}
            aria-label="Next Pastries"
            className="flex absolute right-0 sm:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={pastriesScrollRef}
            className="flex gap-3.5 sm:gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {dedicatedPastries.map((pastry: any) => (
              <div
                key={pastry._id}
                className="w-[230px] xs:w-[250px] sm:w-[260px] md:w-[220px] lg:w-[240px] shrink-0 snap-start"
              >
                <ProductCard product={pastry} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 7: BESPOKE CAKE STUDIO & CELEBRATION ATELIER ("Dream It. We Sculpt It.")
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#301612] via-[#240A07] to-[#1A0503] text-brand-cream border border-brand-caramel/25 p-6 sm:p-10 lg:p-12 shadow-2xl relative overflow-hidden">
          {/* Subtle Background Glow Accent */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-brand-caramel/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between pb-6 sm:pb-8 border-b border-brand-caramel/20 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-caramel/20 border border-brand-caramel/30 text-[10px] xs:text-[11px] uppercase font-bold text-brand-gold tracking-widest mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Bespoke Celebration Atelier</span>
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-white font-extrabold tracking-tight">
                Dream It. We Sculpt It.
              </h2>
              <p className="text-xs sm:text-sm text-brand-cream/80 mt-1.5 max-w-2xl font-body leading-relaxed">
                Have a unique theme for your wedding, engagement, or child&apos;s milestone birthday? Our master pastry chefs turn Pinterest boards, moodboards, and sketches into edible sculptures.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/custom-cakes"
                className="px-5 py-2.5 rounded-xl bg-brand-caramel text-white text-xs sm:text-sm font-bold hover:bg-brand-gold hover:text-brand-chocolate transition-all shadow-md flex items-center gap-2 group"
              >
                <span>Request Custom Quote</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="https://wa.me/919847960677?text=Hello%20Chef%27s%20Cake%20World%2C%20I%20would%20like%20to%20discuss%20a%20custom%20cake%20design."
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-brand-caramel/30 text-brand-cream text-xs sm:text-sm font-bold transition-all flex items-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-brand-gold" />
                <span>WhatsApp Chef</span>
              </a>
            </div>
          </div>

          {/* 3 Step Interactive Workflow Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 mt-8 relative z-10">
            <div className="p-5 sm:p-6 rounded-2xl bg-white/5 border border-brand-caramel/20 backdrop-blur-xs flex flex-col justify-between space-y-4 hover:border-brand-caramel/40 transition-colors">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-extrabold text-brand-gold tracking-widest">
                    STEP 01
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-brand-caramel/20 flex items-center justify-center text-brand-gold">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-heading text-lg font-bold text-white">
                  Share Your Inspiration
                </h3>
                <p className="text-xs text-brand-cream/70 font-body leading-relaxed">
                  Upload photos, color palettes, or theme references through our instant inquiry portal or send them to our WhatsApp concierge.
                </p>
              </div>
              <div className="pt-3 border-t border-white/10 text-[11px] font-semibold text-brand-gold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-caramel" />
                <span>2D Fondant &amp; 3D Sculptures</span>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-white/5 border border-brand-caramel/20 backdrop-blur-xs flex flex-col justify-between space-y-4 hover:border-brand-caramel/40 transition-colors">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-extrabold text-brand-gold tracking-widest">
                    STEP 02
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-brand-caramel/20 flex items-center justify-center text-brand-gold">
                    <Cake className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-heading text-lg font-bold text-white">
                  Curate Flavours &amp; Layers
                </h3>
                <p className="text-xs text-brand-cream/70 font-body leading-relaxed">
                  Select multi-tiered flavor combinations like Belgian Truffle paired with Lotus Biscoff, or 100% certified pure eggless recipes.
                </p>
              </div>
              <div className="pt-3 border-t border-white/10 text-[11px] font-semibold text-brand-gold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-caramel" />
                <span>Segregated Pure Veg Kitchen</span>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-white/5 border border-brand-caramel/20 backdrop-blur-xs flex flex-col justify-between space-y-4 hover:border-brand-caramel/40 transition-colors">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-extrabold text-brand-gold tracking-widest">
                    STEP 03
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-brand-caramel/20 flex items-center justify-center text-brand-gold">
                    <Truck className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-heading text-lg font-bold text-white">
                  Chilled Venue Delivery
                </h3>
                <p className="text-xs text-brand-cream/70 font-body leading-relaxed">
                  Dispatched in custom refrigerated vehicles with zero-tilt stabilizer boxes and on-site assembly for tiered wedding cakes.
                </p>
              </div>
              <div className="pt-3 border-t border-white/10 text-[11px] font-semibold text-brand-gold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-caramel" />
                <span>Zero-Tilt Guaranteed Transit</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 8: THE FOUR PILLARS OF DISTINCTION (Culinary Integrity)
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10 flex items-end justify-between gap-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block mb-1">
              Uncompromised Standards
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate font-extrabold">
              The Four Pillars of Distinction
            </h2>
          </div>

          <span className="hidden lg:inline text-xs text-brand-chocolate/65 font-body">
            Audited Culinary Integrity &bull; Since 2012
          </span>
        </div>

        {/* Four Pillars Carousel on Mobile / 4-Col Grid on Desktop with Left & Right Centered Buttons */}
        <div className="relative">
          {/* Left Arrow Button on Mobile (Centered on Left Edge in Middle Portion) */}
          <button
            type="button"
            onClick={() => scrollPillars('left')}
            aria-label="Previous Pillar"
            className="flex lg:hidden absolute left-0 xs:left-1 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button on Mobile (Centered on Right Edge in Middle Portion) */}
          <button
            type="button"
            onClick={() => scrollPillars('right')}
            aria-label="Next Pillar"
            className="flex lg:hidden absolute right-0 xs:right-1 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={pillarsScrollRef}
            className="flex lg:grid lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto lg:overflow-visible scroll-smooth pb-3 -mx-4 px-4 lg:mx-0 lg:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {[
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
            ].map((pillar) => (
              <div
                key={pillar.num}
                className="w-[260px] xs:w-[280px] sm:w-[320px] lg:w-auto shrink-0 lg:shrink snap-start p-6 rounded-2xl bg-white border border-brand-chocolate/10 shadow-[0_2px_12px_rgba(42,6,0,0.03)] hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <span className="text-xs font-heading font-bold text-brand-gold tracking-widest block">
                    PILLAR {pillar.num}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-brand-chocolate">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-brand-chocolate/75 font-body leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-brand-chocolate/8 text-[11px] font-semibold text-brand-caramel font-body">
                  {pillar.highlight}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 9: OUR 8 KERALA PATISSERIES (Boutique Network)
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10 flex items-end justify-between gap-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block mb-1">
              Store Network
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate font-extrabold">
              Visit Our 8 Kerala Patisseries
            </h2>
          </div>
          <span className="text-xs text-brand-chocolate/65 font-body hidden sm:inline">
            Same-day pickup &amp; delivery across 8 Kerala hubs
          </span>
        </div>

        {/* Horizontal Scrolling Track of Boutiques with Left & Right Centered Buttons */}
        <div className="relative group/btrack">
          {/* Left Arrow Button (Vertically Centered on Left Edge in Middle Portion) */}
          <button
            type="button"
            onClick={() => scrollBranches('left')}
            aria-label="Previous Boutique"
            className="flex absolute left-0 sm:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button (Vertically Centered on Right Edge in Middle Portion) */}
          <button
            type="button"
            onClick={() => scrollBranches('right')}
            aria-label="Next Boutique"
            className="flex absolute right-0 sm:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-all active:scale-90 cursor-pointer backdrop-blur-xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={branchesScrollRef}
            onMouseEnter={() => setIsBranchesPaused(true)}
            onMouseLeave={() => setIsBranchesPaused(false)}
            onTouchStart={() => setIsBranchesPaused(true)}
            onTouchEnd={() => setIsBranchesPaused(false)}
            className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {OFFICIAL_BRANCHES.map((b) => (
              <div
                key={b.branchCode}
                className="w-[270px] xs:w-[290px] sm:w-[310px] shrink-0 snap-start bg-white rounded-2xl p-3 sm:p-4 border border-brand-chocolate/10 shadow-[0_2px_12px_rgba(42,6,0,0.03)] hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
              >
                {/* Branch Boutique Image Portion */}
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-brand-chocolate/5 mb-3 group/img">
                  <img
                    src={b.image || '/story/ccstory23.jpg'}
                    alt={`${b.name} Boutique`}
                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full bg-brand-chocolate/90 text-brand-gold backdrop-blur-xs shadow-xs">
                    {b.branchCode.replace('CCW-', '')}
                  </span>
                  <span className="absolute bottom-2 left-2 flex items-center gap-1.5 text-[10px] font-semibold text-white drop-shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Kitchen &amp; Boutique Open</span>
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center bg-white rounded-3xl p-6 sm:p-10 border border-brand-chocolate/10 shadow-xs">
          <div className="lg:col-span-6 space-y-3">
            <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block">
              Multi-Branch Dispatch
            </span>
            <h2 className="font-heading text-xl sm:text-2xl lg:text-3xl text-brand-chocolate">
              Verify Express Delivery to Your Location
            </h2>
            <p className="text-xs sm:text-sm text-brand-chocolate/75 leading-relaxed font-body">
              All creations are baked fresh on the day of delivery at the Chef&apos;s Cake World branch closest to your venue.
              Enter your PIN code to see available delivery slots.
            </p>
          </div>

          <div className="lg:col-span-6">
            <PincodeCheckerModal />
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 9: BRAND MANIFESTO (Quiet Luxury Statement)
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white border border-brand-chocolate/10 p-8 sm:p-12 lg:p-16 text-center space-y-4 max-w-3xl mx-auto shadow-xs">
          <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block">
            The Philosophy
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl text-brand-chocolate">
            &ldquo;Celebrations deserve more than mass-produced cakes stored in cold storage for days.&rdquo;
          </h2>
          <p className="text-xs sm:text-sm text-brand-chocolate/75 leading-relaxed font-body pt-1">
            Chef&apos;s Cake World marries time-honored European confectionery craft with the joyous traditions of Kerala.
            Every layer is sculpted to order using authentic Belgian couverture, farm-fresh dairy, and zero artificial shortcuts.
          </p>
          <div className="pt-3">
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-caramel hover:text-brand-chocolate transition-colors font-body"
            >
              <span>Discover Our Story</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
