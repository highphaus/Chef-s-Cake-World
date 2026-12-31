'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  Star,
  ShoppingBag,
  Sparkles,
  Truck,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Share2,
  Heart,
  Plus,
  Minus,
  Info,
  Eye,
  Layers,
  Cake,
  CakeSlice
} from 'lucide-react';
import { api } from '@/lib/api';
import { findNearestBranchByPincode } from '@/lib/branchesData';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/products/ProductCard';
import { normalizeLocalAssetPath } from '@/lib/imageUtils';
import {
  MASTER_PRODUCTS,
  findMasterProduct,
  getPriceForWeight,
  getServingForWeight,
} from '@/lib/productsData';

const ProductReviewsSection = dynamic(
  () => import('@/components/products/ProductReviewsSection'),
  { ssr: false }
);

interface ProductDetailPageProps {
  params?: {
    slug?: string;
  };
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const routeParams = useParams();
  const rawParamSlug = params?.slug || routeParams?.slug;
  const slugStr = Array.isArray(rawParamSlug) ? rawParamSlug[0] : (rawParamSlug ? String(rawParamSlug) : '');
  const cleanSlug = slugStr ? decodeURIComponent(slugStr).trim() : '';

  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();

  // Instantly resolve initial product from local master repository with zero network delay
  const initialResolved = cleanSlug ? findMasterProduct(cleanSlug) : MASTER_PRODUCTS[0];

  const [product, setProduct] = useState<any>(initialResolved);
  const [relatedProducts, setRelatedProducts] = useState<any[]>(() => {
    const sameCat = MASTER_PRODUCTS.filter(
      (p) => p.slug !== initialResolved.slug && p.category?.slug === initialResolved.category?.slug
    );
    const pool = sameCat.length >= 4 ? sameCat : MASTER_PRODUCTS.filter((p) => p.slug !== initialResolved.slug);
    return pool.slice(0, 4);
  });
  const [selectedImage, setSelectedImage] = useState<string>(initialResolved.images?.[0] || '');
  const [loading, setLoading] = useState(false);

  // Customization State initialized with the product defaults
  const [selectedWeight, setSelectedWeight] = useState<string>(
    initialResolved.availableWeights?.[0] || '500g'
  );
  const [selectedFlavour, setSelectedFlavour] = useState<string>(
    initialResolved.availableFlavours?.[0] || 'Original'
  );
  const initialIsPlum =
    initialResolved.category?.slug === 'plum-cakes' ||
    Boolean(initialResolved.category?.name?.toLowerCase().includes('plum'));
  const initialIsDedicatedEggless =
    initialResolved.category?.slug === 'eggless-cakes' ||
    initialResolved.eggOptionAvailable === false;
  const [isEggless, setIsEggless] = useState<boolean>(
    !initialIsPlum && Boolean(initialResolved.egglessAvailable) && initialIsDedicatedEggless
  );
  const [customMessage, setCustomMessage] = useState('');
  const [showPlaquePreview, setShowPlaquePreview] = useState(true);
  const [showAnatomy, setShowAnatomy] = useState(false);
  const [candlesCount, setCandlesCount] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Delivery Availability State
  const [pincode, setPincode] = useState('');
  const [pincodeChecking, setPincodeChecking] = useState(false);
  const [pincodeResult, setPincodeResult] = useState<any>(null);
  const [pincodeError, setPincodeError] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState('02:00 PM - 05:00 PM (Afternoon)');

