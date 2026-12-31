'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Star,
  Truck,
  Heart,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  ShoppingBag,
  Sparkles,
  Info,
  Layers,
  Eye,
  X,
  Store,
  Cake,
  CakeSlice,
} from 'lucide-react';
import { useProductQuickView } from '@/context/ProductQuickViewContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useBranch } from '@/context/BranchContext';
import { api } from '@/lib/api';
import {
  MASTER_PRODUCTS,
  applyAdminProductOverrides,
  getPriceForWeight,
  getServingForWeight,
} from '@/lib/productsData';
import { isProductAvailableAtBranch, getProductStockForBranch } from '@/lib/branchesData';
import { normalizeLocalAssetPath } from '@/lib/imageUtils';
import dynamic from 'next/dynamic';

const ProductReviewsSection = dynamic(() => import('./ProductReviewsSection'), {
  ssr: false,
  loading: () => (
    <div className="py-6 text-center text-xs text-brand-chocolate/50">Loading customer reviews...</div>
  ),
});

export default function ProductQuickViewModal() {
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { isOpen, product, preferEggless, openProductModal, closeProductModal } = useProductQuickView();
  const { addToCart, setIsCartOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { pincode: savedPincode, selectedBranch, branchResult, applyPincode } = useBranch();

  const [selectedImage, setSelectedImage] = useState('');
  const [selectedWeight, setSelectedWeight] = useState('0.5 kg');
  const [selectedFlavour, setSelectedFlavour] = useState('');
  const [isEggless, setIsEggless] = useState(true);
  const [customMessage, setCustomMessage] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [showAnatomy, setShowAnatomy] = useState(false);
  const [showPlaquePreview, setShowPlaquePreview] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinChecking, setPinChecking] = useState(false);
  const [pinCheckResult, setPinCheckResult] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  const lastInitializedRef = useRef<string>('');

  // Sync modal state only when opening a new product session (never overwrite user toggle during background refresh)
  useEffect(() => {
    if (!product || !isOpen) {
      lastInitializedRef.current = '';
      return;
    }

    const sessionKey = `${product._id}:${preferEggless ? '1' : '0'}`;
    if (lastInitializedRef.current === sessionKey) {
      return;
    }
    lastInitializedRef.current = sessionKey;

    const isPlumProduct =
      product.category?.slug === 'plum-cakes' ||
      Boolean(product.category?.name?.toLowerCase().includes('plum'));
    const isDedicatedEggless =
      product.category?.slug === 'eggless-cakes' || product.eggOptionAvailable === false;
    const canBeEggless = !isPlumProduct && Boolean(product.egglessAvailable);

    setSelectedImage(product.images?.[0] || '');
    setSelectedWeight(product.availableWeights?.[0] || '500g');
    setSelectedFlavour(product.availableFlavours?.[0] || 'Classic');
    setIsEggless(canBeEggless ? (isDedicatedEggless || preferEggless) : false);
    setCustomMessage('');
    setQuantity(1);
    setShowAnatomy(false);
    setShowPlaquePreview(true);
    setPinError('');
    setPinInput(savedPincode || '');
    setPinCheckResult(
      branchResult
        ? {
            isServiceable: true,
            branch: branchResult.branch,
            deliveryFee: branchResult.deliveryFee,
            estimatedDeliveryHours: branchResult.estimatedDeliveryHours,
            message: branchResult.message,
          }
        : null
    );

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    // Background hydrate from API if slug resolves live details
    const slug = product.slug || product._id;
    if (slug) {
      api
        .getProductBySlug(slug)
        .then((res) => {
          if (res?.success && res.product) {
            if (res.product.images?.[0] && !product.images?.length) {
              setSelectedImage(res.product.images[0]);
            }
          }
        })
        .catch(() => {
          // Fallback data already loaded instantaneously
        });
    }
  }, [product, isOpen, preferEggless, savedPincode, branchResult]);

  if (!isOpen || !product) return null;

  const productSlug =
    product.slug ||
    product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
    product._id;
  const isPastry = product.itemType === 'pastry' || product.category?.slug === 'pastries';

  const activeBranch = pinCheckResult?.branch || selectedBranch;
  const storeStock = activeBranch
    ? getProductStockForBranch({ ...product, slug: productSlug }, activeBranch.branchCode)
    : null;
  const effectiveBasePrice = storeStock?.branchPrice ?? product.basePrice;
  const availableAtMatchedBranch = activeBranch
    ? isProductAvailableAtBranch({ ...product, slug: productSlug }, activeBranch.branchCode)
    : true;

  const activeImage = normalizeLocalAssetPath(selectedImage || product.images?.[0] || '');

  const unitPrice = getPriceForWeight(product, selectedWeight, storeStock?.branchPrice, isEggless);
  const totalPrice = unitPrice * quantity;
  const wished = isInWishlist(product._id);

  const allMergedCatalog = applyAdminProductOverrides(MASTER_PRODUCTS).filter(
    (p) => p._id !== product._id && p.slug !== product.slug
  );
  const sameCategoryItems = allMergedCatalog.filter(
    (p) => p.category?.slug === product.category?.slug
  );
  const relatedItems = (sameCategoryItems.length >= 4 ? sameCategoryItems : allMergedCatalog).slice(0, 4);

  const handlePincodeCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pinInput.replace(/\D/g, '').trim();
    if (cleanPin.length !== 6) {
      setPinError('Please enter a valid 6-digit PIN code.');
      return;
    }

    setPinError('');
    setPinChecking(true);

    try {
      const localMatch = applyPincode(cleanPin);
      if (localMatch) {
        setPinCheckResult({
          isServiceable: localMatch.isDirectServiceable,
          branch: localMatch.branch,
          deliveryFee: localMatch.deliveryFee,
          estimatedDeliveryHours: localMatch.estimatedDeliveryHours,
          message: localMatch.message,
        });
      }

      try {
        const res = await api.checkPincode(cleanPin);
        if (res?.success && res.isServiceable && res.branch) {
          setPinCheckResult((prev: any) => ({
            ...res,
            branch: {
              ...prev?.branch,
              ...res.branch,
            },
          }));
        }
      } catch {
        // Local lookup remains active if backend is offline
      }
    } finally {
      setPinChecking(false);
    }
  };

  const handleAddToCart = async (openDrawer = true) => {
    setIsAdding(true);
    const isPlumProduct =
      product.category?.slug === 'plum-cakes' ||
      Boolean(product.category?.name?.toLowerCase().includes('plum')) ||
      product.egglessAvailable === false;
    try {
      await addToCart(
        {
          productId: product._id,
          productName: product.name,
          productImage: selectedImage || product.images?.[0] || '',
          productSlug,
          selectedWeight,
          selectedFlavour,
          isEggless: isPlumProduct ? false : isEggless,
          customMessage: isPastry ? '' : customMessage.trim(),
          candlesCount: 0,
          unitPrice,
          quantity,
        },
        openDrawer
      );
      if (openDrawer) {
        closeProductModal();
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart(false);
    setIsCartOpen(false);
    closeProductModal();
    router.push('/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-[105] bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 xs:p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={closeProductModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-product-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92dvh] bg-brand-cream rounded-2xl sm:rounded-3xl shadow-2xl border border-brand-chocolate/15 flex flex-col overflow-hidden"
      >
        {/* Top Modal Header Bar */}
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 bg-white border-b border-brand-chocolate/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-brand-peach text-brand-chocolate shrink-0">
              {product.category?.name || (isPastry ? 'Pastries' : 'Celebration Cakes')}
            </span>
            {activeBranch && (
              <span className="hidden xs:inline-flex items-center gap-1 text-[11px] font-semibold text-brand-caramel truncate">
                <Store className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{activeBranch.shortName}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={closeProductModal}
            aria-label="Close product popup"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-brand-cream hover:bg-brand-peach text-brand-chocolate flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Popup Body */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-3.5 xs:p-5 sm:p-8 space-y-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Left Column: Product Photos (if present) or Clean Product Specification Card */}
            <div className="lg:col-span-5 space-y-3.5">
              {activeImage ? (
                <div className="aspect-square rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-brand-chocolate/10 shadow-cake-soft relative group">
                  {activeImage.startsWith('/') ? (
                    <Image
                      src={activeImage}
                      alt={product.name}
                      fill
                      sizes="(max-width: 1024px) 92vw, 420px"
                      quality={82}
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <img
                      src={activeImage}
                      alt={product.name}
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  )}

                  {product.isBestSeller && (
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-brand-chocolate text-brand-gold text-[10px] font-bold uppercase tracking-wider shadow">
                      Best Seller
                    </span>
                  )}

                  {!isPastry && customMessage.trim() && showPlaquePreview && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[88%] p-2.5 rounded-2xl bg-gradient-to-r from-[#240400]/95 via-[#380700]/95 to-[#240400]/95 border border-brand-gold/70 shadow-2xl text-center backdrop-blur-xs">
                      <span className="text-[8.5px] uppercase tracking-[0.2em] text-brand-gold/75 block font-body">
                        Cake Message Preview
                      </span>
                      <p className="font-heading italic font-bold text-sm text-brand-gold tracking-wide truncate mt-0.5">
                        &ldquo;{customMessage.trim()}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#FAF6F0] via-[#F6ECDF] to-[#EFE0CC] border border-brand-chocolate/15 shadow-cake-soft p-5 sm:p-6 flex flex-col justify-between gap-5 min-h-[250px] sm:min-h-[300px] relative">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/90 border border-brand-chocolate/12 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-brand-caramel">
                      {product.category?.name || (isPastry ? 'French Pastries' : 'Cake')}
                    </span>
                    {product.category?.slug === 'plum-cakes' || product.egglessAvailable === false ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-bold">
                        <span>Contains Egg</span>
                      </span>
                    ) : product.eggOptionAvailable === false ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        <span>100% Pure Eggless</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/80 text-brand-chocolate/70 border border-brand-chocolate/10">
                        {isPastry ? 'Fresh Pastry' : 'Fresh Baked Cake'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3 text-center py-2">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-white/85 border border-brand-chocolate/12 flex items-center justify-center text-brand-caramel shadow-2xs">
                      {isPastry ? <CakeSlice className="w-7 h-7" /> : <Cake className="w-7 h-7" />}
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-heading text-lg sm:text-xl font-extrabold text-brand-chocolate leading-snug">
                        {product.name}
                      </h3>
                      <p className="text-[11px] font-semibold text-brand-chocolate/60 uppercase tracking-wider">
                        Product image not added yet
                      </p>
                    </div>
                  </div>

                  {/* Quick Price Breakdown Matrix */}
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-brand-chocolate/10">
                    {(product.availableWeights && product.availableWeights.length > 0
                      ? product.availableWeights
                      : ['500g', '1 kg']
                    ).map((w) => (
                      <div
                        key={w}
                        className={`px-3 py-2 rounded-xl border text-center ${
                          selectedWeight === w
                            ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                            : 'bg-white/85 text-brand-chocolate border-brand-chocolate/12'
                        }`}
                      >
                        <span className="block text-[10px] uppercase font-bold opacity-80">{w}</span>
                        <span className="font-heading text-sm font-black">
                          ₹{getPriceForWeight(product, w, storeStock?.branchPrice)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {!isPastry && customMessage.trim() && showPlaquePreview && (
                    <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#240400] via-[#380700] to-[#240400] border border-brand-gold/70 shadow-lg text-center">
                      <span className="text-[8.5px] uppercase tracking-[0.2em] text-brand-gold/75 block font-body">
                        Cake Message Preview
                      </span>
                      <p className="font-heading italic font-bold text-sm text-brand-gold tracking-wide truncate mt-0.5">
                        &ldquo;{customMessage.trim()}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              )}

              {!isPastry && customMessage.trim() && (
                <div className="flex items-center justify-between text-xs px-3 py-2 text-brand-chocolate/80 bg-white rounded-xl border border-brand-chocolate/10">
                  <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                    <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
                    <span>Message Shown on Cake</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPlaquePreview(!showPlaquePreview)}
                    className="text-brand-caramel hover:underline font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showPlaquePreview ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
              )}

              {product.images && product.images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        selectedImage === img
                          ? 'border-brand-chocolate ring-2 ring-brand-caramel/40'
                          : 'border-brand-chocolate/15 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={normalizeLocalAssetPath(img)} alt={`${product.name} ${idx + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Customizations, Pincode Check & Purchase CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-brand-chocolate/75 mb-1.5">
                  <div className="flex text-brand-caramel items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < Math.round(product.averageRating || 4.8)
                            ? 'fill-brand-caramel text-brand-caramel'
                            : 'text-brand-chocolate/20'
                        }`}
                      />
                    ))}
                  </div>
                  <a
                    href="#popup-customer-reviews"
                    className="font-bold text-brand-chocolate hover:text-brand-caramel underline-offset-2 hover:underline"
                  >
                    {(product.averageRating || 4.8).toFixed(1)} ({product.reviewCount || 42} reviews)
                  </a>
                  <span>&bull;</span>
                  <span className="text-brand-chocolate font-semibold">
                    {isPastry ? 'Fresh Daily Slices' : 'Baked Fresh Daily'}
                  </span>
                </div>

                <h1
                  id="quick-view-product-title"
                  className="font-heading font-bold text-[clamp(1.375rem,3vw,2.15rem)] leading-tight text-brand-chocolate"
                >
                  {product.name}
                </h1>

                <p className="text-xs sm:text-sm text-brand-chocolate/80 mt-2 leading-relaxed">
                  {product.description || 'Baked fresh with rich cream and real cake ingredients.'}
                </p>

                {/* Ingredients & Layers */}
                <div className="mt-4 p-3.5 rounded-2xl bg-white border border-brand-chocolate/10 text-xs space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-brand-chocolate flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-brand-caramel shrink-0" />
                      <span className="font-heading text-xs uppercase tracking-wider">
                        Ingredients &amp; Allergens
                      </span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAnatomy(!showAnatomy)}
                      className="text-[11px] font-bold text-brand-caramel hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>{showAnatomy ? 'Hide Layers' : 'View Layers'}</span>
                    </button>
                  </div>

                  <p className="text-brand-chocolate/75 leading-relaxed">
                    <strong className="text-brand-chocolate">Made with:</strong>{' '}
                    {product.ingredients?.join(', ') ||
                      'Belgian chocolate, fresh dairy cream, pure vanilla, and cane sugar.'}
                  </p>
                  <p className="text-brand-chocolate/65 text-[11px]">
                    <strong className="text-brand-chocolate/85">Allergens:</strong>{' '}
                    {product.allergens?.join(', ') || 'Dairy, Wheat/Gluten'}.
                  </p>

                  {showAnatomy && (
                    <div className="mt-2.5 pt-2.5 border-t border-brand-chocolate/10 space-y-1.5 border-l-2 border-l-brand-caramel pl-3 text-[11px]">
                      <div>
                        <strong className="text-brand-chocolate">Top Glaze:</strong>{' '}
                        <span className="text-brand-chocolate/70">Smooth chocolate finish and fresh garnish.</span>
                      </div>
                      <div>
                        <strong className="text-brand-chocolate">Cream Filling:</strong>{' '}
                        <span className="text-brand-chocolate/70">Light whipped fresh dairy cream and mousse.</span>
                      </div>
                      <div>
                        <strong className="text-brand-chocolate">Soft Sponge:</strong>{' '}
                        <span className="text-brand-chocolate/70">Moist freshly baked sponge made daily.</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Price */}
                <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-heading text-2xl sm:text-3xl font-extrabold text-brand-chocolate tracking-tight">
                    ₹{unitPrice}
                  </span>
                </div>
              </div>

              <hr className="border-brand-chocolate/10" />

              {/* Options */}
              <div className="space-y-4">
                {/* Weight / Size */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider">
                      {isPastry ? '1. Pack Size:' : '1. Cake Weight:'}
                    </label>
                    <span className="text-[11px] font-semibold text-brand-caramel">
                      {getServingForWeight(selectedWeight)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(product.availableWeights && product.availableWeights.length > 0
                      ? product.availableWeights
                      : ['500g', '1 kg']
                    ).map((w) => {
                      const isSelected = selectedWeight === w;
                      const wPrice = getPriceForWeight(product, w, storeStock?.branchPrice, isEggless);
                      return (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setSelectedWeight(w)}
                          className={`p-2.5 rounded-xl text-left transition-all border touch-manipulation min-h-[44px] cursor-pointer ${
                            isSelected
                              ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-sm'
                              : 'bg-white border-brand-chocolate/20 text-brand-chocolate hover:bg-brand-peach/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-xs sm:text-sm">{w}</span>
                            <span className={`text-[11px] font-bold ${isSelected ? 'text-brand-gold' : 'text-brand-chocolate'}`}>
                              ₹{wPrice}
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

                {/* Flavour */}
                {product.availableFlavours && product.availableFlavours.length > 0 && (
                  <div>
                    <label className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider block mb-2">
                      {isPastry ? '2. Pastry Flavor:' : '2. Cake Flavor:'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {product.availableFlavours.map((fl) => (
                        <button
                          key={fl}
                          type="button"
                          onClick={() => setSelectedFlavour(fl)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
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

                {/* Egg / Dietary Preference */}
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
                      ? getPriceForWeight(product, selectedWeight, storeStock?.branchPrice, true) -
                        getPriceForWeight(product, selectedWeight, storeStock?.branchPrice, false)
                      : 0;
                  return (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <label className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider">
                          {isEggOnly ? '3. Dietary Info:' : '3. Egg Preference:'}
                        </label>
                        {egglessPriceDiff > 0 && (
                          <span className="text-[11px] font-semibold text-brand-caramel">
                            Eggless: +₹{egglessPriceDiff} ({selectedWeight})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        {canShowEggless && (
                          <button
                            type="button"
                            onClick={() => setIsEggless(true)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isEggless
                                ? 'bg-brand-chocolate text-brand-gold shadow-sm'
                                : 'bg-white border border-brand-chocolate/20 text-brand-chocolate'
                            }`}
                          >
                            100% Pure Eggless
                          </button>
                        )}

                        {(isEggOnly || product.eggOptionAvailable !== false) && (
                          <button
                            type="button"
                            onClick={() => setIsEggless(false)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              !isEggless || isEggOnly
                                ? 'bg-brand-chocolate text-white shadow-sm'
                                : 'bg-white border border-brand-chocolate/20 text-brand-chocolate'
                            }`}
                          >
                            Contains Egg
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Custom Message */}
                {!isPastry && (
                  <div>
                    <label className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider block mb-1">
                      4. Message on Cake (Free):
                    </label>
                    <input
                      type="text"
                      maxLength={35}
                      placeholder="e.g. Happy Birthday Ananya!"
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel bg-white"
                    />
                    <span className="text-[10px] text-brand-chocolate/50 block text-right mt-1">
                      {customMessage.length}/35 characters
                    </span>
                    <Link
                      href="/custom-cakes"
                      onClick={closeProductModal}
                      className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-caramel hover:text-brand-chocolate underline transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Need photo upload, multi-tier shape, or custom theme? Customize &amp; Order Cake</span>
                    </Link>
                  </div>
                )}

                {/* Quantity & Subtotal */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="text-xs uppercase font-bold text-brand-chocolate/70">Quantity:</span>
                  <div className="flex items-center border border-brand-chocolate/20 rounded-xl bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 text-brand-chocolate hover:text-brand-caramel cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-bold text-brand-chocolate">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 text-brand-chocolate hover:text-brand-caramel cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="ml-auto text-right">
                    <span className="text-[11px] text-brand-chocolate/60 block">Item Subtotal</span>
                    <span className="font-heading text-xl sm:text-2xl font-bold text-brand-chocolate">
                      ₹{totalPrice}
                    </span>
                  </div>
                </div>
              </div>

              <hr className="border-brand-chocolate/10" />

              {/* Pincode Nearest Branch Check */}
              <div className="bg-brand-peach/60 p-4 rounded-2xl border border-brand-chocolate/10 space-y-2.5">
                <div className="flex items-center gap-2 text-brand-chocolate font-bold text-xs sm:text-sm">
                  <Truck className="w-4 h-4 text-brand-caramel shrink-0" />
                  <span>Check Nearest Shop by Delivery PIN Code</span>
                </div>

                <form onSubmit={handlePincodeCheck} className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit PIN code (e.g. 695101)..."
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-brand-chocolate/20 bg-white text-brand-chocolate font-semibold focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={pinChecking}
                    className="px-4 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shrink-0 cursor-pointer"
                  >
                    {pinChecking ? 'Checking...' : 'Check'}
                  </button>
                </form>

                {pinError && <p className="text-xs text-red-700 font-semibold">{pinError}</p>}

                {pinCheckResult && (
                  <div className="pt-1 text-xs">
                    {pinCheckResult.isServiceable && pinCheckResult.branch ? (
                      <div className="p-2.5 rounded-xl bg-white border border-brand-chocolate/15 space-y-1">
                        <p className="font-bold flex items-center gap-1.5 text-brand-chocolate">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            Nearest Shop: {pinCheckResult.branch.name}
                          </span>
                        </p>
                        <p className="text-[11px] text-brand-chocolate/75">
                          Est. Delivery:{' '}
                          <strong>{pinCheckResult.estimatedDeliveryHours || 2} Hours</strong>
                          {storeStock && availableAtMatchedBranch && (
                            <>
                              {' '}
                              &bull; Stock: <strong className="text-emerald-700">{storeStock.stockCount} available</strong>
                            </>
                          )}
                        </p>
                        {!availableAtMatchedBranch && (
                          <p className="text-[11px] text-red-700 font-semibold flex items-center gap-1 pt-0.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>Currently out of stock at {pinCheckResult.branch.shortName}. Try another cake or branch!</span>
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-white border border-brand-chocolate/15 text-brand-chocolate text-[11px]">
                        <AlertCircle className="w-3.5 h-3.5 inline mr-1 text-brand-caramel" />
                        <span>{pinCheckResult.message}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action CTAs */}
              <div className="flex items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleAddToCart(true)}
                  disabled={isAdding || !availableAtMatchedBranch}
                  className="flex-1 py-3 sm:py-3.5 px-4 rounded-xl bg-brand-chocolate text-brand-gold font-bold text-xs sm:text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 min-h-[46px]"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{!availableAtMatchedBranch ? 'Out of Stock' : isAdding ? 'Adding...' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!availableAtMatchedBranch}
                  className="flex-1 py-3 sm:py-3.5 px-4 rounded-xl bg-brand-caramel text-white font-bold text-xs sm:text-sm hover:bg-brand-chocolate hover:text-brand-gold transition-all shadow-md cursor-pointer disabled:opacity-50 min-h-[46px]"
                >
                  Buy Now
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleWishlist({
                      _id: product._id,
                      name: product.name,
                      slug: productSlug,
                      basePrice: product.basePrice,
                      weightPrices: product.weightPrices,
                      egglessBasePrice: product.egglessBasePrice,
                      egglessWeightPrices: product.egglessWeightPrices,
                      eggOptionAvailable: product.eggOptionAvailable,
                      images: product.images?.length ? product.images : [],
                      description: product.description,
                      availableWeights: product.availableWeights,
                      availableFlavours: product.availableFlavours,
                      egglessAvailable: product.egglessAvailable,
                    })
                  }
                  aria-label="Toggle wishlist"
                  className={`p-3 rounded-xl border transition-all cursor-pointer min-h-[46px] flex items-center justify-center shrink-0 ${
                    wished
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-white border-brand-chocolate/20 text-brand-chocolate hover:bg-brand-peach/40'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${wished ? 'fill-rose-600 text-rose-600' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Customer Reviews Inside Popup */}
          <div id="popup-customer-reviews">
            <ProductReviewsSection
              productSlug={productSlug}
              productName={product.name}
              averageRating={product.averageRating || 4.8}
              reviewCount={product.reviewCount || 42}
            />
          </div>

          {/* Quick Switch to Related Cakes */}
          {relatedItems.length > 0 && (
            <section className="pt-6 border-t border-brand-chocolate/10 space-y-4">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-brand-chocolate">
                More Cakes You Might Love
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {relatedItems.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => openProductModal(item, { preferEggless: isEggless && Boolean(item.egglessAvailable) })}
                    className="text-left group bg-transparent p-0 border-0 outline-none focus:outline-none shadow-none transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
                  >
                    <div className="relative aspect-[4/5] w-full rounded-md overflow-hidden bg-transparent border-0 shadow-none mb-2 flex items-center justify-center">
                      {item.images?.[0] ? (
                        normalizeLocalAssetPath(item.images[0]).startsWith('/') ? (
                          <Image
                            src={normalizeLocalAssetPath(item.images[0])}
                            alt={item.name}
                            fill
                            sizes="(max-width: 640px) 44vw, 180px"
                            quality={75}
                            loading="lazy"
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <img
                            src={item.images[0]}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )
                      ) : (
                        <div className="p-2.5 text-center space-y-1.5">
                          <span className="block text-[9px] font-bold uppercase tracking-wider text-brand-caramel truncate">
                            {item.category?.name}
                          </span>
                          <Cake className="w-6 h-6 mx-auto text-brand-chocolate/40" />
                          <span className="block text-[10px] font-semibold text-brand-chocolate/65">
                            {(item.availableWeights || ['500g', '1 kg']).join(' • ')}
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="font-heading text-xs font-bold text-brand-chocolate truncate">
                      {item.name}
                    </p>
                    <p className="text-xs font-extrabold text-brand-caramel mt-0.5">
                      ₹{item.basePrice}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
