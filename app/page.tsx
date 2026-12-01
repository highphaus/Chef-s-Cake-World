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
import { OFFICIAL_BRANCHES, isProductAvailableAtBranch } from '@/lib/branchesData';
import { MASTER_PRODUCTS } from '@/lib/productsData';
import ProductCard from '@/components/products/ProductCard';
import PincodeCheckerModal from '@/components/common/PincodeCheckerModal';
import ActiveBranchBar from '@/components/common/ActiveBranchBar';
import { useBranch } from '@/context/BranchContext';
import HeroImageCarousel from '@/components/home/HeroImageCarousel';
import FourPillars from '@/components/common/FourPillars';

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

export default function HomePage() {
  const { selectedBranch, branchOnlyMode } = useBranch();
  const [categories, setCategories] = useState<any[]>([]);
  const [bestSellers, setBestSellers] = useState<any[]>([]);
  const [activeCategoryTab, setActiveCategoryTab] = useState<'all' | 'fresh-cream' | 'fruit' | 'cheesecake' | 'premium'>('all');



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

  // Dedicated Pastry Items from Master Products (scoped to nearest branch if active)
  const dedicatedPastries = useMemo(() => {
    const base = MASTER_PRODUCTS.filter((p) => p.itemType === 'pastry');
    const source = base.length > 0 ? base : pastriesAndSweets;
    if (branchOnlyMode && selectedBranch) {
      return source.filter((p) => isProductAvailableAtBranch(p, selectedBranch.branchCode));
    }
    return source;
  }, [branchOnlyMode, selectedBranch]);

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
      if (typeof document !== 'undefined' && document.hidden) return;
      if (branchesScrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = branchesScrollRef.current;
        const step = clientWidth < 640 ? clientWidth * 0.85 : 340;
        if (scrollLeft + clientWidth >= scrollWidth - 15) {
          branchesScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          branchesScrollRef.current.scrollBy({ left: step, behavior: 'smooth' });
        }
      }
    }, 5000);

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
      if (typeof document !== 'undefined' && document.hidden) return;
      if (reviewsScrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = reviewsScrollRef.current;
        const step = clientWidth < 640 ? clientWidth * 0.85 : 360;
        if (scrollLeft + clientWidth >= scrollWidth - 15) {
          reviewsScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          reviewsScrollRef.current.scrollBy({ left: step, behavior: 'smooth' });
        }
      }
    }, 5500);

    return () => clearInterval(timer);
  }, [isReviewsPaused]);

  // Master Categories
  // Primary Website Categories
  const DEFAULT_CATEGORIES = [
    {
      name: 'Fresh Cream Cake',
      slug: 'fresh-cream-cakes',
      image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
      blurb: 'Light sponge layered with fresh whipped dairy cream.',
    },
    {
      name: 'Fruit Cake',
      slug: 'fruit-cakes',
      image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
      blurb: 'Fresh seasonal fruit and berry cakes with smooth light cream.',
    },
    {
      name: 'CheeseCake',
      slug: 'cheesecakes',
      image: '/Cakes/38499c1ae99d95bfe134d660e4c5d6ea.jpg',
      blurb: 'Creamy baked cheesecakes with blueberry and biscoff toppings.',
    },
    {
      name: 'Premium Cake',
      slug: 'premium-cakes',
      image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
      blurb: 'Rich Belgian chocolate, hazelnut, and special celebration cakes.',
    },
  ];

  const displayCategories = DEFAULT_CATEGORIES;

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
      name: 'Belgian Chocolate Truffle Pastry',
      slug: 'signature-belgian-chocolate-truffle-pastry',
      description: 'Moist dark chocolate sponge layered with smooth Belgian chocolate cream and rich cocoa glaze.',
      basePrice: 129,
      images: ['/Pastries/DSC_3185.JPG'],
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
      description: 'Soft red velvet and vanilla sponge layered with fresh whipped cream cheese and marbled glaze.',
      basePrice: 139,
      images: ['/Pastries/DSC_3183.JPG'],
      availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
      availableFlavours: ['Cream Cheese'],
      averageRating: 4.89,
      reviewCount: 145,
      isBestSeller: true,
      egglessAvailable: true,
    },
    {
      _id: 'sweet-1',
      name: 'White Forest Cherry Pastry',
      slug: 'white-forest-cherry-pastry',
      description: 'Light vanilla sponge layered with whipped dairy cream, white chocolate flakes, and a red cherry on top.',
      basePrice: 119,
      images: ['/Pastries/DSC_3168.JPG'],
      availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
      availableFlavours: ['Classic White Forest'],
      averageRating: 4.92,
      reviewCount: 96,
      isBestSeller: true,
      egglessAvailable: true,
    }
  ];

  const freshCreamCakes = useMemo(
    () =>
      MASTER_PRODUCTS.filter(
        (p) =>
          p.itemType === 'cake' &&
          (p.category?.slug === 'fresh-cream-cakes' ||
            p.category?.slug === 'birthday-cakes' ||
            p.name.toLowerCase().includes('cream') ||
            p.name.toLowerCase().includes('black forest') ||
            p.name.toLowerCase().includes('white forest'))
      ),
    []
  );

  const fruitCakesList = useMemo(
    () =>
      MASTER_PRODUCTS.filter(
        (p) =>
          p.category?.slug === 'fruit-cakes' ||
          p.name.toLowerCase().includes('fruit') ||
          p.name.toLowerCase().includes('mango') ||
          p.name.toLowerCase().includes('berry')
      ),
    []
  );

  const cheeseCakesList = useMemo(
    () =>
      MASTER_PRODUCTS.filter(
        (p) =>
          p.category?.slug === 'cheesecakes' ||
          p.name.toLowerCase().includes('cheesecake') ||
          p.name.toLowerCase().includes('cream cheese') ||
          p.name.toLowerCase().includes('biscoff')
      ),
    []
  );

  const premiumCakesList = useMemo(
    () =>
      MASTER_PRODUCTS.filter(
        (p) =>
          p.itemType === 'cake' &&
          (p.category?.slug === 'premium-cakes' ||
            p.category?.slug === 'chocolate-cakes' ||
            p.category?.slug === 'wedding-cakes' ||
            p.basePrice >= 799)
      ),
    []
  );

  // Dynamic filter products by active tab
  const getTabProducts = () => {
    switch (activeCategoryTab) {
      case 'fresh-cream':
        return freshCreamCakes.length > 0 ? freshCreamCakes : displayBestSellers;
      case 'fruit':
        return fruitCakesList.length > 0 ? fruitCakesList : displayBestSellers;
      case 'cheesecake':
        return cheeseCakesList.length > 0 ? cheeseCakesList : displayBestSellers;
      case 'premium':
        return premiumCakesList.length > 0 ? premiumCakesList : displayBestSellers;
      case 'all':
      default:
        return displayBestSellers;
    }
  };

  const rawActiveProducts = getTabProducts();
  const activeProducts = useMemo(() => {
    if (branchOnlyMode && selectedBranch) {
      return rawActiveProducts.filter((p) => isProductAvailableAtBranch(p, selectedBranch.branchCode));
    }
    return rawActiveProducts;
  }, [rawActiveProducts, branchOnlyMode, selectedBranch]);

  const visibleBranches = useMemo(() => {
    if (branchOnlyMode && selectedBranch) {
      return OFFICIAL_BRANCHES.filter((b) => b.branchCode === selectedBranch.branchCode);
    }
    return OFFICIAL_BRANCHES;
  }, [branchOnlyMode, selectedBranch]);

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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-5 sm:mb-8 pb-3 border-b border-brand-chocolate/10 gap-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-black text-[#853205] tracking-[0.2em] block mb-1">
              Cake Menu
            </span>
            <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-black tracking-tight leading-tight">
              Browse By Category
            </h2>
          </div>

          <Link
            href="/categories"
            className="text-xs sm:text-sm font-bold text-[#301612] hover:text-brand-caramel flex items-center gap-1.5 group font-body px-4 py-2 min-h-[40px] rounded-full border border-brand-chocolate/15 bg-white hover:border-brand-caramel transition-all shadow-xs shrink-0 self-start sm:self-auto"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Editorial Category Track: Smooth horizontal scroll on mobile, balanced grid on tablet/desktop */}
        <div className="flex gap-3.5 sm:gap-5 lg:gap-7 overflow-x-auto no-scrollbar scrollbar-none snap-x snap-mandatory pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
          {displayCategories.map((cat: any) => (
            <Link
              key={cat.slug}
              href={`/cakes?category=${cat.slug}`}
              className="group flex flex-col shrink-0 snap-start w-[172px] xs:w-[192px] mob-lg:w-[215px] sm:w-auto transition-transform duration-500 hover:-translate-y-1.5 select-none"
            >
              {/* Pure, Clean Cake Photography Frame */}
              <div className="relative aspect-[4/5] sm:aspect-[3/4] w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-[#FAF6F0] shadow-sm group-hover:shadow-xl transition-all duration-500 border border-amber-900/10">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out block"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              {/* All Writings Strictly Under the Picture */}
              <div className="pt-2.5 sm:pt-3 space-y-0.5 sm:space-y-1 text-left">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[#853205] block">
                  Freshly Made
                </span>
                <h3 className="font-heading font-black text-sm sm:text-base text-[#260A05] group-hover:text-[#853205] transition-colors line-clamp-1 leading-snug">
                  {cat.name}
                </h3>
                <span className="text-xs text-[#853205] font-bold group-hover:text-brand-chocolate inline-flex items-center gap-1 transition-colors">
                  <span>View Cakes</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 3: THE FOUR PILLARS OF DISTINCTION (Culinary Integrity)
          Placed under the Category section
      ────────────────────────────────────────────────────────────── */}
      <FourPillars />

      {/* ─────────────────────────────────────────────────────────────
          SECTION 4: THE SIGNATURE EDIT (Interactive Master Showcase)
          Replaces 6 repetitive carousels with an interactive luxury switcher
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-5 sm:mb-8 gap-3 sm:gap-4 pb-3 border-b border-brand-chocolate/10">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
              Most Ordered
            </span>
            <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
              Customer Favorites
            </h2>
          </div>

          {/* Interactive Category Filter Tabs (Clean Simple Pill Switcher) */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5">
            {[
              { id: 'all', label: 'All Cakes' },
              { id: 'fresh-cream', label: 'Fresh Cream Cake' },
              { id: 'fruit', label: 'Fruit Cake' },
              { id: 'cheesecake', label: 'CheeseCake' },
              { id: 'premium', label: 'Premium Cake' },
            ].map((tab) => {
              const isSelected = activeCategoryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategoryTab(tab.id as any)}
                  className={`btn font-body font-semibold px-3.5 sm:px-4 py-1.5 min-h-[36px] rounded-full text-xs transition-all whitespace-nowrap cursor-pointer ${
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

        {/* Product Carousel Track: Horizontal mobile cards + tablet/desktop square grid track */}
        <div className="relative group/ptrack">
          {/* Left Arrow Button (tablet/desktop only so touch mobile has full unobstructed swipe cards) */}
          <button
            type="button"
            onClick={() => scrollProducts('left')}
            aria-label="Previous Products"
            className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => scrollProducts('right')}
            aria-label="Next Products"
            className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={productScrollRef}
            className="flex gap-3 sm:gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {activeProducts.map((product: any) => (
              <div
                key={product._id}
                className="w-[285px] xs:w-[315px] mob-lg:w-[345px] sm:w-[225px] md:w-[240px] lg:w-[250px] shrink-0 snap-start"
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
              activeCategoryTab === 'fresh-cream'
                ? '/cakes?category=fresh-cream-cakes'
                : activeCategoryTab === 'fruit'
                ? '/cakes?category=fruit-cakes'
                : activeCategoryTab === 'cheesecake'
                ? '/cakes?category=cheesecakes'
                : activeCategoryTab === 'premium'
                ? '/cakes?category=premium-cakes'
                : '/cakes'
            }
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white font-bold text-xs sm:text-sm transition-all shadow-md group"
          >
            <span>Explore More</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>


      {/* ─────────────────────────────────────────────────────────────
          SECTION 6: CLIENT TESTIMONIALS (Google Reviews Integration)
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
            <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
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

        {/* Scrolling Review Quotes */}
        <div className="relative group/rtrack">
          {/* Left Arrow Button (tablet/desktop only) */}
          <button
            type="button"
            onClick={() => scrollReviews('left')}
            aria-label="Previous Review"
            className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => scrollReviews('right')}
            aria-label="Next Review"
            className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={reviewsScrollRef}
            onMouseEnter={() => setIsReviewsPaused(true)}
            onMouseLeave={() => setIsReviewsPaused(false)}
            onTouchStart={() => setIsReviewsPaused(true)}
            onTouchEnd={() => setIsReviewsPaused(false)}
            className="flex gap-3.5 sm:gap-5 overflow-x-auto scroll-smooth pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {customerReviews.map((rev) => (
              <div
                key={rev.id}
                className="w-[275px] xs:w-[305px] sm:w-[350px] shrink-0 snap-start p-4 xs:p-5 sm:p-6 rounded-2xl bg-white border border-brand-chocolate/10 shadow-[0_4px_16px_rgba(42,6,0,0.04)] flex flex-col justify-between hover:border-brand-caramel/40 transition-colors"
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

          <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
            <Link
              href="/pastries"
              className="text-xs sm:text-sm font-bold text-[#301612] hover:text-brand-caramel flex items-center gap-1.5 group font-body px-3.5 py-2 min-h-[40px] rounded-full border border-brand-chocolate/15 bg-white hover:border-brand-caramel transition-all shadow-2xs"
            >
              <span>View All Pastries</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Pastries Product Track */}
        <div className="relative group/pstrack">
          {/* Left Arrow Button (tablet/desktop only) */}
          <button
            type="button"
            onClick={() => scrollPastries('left')}
            aria-label="Previous Pastries"
            className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => scrollPastries('right')}
            aria-label="Next Pastries"
            className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={pastriesScrollRef}
            className="flex gap-3 sm:gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {dedicatedPastries.map((pastry: any) => (
              <div
                key={pastry._id}
                className="w-[285px] xs:w-[315px] mob-lg:w-[345px] sm:w-[225px] md:w-[240px] lg:w-[250px] shrink-0 snap-start"
              >
                <ProductCard product={pastry} />
              </div>
            ))}
          </div>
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
          SECTION 9: OUR KERALA PATISSERIES (Boutique Network)
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-8 pb-3 border-b border-brand-chocolate/10 flex items-end justify-between gap-3">
          <div>
            <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
              {branchOnlyMode && selectedBranch ? 'Your Nearest Shop' : 'Our Shops'}
            </span>
            <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
              {branchOnlyMode && selectedBranch
                ? selectedBranch.name
                : `Visit Our ${OFFICIAL_BRANCHES.length} Kerala Cake Shops`}
            </h2>
          </div>
          <span className="text-xs text-brand-chocolate/65 font-body hidden sm:inline shrink-0">
            {branchOnlyMode && selectedBranch
              ? 'Same-day pickup & express delivery from your selected shop'
              : `Same-day pickup & delivery across ${OFFICIAL_BRANCHES.length} locations`}
          </span>
        </div>

        {/* Horizontal Scrolling Track of Shops */}
        <div className="relative group/btrack">
          {/* Left Arrow Button (tablet/desktop only) */}
          {visibleBranches.length > 1 && (
            <button
              type="button"
              onClick={() => scrollBranches('left')}
              aria-label="Previous Boutique"
              className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {/* Right Arrow Button */}
          {visibleBranches.length > 1 && (
            <button
              type="button"
              onClick={() => scrollBranches('right')}
              aria-label="Next Boutique"
              className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          <div
            ref={branchesScrollRef}
            onMouseEnter={() => setIsBranchesPaused(true)}
            onMouseLeave={() => setIsBranchesPaused(false)}
            onTouchStart={() => setIsBranchesPaused(true)}
            onTouchEnd={() => setIsBranchesPaused(false)}
            className="flex gap-3.5 sm:gap-5 overflow-x-auto scroll-smooth pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {visibleBranches.map((b) => (
              <div
                key={b.branchCode}
                className="w-[265px] xs:w-[285px] sm:w-[305px] shrink-0 snap-start bg-white rounded-2xl p-3 sm:p-4 border border-brand-chocolate/10 shadow-[0_2px_12px_rgba(42,6,0,0.03)] hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden"
              >
                {/* Branch Boutique Image Portion */}
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-brand-chocolate/5 mb-3 group/img">
                  <img
                    src={b.image || '/story/ccstory23.jpg'}
                    alt={`${b.name} Boutique`}
                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full bg-brand-chocolate/95 text-brand-gold shadow-xs">
                    {b.branchCode.replace('CCW-', '')}
                  </span>
                  <span className="absolute bottom-2 left-2 flex items-center gap-1.5 text-[10px] font-semibold text-white drop-shadow-sm">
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white border border-brand-chocolate/10 p-5 xs:p-7 sm:p-12 lg:p-16 text-center space-y-3.5 sm:space-y-4 max-w-3xl mx-auto shadow-xs">
          <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block">
            Our Promise
          </span>
          <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate leading-snug">
            &ldquo;Special occasions deserve freshly baked cakes — never stored in a freezer for days.&rdquo;
          </h2>
          <p className="text-xs sm:text-sm text-brand-chocolate/75 leading-relaxed font-body pt-1">
            At Chef&apos;s Cake World, we combine proven baking craft with Kerala&apos;s warm celebrations.
            Every cake is baked fresh to order with real Belgian chocolate, fresh farm dairy, and zero shortcuts.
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