  useEffect(() => {
    if (!cleanSlug) return;
    const requestedEgglessQuery =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('eggless') === 'true';

    // 1. Immediately ensure local match is in place
    const matched = findMasterProduct(cleanSlug);
    if (matched) {
      const matchedIsPlum =
        matched.category?.slug === 'plum-cakes' ||
        Boolean(matched.category?.name?.toLowerCase().includes('plum'));
      const matchedIsDedicatedEggless =
        matched.category?.slug === 'eggless-cakes' || matched.eggOptionAvailable === false;
      setProduct(matched);
      setSelectedImage(matched.images?.[0] || '');
      setSelectedWeight(matched.availableWeights?.[0] || '500g');
      setSelectedFlavour(matched.availableFlavours?.[0] || 'Original');
      setIsEggless(
        !matchedIsPlum &&
          Boolean(matched.egglessAvailable) &&
          (matchedIsDedicatedEggless || requestedEgglessQuery)
      );
      const sameCat = MASTER_PRODUCTS.filter(
        (p) => p.slug !== matched.slug && p.category?.slug === matched.category?.slug
      );
      const pool = sameCat.length >= 4 ? sameCat : MASTER_PRODUCTS.filter((p) => p.slug !== matched.slug);
      setRelatedProducts(pool.slice(0, 4));
    }

    // 2. Query live API in background if online, preserving catalog Eggless rules & separate prices
    const fetchLiveProduct = async () => {
      try {
        const res = await api.getProductBySlug(cleanSlug);
        if (res && res.success && res.product) {
          const isPlumApi =
            res.product.category?.slug === 'plum-cakes' ||
            Boolean(res.product.category?.name?.toLowerCase().includes('plum'));
          const mergedProduct = {
            ...res.product,
            images:
              Array.isArray(res.product.images) && res.product.images.length > 0
                ? res.product.images
                : matched?.images || [],
            ...(matched
              ? {
                  egglessAvailable: matched.egglessAvailable,
                  eggOptionAvailable: matched.eggOptionAvailable,
                  ...(matched.egglessWeightPrices
                    ? {
                        egglessBasePrice: matched.egglessBasePrice,
                        egglessWeightPrices: matched.egglessWeightPrices,
                      }
                    : {}),
                }
              : {}),
            ...(isPlumApi ? { egglessAvailable: false, eggOptionAvailable: true } : {}),
          };
          const mergedIsDedicatedEggless =
            mergedProduct.category?.slug === 'eggless-cakes' ||
            mergedProduct.eggOptionAvailable === false;
          setProduct(mergedProduct);
          if (mergedProduct.images?.[0]) setSelectedImage(mergedProduct.images[0]);
          if (mergedProduct.availableWeights?.[0]) setSelectedWeight(mergedProduct.availableWeights[0]);
          if (mergedProduct.availableFlavours?.[0]) setSelectedFlavour(mergedProduct.availableFlavours[0]);
          if (isPlumApi || mergedProduct.egglessAvailable === false) {
            setIsEggless(false);
          } else if (mergedProduct.egglessAvailable) {
            setIsEggless(mergedIsDedicatedEggless || requestedEgglessQuery);
          }
          if (res.relatedProducts && res.relatedProducts.length > 0) {
            setRelatedProducts(res.relatedProducts);
          }
        }
      } catch (err) {
        // Backend offline or timeout: local master fallback remains active
      }
    };

    fetchLiveProduct();
  }, [cleanSlug]);

  // Dynamic price calculation based on chosen weight, dietary choice, & Excel weightPrices map
  const calculateCurrentPrice = () => {
    return getPriceForWeight(product, selectedWeight, undefined, isEggless);
  };

  const handlePincodeCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pincode.replace(/\D/g, '').trim();
    if (!cleanPin || cleanPin.length !== 6) {
      setPincodeError('Please enter a valid 6-digit PIN code');
      return;
    }
    setPincodeError('');
    setPincodeChecking(true);
    setPincodeResult(null);

    const localMatch = findNearestBranchByPincode(cleanPin);
    if (localMatch) {
      setPincodeResult({
        isServiceable: localMatch.isDirectServiceable,
        branch: localMatch.branch,
        deliveryFee: localMatch.deliveryFee,
        estimatedDeliveryHours: localMatch.estimatedDeliveryHours,
        message: localMatch.message,
      });
    }

