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
import { isProductAvailableAtBranch } from '@/lib/branchesData';
import { MASTER_PRODUCTS, applyAdminProductOverrides } from '@/lib/productsData';
import ProductCard from '@/components/products/ProductCard';
import PincodeCheckerModal from '@/components/common/PincodeCheckerModal';
import ActiveBranchBar from '@/components/common/ActiveBranchBar';
import { useBranch } from '@/context/BranchContext';
import HeroImageCarousel from '@/components/home/HeroImageCarousel';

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
  const { branches, selectedBranch, branchOnlyMode } = useBranch();
  const [categories, setCategories] = useState<any[]>([]);
  const [bestSellers, setBestSellers] = useState<any[]>(() => applyAdminProductOverrides(MASTER_PRODUCTS).filter((p) => p.itemType !== 'pastry').slice(0, 12));
  const [catalogRevision, setCatalogRevision] = useState(0);

  // Fetch initial live products from API
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.getCategories().catch(() => ({ categories: [] })),
          api.getProducts('limit=24').catch(() => ({ products: [] })),
        ]);
        if (catRes.categories && catRes.categories.length > 0) {
          setCategories(catRes.categories);
        }
        if (prodRes.products && prodRes.products.length > 0) {
          setBestSellers(applyAdminProductOverrides(prodRes.products));
        }
      } catch (err) {
        // Fallback remains active
      }
    };
    fetchHomeData();
    const onCatalogUpdate = () => setCatalogRevision((r) => r + 1);
    window.addEventListener('ccw:catalog-updated', onCatalogUpdate);
    window.addEventListener('ccw:store-inventory-updated', onCatalogUpdate);
    return () => {
      window.removeEventListener('ccw:catalog-updated', onCatalogUpdate);
      window.removeEventListener('ccw:store-inventory-updated', onCatalogUpdate);
    };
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
    void catalogRevision;
    const base = applyAdminProductOverrides(MASTER_PRODUCTS).filter((p) => p.itemType === 'pastry');
    const source = base.length > 0 ? base : pastriesAndSweets;
    if (branchOnlyMode && selectedBranch) {
      return source.filter((p) => isProductAvailableAtBranch(p, selectedBranch.branchCode));
    }
    return source;
  }, [branchOnlyMode, selectedBranch, catalogRevision]);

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

  // Category Carousel Auto-Scroll & Navigation
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const [isCategoriesPaused, setIsCategoriesPaused] = useState(false);

  const scrollCategory = (direction: 'left' | 'right') => {
    if (!categoryScrollRef.current) return;
    const clientWidth = categoryScrollRef.current.clientWidth;
    const scrollAmount = clientWidth < 640 ? clientWidth * 0.7 : 180;
    categoryScrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    if (isCategoriesPaused) return;

    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (categoryScrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = categoryScrollRef.current;
        if (scrollWidth <= clientWidth + 5) return;
        const step = clientWidth < 640 ? clientWidth * 0.7 : 180;
        if (scrollLeft + clientWidth >= scrollWidth - 15) {
          categoryScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          categoryScrollRef.current.scrollBy({ left: step, behavior: 'smooth' });
        }
      }
    }, 3800);

    return () => clearInterval(timer);
  }, [isCategoriesPaused]);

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
      image: '/Cakes/DSC_3157.JPG',
      blurb: 'Creamy baked cheesecakes with blueberry and biscoff toppings.',
    },
    {
      name: 'Premium Cake',
      slug: 'premium-cakes',
      image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
      blurb: 'Rich Belgian chocolate, hazelnut, and special celebration cakes.',
    },
    {
      name: 'Chocolate Truffle',
      slug: 'chocolate-cakes',
      image: '/Cakes/DSC_3142.JPG',
      blurb: '70% Callebaut dark ganache and Belgian chocolate truffle classics.',
    },
    {
      name: 'Red Velvet',
      slug: 'red-velvet-cakes',
      image: '/Cakes/DSC_3121.JPG',
      blurb: 'Soft crimson velvet sponge with whipped cream cheese frosting.',
    },
    {
      name: 'Butterscotch & Nuts',
      slug: 'butterscotch-cakes',
      image: '/Cakes/DSC_3105.JPG',
      blurb: 'Crunchy golden butterscotch praline and roasted cashew cakes.',
    },
    {
      name: 'White & Black Forest',
      slug: 'forest-cakes',
      image: '/Cakes/DSC_3167.JPG',
      blurb: 'Creamy chocolate shavings and juicy red cherry layer cakes.',
    },
    {
      name: 'Birthday Cakes',
      slug: 'birthday-cakes',
      image: '/Cakes/DSC_3130.JPG',
      blurb: 'Colorful rainbow swirls and celebratory cakes baked fresh daily.',
    },
    {
      name: '100% Pure Eggless',
      slug: 'eggless-cakes',
      image: '/Cakes/DSC_3133.JPG',
      blurb: 'Pure vegetarian cakes crafted in our segregated eggless ovens.',
    },
    {
      name: 'Wedding & Tier Cakes',
      slug: 'wedding-cakes',
      image: '/Cakes/DSC_3147.JPG',
      blurb: 'Custom tiered masterpieces and anniversary floral centerpieces.',
    },
    {
      name: 'Fresh Pastries',
      slug: 'pastries',
      image: '/Pastries/DSC_3185.JPG',
      blurb: 'Handcrafted truffle, red velvet, and white forest individual slices.',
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
      images: ['/Cakes/DSC_3142.JPG'],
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
      images: ['/Cakes/DSC_3121.JPG'],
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
      images: ['/Cakes/DSC_3157.JPG'],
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
      images: ['/Cakes/DSC_3111.JPG'],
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
      images: ['/Cakes/DSC_3124.JPG'],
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
      images: ['/Cakes/DSC_3167.JPG'],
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
      images: ['/Cakes/DSC_3124.JPG'],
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
      images: ['/Cakes/DSC_3142.JPG'],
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
      images: ['/Cakes/DSC_3176.JPG'],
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
      images: ['/Cakes/DSC_3105.JPG'],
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
      images: ['/Cakes/DSC_3138.JPG'],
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
      images: ['/Cakes/DSC_3121.JPG'],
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
      images: ['/Cakes/DSC_3107.JPG'],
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
      images: ['/Cakes/DSC_3121.JPG'],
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
      images: ['/Cakes/DSC_3176.JPG'],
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
      images: ['/Cakes/DSC_3111.JPG'],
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
      images: ['/Cakes/DSC_3167.JPG'],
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
      images: ['/Cakes/DSC_3147.JPG'],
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

  const activeProducts = useMemo(() => {
    void catalogRevision;
    const merged = applyAdminProductOverrides(displayBestSellers);
    if (branchOnlyMode && selectedBranch) {
      return merged.filter((p) => isProductAvailableAtBranch(p, selectedBranch.branchCode));
    }
    return merged;
  }, [displayBestSellers, branchOnlyMode, selectedBranch, catalogRevision]);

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

        {/* Editorial Category Auto-Scrolling Carousel Track */}
        <div className="relative group/ctrack">
          {/* Left Arrow Button (tablet/desktop only) */}
          <button
            type="button"
            onClick={() => scrollCategory('left')}
            aria-label="Previous Category"
            className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => scrollCategory('right')}
            aria-label="Next Category"
            className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 text-brand-chocolate hover:bg-brand-chocolate hover:text-brand-gold shadow-lg border border-brand-chocolate/20 items-center justify-center transition-colors active:scale-90 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            ref={categoryScrollRef}
            onMouseEnter={() => setIsCategoriesPaused(true)}
            onMouseLeave={() => setIsCategoriesPaused(false)}
            onTouchStart={() => setIsCategoriesPaused(true)}
            onTouchEnd={() => setIsCategoriesPaused(false)}
            className="flex gap-3.5 sm:gap-5 lg:gap-6 overflow-x-auto scroll-smooth no-scrollbar scrollbar-none snap-x snap-mandatory pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {displayCategories.map((cat: any) => (
              <Link
                key={cat.slug}
                href={`/cakes?category=${cat.slug}`}
                className="group flex flex-col shrink-0 snap-start w-[112px] xs:w-[120px] mob-lg:w-[128px] sm:w-[140px] md:w-[152px] lg:w-[164px] transition-transform duration-500 hover:-translate-y-1.5 select-none"
              >
                {/* Pure, Clean Cake Photography Frame */}
                <div className="relative aspect-square w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#FAF6F0] shadow-sm group-hover:shadow-lg transition-all duration-500 border border-amber-900/10">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out block"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                {/* All Writings Strictly Under the Picture */}
                <div className="pt-2 space-y-0.5 text-left">
                  <h3 className="font-heading font-black text-xs sm:text-sm text-[#260A05] group-hover:text-[#853205] transition-colors line-clamp-1 leading-snug">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-[#853205] font-bold group-hover:text-brand-chocolate inline-flex items-center gap-1 transition-colors">
                    <span>View Cakes</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 4: THE SIGNATURE EDIT (Interactive Master Showcase)
          Replaces 6 repetitive carousels with an interactive luxury switcher
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-5 sm:mb-8 pb-3 border-b border-brand-chocolate/10">
          <span className="text-[10px] xs:text-[11px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-1">
            Most Ordered
          </span>
          <h2 className="font-heading text-[clamp(1.375rem,3vw,2.25rem)] text-brand-chocolate font-extrabold leading-tight">
            Customer Favorites
          </h2>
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
                className="w-[170px] xs:w-[190px] mob-lg:w-[210px] sm:w-[225px] md:w-[240px] lg:w-[250px] shrink-0 snap-start"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>

        {/* Centered Explore More Cakes Button */}
        <div className="mt-7 sm:mt-8 flex justify-center">
          <Link
            href="/cakes?type=cake"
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
              What Kerala Celebrants Say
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
            className="flex gap-4 sm:gap-5 lg:gap-6 overflow-x-auto scroll-smooth pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 scroll-pl-4 sm:scroll-pl-0 no-scrollbar scrollbar-none snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {customerReviews.map((rev) => (
              <article
                key={rev.id}
                className="w-[82vw] max-w-[330px] sm:w-[340px] lg:w-[365px] sm:max-w-none shrink-0 snap-start p-5 sm:p-6 rounded-2xl bg-white border border-brand-chocolate/10 shadow-[0_4px_16px_rgba(42,6,0,0.04)] flex flex-col justify-between gap-4 hover:border-brand-caramel/40 transition-colors"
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                className="w-[170px] xs:w-[190px] mob-lg:w-[210px] sm:w-[225px] md:w-[240px] lg:w-[250px] shrink-0 snap-start"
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
                : `Visit Our ${branches.length} Kerala Cake Shops`}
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
                  {b.imageZoomOut && (
                    <img
                      src={b.image || '/story/ccstory23.jpg'}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-45 pointer-events-none"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <img
                    src={b.image || '/story/ccstory23.jpg'}
                    alt={`${b.name} Boutique`}
                    className={`relative z-[1] w-full h-full transition-transform duration-500 ease-out ${
                      b.imageZoomOut
                        ? 'object-contain group-hover/img:scale-[1.03]'
                        : 'object-cover group-hover/img:scale-105'
                    }`}
                    loading="lazy"
                    decoding="async"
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
            &ldquo;Special occasions deserve freshly baked cakes, never stored in a freezer for days.&rdquo;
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