    try {
      const res = await api.checkPincode(cleanPin);
      if (res && res.success) {
        setPincodeResult(res);
      }
    } catch {
      if (!localMatch) {
        setPincodeError('Could not verify PIN code at the moment.');
      }
    } finally {
      setPincodeChecking(false);
    }
  };

  const handleAddToCart = async (openDrawer = true) => {
    if (!product) return;
    setIsAdding(true);
    try {
      const pastryItem = product.itemType === 'pastry' || product.category?.slug === 'pastries';
      const isPlumProduct =
        product.category?.slug === 'plum-cakes' ||
        Boolean(product.category?.name?.toLowerCase().includes('plum')) ||
        product.egglessAvailable === false;
      await addToCart(
        {
          productId: product._id,
          productName: product.name,
          productImage: selectedImage || product.images?.[0] || '',
          productSlug: product.slug || cleanSlug,
          selectedWeight,
          selectedFlavour,
          isEggless: isPlumProduct ? false : isEggless,
          customMessage: pastryItem ? '' : customMessage.trim(),
          candlesCount: pastryItem ? 0 : candlesCount,
          unitPrice: calculateCurrentPrice(),
          quantity,
        },
        openDrawer
      );
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart(false);
    setIsCartOpen(false);
    router.push('/checkout');
  };

  if (loading) {
    const resolvedProductImage = normalizeLocalAssetPath(selectedImage || product?.images?.[0] || '');

  return (
      <div className="py-28 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="font-heading text-lg text-brand-chocolate">Preparing artisan cake details...</p>
      </div>
    );
  }

  if (!product) {
    const resolvedProductImage = normalizeLocalAssetPath(selectedImage || product?.images?.[0] || '');

  return (
      <div className="max-w-md mx-auto py-24 text-center px-4 space-y-4">
        <h2 className="font-heading text-2xl text-brand-chocolate">Cake Not Found</h2>
        <p className="text-sm text-brand-chocolate/70">
          The requested creation may have retired from our seasonal rotation.
        </p>
        <Link
          href="/cakes"
          className="inline-block px-6 py-2.5 rounded-full bg-brand-chocolate text-brand-gold font-bold text-sm"
        >
          Browse All Cakes
        </Link>
      </div>
    );
  }

  const unitPrice = calculateCurrentPrice();
  const totalPrice = unitPrice * quantity;
  const isPastry = product.itemType === 'pastry' || product.category?.slug === 'pastries';

  const resolvedProductImage = normalizeLocalAssetPath(selectedImage || product?.images?.[0] || '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10 sm:space-y-16">
      {/* Breadcrumbs */}
      <nav className="text-xs text-brand-chocolate/60 flex items-center gap-2">
        <Link href="/" className="hover:text-brand-caramel">Home</Link>
        <span>&bull;</span>
        <Link href="/cakes" className="hover:text-brand-caramel">Cakes</Link>
        <span>&bull;</span>
        <span className="text-brand-chocolate font-bold truncate">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left: Gallery (if present) or Clean Product Specification Card (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {resolvedProductImage ? (
            <div className="aspect-square rounded-3xl overflow-hidden bg-brand-cream/40 border border-brand-chocolate/10 shadow-cake-soft relative group">
              {resolvedProductImage.startsWith('/') ? (
                <Image
                  src={resolvedProductImage}
                  alt={product.name}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 92vw, 480px"
                  quality={84}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <img
                  src={resolvedProductImage}
                  alt={product.name}
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              )}
              {product.isBestSeller && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand-chocolate text-brand-gold text-[10px] font-bold uppercase tracking-wider shadow">
                  Signature
                </span>
              )}

              {/* Live Artisan Cake Inscription Plaque */}
              {customMessage.trim() && showPlaquePreview && (
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[88%] p-3 rounded-2xl bg-gradient-to-r from-[#240400]/95 via-[#380700]/95 to-[#240400]/95 border border-brand-gold/70 shadow-2xl text-center backdrop-blur-xs animate-in fade-in zoom-in-95 duration-200">
                  <span className="text-[8.5px] uppercase tracking-[0.2em] text-brand-gold/75 block font-body">
                    Artisan Inscription Plaque
                  </span>
                  <p className="font-heading italic font-bold text-sm sm:text-base text-brand-gold tracking-wide drop-shadow-sm truncate mt-0.5">
                    &ldquo;{customMessage.trim()}&rdquo;
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl bg-gradient-to-br from-[#FAF6F0] via-[#F6ECDF] to-[#EFE0CC] border border-brand-chocolate/15 shadow-cake-soft p-6 sm:p-8 flex flex-col justify-between gap-6 min-h-[280px] sm:min-h-[340px]">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-white/90 border border-brand-chocolate/12 text-xs font-bold uppercase tracking-wider text-brand-caramel">
                  {product.category?.name || (isPastry ? 'French Pastries' : 'Cake')}
                </span>
                {product.category?.slug === 'plum-cakes' || product.egglessAvailable === false ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold">
                    <span>Contains Egg</span>
                  </span>
                ) : product.eggOptionAvailable === false ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    <span>100% Pure Eggless</span>
                  </span>
                ) : null}
              </div>

              <div className="space-y-3 text-center py-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-white/85 border border-brand-chocolate/12 flex items-center justify-center text-brand-caramel shadow-2xs">
                  {isPastry ? <CakeSlice className="w-8 h-8" /> : <Cake className="w-8 h-8" />}
                </div>
                <div className="space-y-1">
                  <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-brand-chocolate leading-snug">
                    {product.name}
                  </h2>
                  <p className="text-xs font-semibold text-brand-chocolate/60 uppercase tracking-wider">
                    Product image not added yet
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-brand-chocolate/10">
                {(product.availableWeights && product.availableWeights.length > 0
                  ? product.availableWeights
                  : ['500g', '1 kg']
                ).map((w: string) => (
                  <div
                    key={w}
                    className={`px-3.5 py-2.5 rounded-xl border text-center ${
                      selectedWeight === w
                        ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                        : 'bg-white/85 text-brand-chocolate border-brand-chocolate/12'
                    }`}
                  >
                    <span className="block text-[10px] uppercase font-bold opacity-80">{w}</span>
                    <span className="font-heading text-base font-black">
                      ₹{getPriceForWeight(product, w)}
                    </span>
                  </div>
                ))}
              </div>

              {!isPastry && customMessage.trim() && showPlaquePreview && (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-[#240400] via-[#380700] to-[#240400] border border-brand-gold/70 shadow-lg text-center">
                  <span className="text-[8.5px] uppercase tracking-[0.2em] text-brand-gold/75 block font-body">
                    Artisan Inscription Plaque
                  </span>
                  <p className="font-heading italic font-bold text-sm sm:text-base text-brand-gold tracking-wide truncate mt-0.5">
                    &ldquo;{customMessage.trim()}&rdquo;
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Plaque Preview Indicator */}
          {customMessage.trim() && (
            <div className="flex items-center justify-between text-xs px-2 text-brand-chocolate/75 font-body bg-white p-2.5 rounded-xl border border-brand-chocolate/10">
              <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
                <span>Live Inscription Rendered on Cake</span>
              </span>
              <button
                type="button"
                onClick={() => setShowPlaquePreview(!showPlaquePreview)}
                className="text-brand-caramel hover:underline font-bold text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showPlaquePreview ? 'Hide Plaque' : 'Show Plaque'}</span>
              </button>
            </div>
          )}

          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                    selectedImage === img ? 'border-brand-caramel scale-105' : 'border-brand-chocolate/10 opacity-70'
                  }`}
                >
                  <img src={img} alt={`view ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Customization & Actions (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <a
              href="#customer-reviews"
              className="inline-flex items-center gap-2 mb-2 group cursor-pointer"
            >
              <div className="flex text-brand-caramel">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-xs font-bold text-brand-chocolate">{product.averageRating.toFixed(1)}</span>
              <span className="text-xs text-brand-caramel group-hover:underline font-medium">
                ({product.reviewCount} customer reviews)
              </span>
            </a>

            <h1 className="product-title font-body font-semibold text-[clamp(1.375rem,3.5vw,2.25rem)] leading-tight text-brand-chocolate">
              {product.name}
            </h1>

            <p className="text-sm text-brand-chocolate/80 mt-2 leading-relaxed">
              {product.description}
            </p>

            {/* Product Ingredients (Positioned before the amount) */}
            <div className="mt-4 p-3.5 sm:p-4 rounded-2xl bg-white border border-brand-chocolate/10 text-xs space-y-2 shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-brand-chocolate flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-brand-caramel shrink-0" />
                  <span className="font-heading text-xs uppercase tracking-wider text-brand-chocolate">
                    Ingredients &amp; Allergens
                  </span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAnatomy(!showAnatomy)}
                  className="text-[11px] font-bold text-brand-caramel hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{showAnatomy ? 'Hide Layers' : 'View Cake Layers'}</span>
                </button>
              </div>

              <p className="text-brand-chocolate/75 leading-relaxed font-body">
                <strong className="text-brand-chocolate">Made with:</strong>{' '}
                {product.ingredients?.join(', ') ||
                  'Belgian chocolate, fresh dairy cream, pure vanilla, and cane sugar.'}
              </p>
              <p className="text-brand-chocolate/65 text-[11px] font-body">
                <strong className="text-brand-chocolate/85">Allergen Info:</strong> Contains{' '}
                {product.allergens?.join(', ') || 'Dairy, Wheat/Gluten'}. Made in a kitchen that handles nuts.
              </p>

              {/* Cake Layers Breakdown */}
              {showAnatomy && (
                <div className="mt-3 pt-3 border-t border-brand-chocolate/10 space-y-2 animate-in fade-in duration-200">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-brand-caramel">
                    Layers Inside This Cake:
                  </p>
                  <div className="space-y-1.5 border-l-2 border-brand-caramel pl-3 text-[11px] font-body">
                    <div>
                      <strong className="text-brand-chocolate">Top Finish:</strong>{' '}
                      <span className="text-brand-chocolate/70">Smooth 70% Belgian dark chocolate glaze with gold leaf.</span>
                    </div>
                    <div>
                      <strong className="text-brand-chocolate">Cream Filling:</strong>{' '}
                      <span className="text-brand-chocolate/70">Fresh whipped chocolate ganache with pure vanilla.</span>
                    </div>
                    <div>
                      <strong className="text-brand-chocolate">Soft Sponge:</strong>{' '}
                      <span className="text-brand-chocolate/70">Light, moist chocolate sponge baked fresh daily.</span>
                    </div>
                    <div>
                      <strong className="text-brand-chocolate">Crunch Layer:</strong>{' '}
                      <span className="text-brand-chocolate/70">Roasted hazelnut bits and crispy biscuit crumble.</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Price display / Amount */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-heading text-3xl sm:text-4xl font-extrabold text-brand-chocolate tracking-tight">
                <span className="text-2xl sm:text-3xl font-black text-amber-900 mr-0.5">₹</span>
                {unitPrice}
              </span>
            </div>
          </div>

          <hr className="border-brand-chocolate/10" />

          {/* Customization Options */}
          <div className="space-y-5">
            {/* 1. Weight / Pack Selection */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider block">
                  {isPastry ? '1. Select Pack Size:' : '1. Select Cake Weight:'}
                </label>
                <span className="text-[11px] font-semibold text-brand-caramel">
                  {getServingForWeight(selectedWeight)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
                {product.availableWeights?.map((w: string) => {
                  const isSelected = selectedWeight === w;
                  const price = getPriceForWeight(product, w, undefined, isEggless);
                  const resolvedProductImage = normalizeLocalAssetPath(selectedImage || product?.images?.[0] || '');

  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setSelectedWeight(w)}
                      className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl text-left transition-all border touch-manipulation min-h-[44px] ${
                        isSelected
                          ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-md scale-[1.02]'
                          : 'bg-white border-brand-chocolate/20 text-brand-chocolate hover:bg-brand-peach/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs sm:text-sm">{w}</span>
                        <span className={`text-[11px] font-bold ${isSelected ? 'text-brand-gold' : 'text-brand-chocolate'}`}>
                          ₹{price}
                        </span>
                      </div>
                      <span className={`text-[10px] block mt-0.5 ${isSelected ? 'text-brand-cream/80' : 'text-brand-chocolate/60'}`}>
                        {getServingForWeight(w)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Flavour Infusion */}
            {product.availableFlavours && product.availableFlavours.length > 0 && (
              <div>
                <label className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider block mb-2">
                  {isPastry ? '2. Pastry Flavor:' : '2. Cake Flavor:'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.availableFlavours.map((fl: string) => (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => setSelectedFlavour(fl)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedFlavour === fl
                          ? 'bg-brand-caramel text-white font-bold'
                          : 'bg-white border border-brand-chocolate/20 text-brand-chocolate hover:bg-brand-peach/30'
                      }`}
                    >
                      {fl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Egg Preference / Dietary Info */}
            {(() => {
              const isEggOnly =
                product.category?.slug === 'plum-cakes' ||
                Boolean(product.category?.name?.toLowerCase().includes('plum')) ||
                product.egglessAvailable === false;
              const canShowEggless = !isEggOnly && Boolean(product.egglessAvailable);
              const egglessPriceDiff =
                canShowEggless &&
                product.eggOptionAvailable !== false &&
                product.egglessWeightPrices
                  ? getPriceForWeight(product, selectedWeight, undefined, true) -
                    getPriceForWeight(product, selectedWeight, undefined, false)
                  : 0;
              return (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider block">
                      {isEggOnly ? '3. Dietary Info:' : '3. Egg or Eggless:'}
                    </label>
                    {egglessPriceDiff > 0 && (
                      <span className="text-[11px] font-semibold text-brand-caramel">
                        Eggless: +₹{egglessPriceDiff} ({selectedWeight})
                      </span>
                    )}
                  </div>
                  <div className="flex gap-3">
                    {canShowEggless && (
                      <button
                        type="button"
                        onClick={() => setIsEggless(true)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          isEggless
                            ? 'bg-brand-chocolate text-brand-gold shadow-sm'
                            : 'bg-white border border-brand-chocolate/20 text-brand-chocolate'
                        }`}
                      >
                        <span>100% Pure Eggless</span>
                      </button>
                    )}

                    {(isEggOnly || product.eggOptionAvailable) && (
                      <button
                        type="button"
                        onClick={() => setIsEggless(false)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          !isEggless || isEggOnly
                            ? 'bg-brand-chocolate text-white shadow-sm'
                            : 'bg-white border border-brand-chocolate/20 text-brand-chocolate'
                        }`}
                      >
                        <span>Contains Egg</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* 4. Custom Cake Message (Hidden for individual pastry slices) */}
            {!isPastry && (
              <div>
                <label className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider block mb-1">
                  4. Message on Cake (Free):
                </label>
                <input
                  type="text"
                  maxLength={35}
                  placeholder="e.g. Happy 30th Birthday Rahul!"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel bg-white"
                />
                <span className="text-[10px] text-brand-chocolate/50 block text-right mt-1">
                  {customMessage.length}/35 characters
                </span>
              </div>
            )}

            {/* 5. Quantity & Total Controls */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
              <span className="text-xs uppercase font-bold text-brand-chocolate/70">Quantity:</span>
              <div className="flex items-center border border-brand-chocolate/20 rounded-xl bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-brand-chocolate hover:text-brand-caramel"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-brand-chocolate">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 text-brand-chocolate hover:text-brand-caramel"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="ml-auto text-right">
                <span className="text-[11px] text-brand-chocolate/60 block">Item Subtotal</span>
                <span className="font-heading text-2xl text-brand-chocolate">₹{totalPrice}</span>
              </div>
            </div>
          </div>

          <hr className="border-brand-chocolate/10" />

          {/* Delivery & Pincode Resolution */}
          <div className="bg-brand-peach/40 p-5 rounded-2xl border border-brand-chocolate/10 space-y-3">
            <div className="flex items-center gap-2 text-brand-chocolate font-bold text-sm">
              <Truck className="w-4 h-4 text-brand-caramel" />
              <span>Check Delivery to Your PIN Code</span>
            </div>

            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit delivery PIN code..."
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3 py-2 rounded-xl text-xs border border-brand-chocolate/20 bg-white text-brand-chocolate font-semibold focus:outline-none"
              />
              <button
                type="submit"
                disabled={pincodeChecking}
                className="px-4 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all flex-shrink-0"
              >
                {pincodeChecking ? 'Checking...' : 'Check'}
              </button>
            </form>

            {pincodeError && <p className="text-xs text-brand-caramel font-semibold">{pincodeError}</p>}

            {pincodeResult && (
              <div className="pt-2 text-xs">
                {pincodeResult.isServiceable ? (
                  <div className="p-2.5 rounded-lg bg-brand-peach/60 text-brand-chocolate border border-brand-chocolate/15 space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-caramel" />
                      {pincodeResult.message}
                    </p>
                    <p className="text-[11px] text-brand-chocolate/80">
                      Prep Time: <strong>{pincodeResult.estimatedDeliveryHours} Hours</strong>
                    </p>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-brand-cream text-brand-chocolate border border-brand-chocolate/20">
                    <p>{pincodeResult.message}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* CTAs: Add to Cart & Buy Now */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleAddToCart(true)}
              disabled={isAdding}
              className="btn font-body font-semibold py-3.5 px-6 min-h-[48px] rounded-xl bg-brand-chocolate text-brand-gold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{isAdding ? 'Adding to Cart...' : 'Add to Cart'}</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="btn font-body font-semibold py-3.5 px-6 min-h-[48px] rounded-xl bg-brand-caramel text-white text-sm hover:bg-brand-chocolate hover:text-brand-gold transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>

      {/* Customer Reviews & Ratings Section */}
      <ProductReviewsSection
        productSlug={product.slug || cleanSlug}
        productName={product.name}
        averageRating={product.averageRating || 4.9}
        reviewCount={product.reviewCount || 48}
      />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="pt-8 sm:pt-12 border-t border-brand-chocolate/10">
          <div className="flex items-center justify-between mb-4 sm:mb-8">
            <h2 className="font-heading text-lg sm:text-2xl text-brand-chocolate">
              You May Also Like
            </h2>
            <Link href="/cakes" className="text-xs font-bold text-brand-caramel hover:underline">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

