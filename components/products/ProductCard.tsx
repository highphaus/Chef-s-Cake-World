'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Heart, Check, Cake, CakeSlice } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { useProductQuickView } from '@/context/ProductQuickViewContext';
import { useBranch } from '@/context/BranchContext';
import { getProductStockForBranch } from '@/lib/branchesData';
import { getPriceForWeight } from '@/lib/pricingUtils';
import { normalizeLocalAssetPath } from '@/lib/imageUtils';

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug?: string;
    description?: string;
    category?: { name: string; slug: string };
    basePrice: number;
    weightPrices?: Record<string, number>;
    egglessBasePrice?: number;
    egglessWeightPrices?: Record<string, number>;
    images?: string[];
    availableWeights?: string[];
    availableFlavours?: string[];
    averageRating?: number;
    reviewCount?: number;
    isBestSeller?: boolean;
    isFeatured?: boolean;
    egglessAvailable?: boolean;
    eggOptionAvailable?: boolean;
    ingredients?: string[];
    allergens?: string[];
    itemType?: 'cake' | 'pastry' | 'sweet';
    availableBranches?: string[];
  };
  preferEggless?: boolean;
}

function ProductCard({ product, preferEggless = false }: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { openProductModal } = useProductQuickView();
  const { selectedBranch } = useBranch();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isWished = isInWishlist(product._id);
  const flavourNote = product.availableFlavours?.[0] || product.name;
  const defaultWeight = product.availableWeights?.[0] || '500g';

  // Resilient slug resolution: use slug, or slugified name, or _id as fallback
  const productSlug =
    product.slug ||
    (product.name
      ? product.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
      : '') ||
    product._id;
  const isPlumCake =
    product.category?.slug === 'plum-cakes' ||
    Boolean(product.category?.name?.toLowerCase().includes('plum'));
  const isEgglessOnly =
    product.category?.slug === 'eggless-cakes' || product.eggOptionAvailable === false;
  const canBeEggless = !isPlumCake && Boolean(product.egglessAvailable);
  const cardIsEggless = canBeEggless && (isEgglessOnly || Boolean(preferEggless));
  const productHref = productSlug
    ? `/cakes/${encodeURIComponent(productSlug)}${cardIsEggless && !isEgglessOnly ? '?eggless=true' : ''}`
    : '/cakes';

  const storeStock = selectedBranch
    ? getProductStockForBranch({ ...product, slug: productSlug }, selectedBranch.branchCode)
    : null;
  const displayPrice =
    !cardIsEggless && storeStock?.branchPrice
      ? storeStock.branchPrice
      : getPriceForWeight(product, defaultWeight, storeStock?.branchPrice, cardIsEggless);
  const isOutAtStore = Boolean(storeStock && (!storeStock.isAvailable || storeStock.stockCount <= 0));
  const primaryImage = normalizeLocalAssetPath(product.images?.find((img) => Boolean(img && img.trim())) || '');

  const handleOpenPopup = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    openProductModal(product, { preferEggless: cardIsEggless });
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      _id: product._id,
      name: product.name,
      slug: productSlug,
      basePrice: product.basePrice,
      weightPrices: product.weightPrices,
      egglessBasePrice: product.egglessBasePrice,
      egglessWeightPrices: product.egglessWeightPrices,
      eggOptionAvailable: product.eggOptionAvailable,
      images: product.images && product.images.length > 0 ? product.images : [],
      description: product.description,
      availableWeights: product.availableWeights,
      availableFlavours: product.availableFlavours,
      egglessAvailable: product.egglessAvailable,
    });
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAdding) return;

    try {
      setIsAdding(true);
      await addToCart({
        productId: product._id,
        productName: product.name,
        productImage: primaryImage,
        productSlug: productSlug,
        selectedWeight: defaultWeight,
        selectedFlavour: flavourNote,
        isEggless: cardIsEggless,
        unitPrice: displayPrice,
        quantity: 1,
      });
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div
      onClick={handleOpenPopup}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            if ((e.target as HTMLElement).closest('button')) return;
            e.preventDefault();
            openProductModal(product, { preferEggless: cardIsEggless });
          }
      }}
      style={{ WebkitTapHighlightColor: 'transparent' }}
      className="group relative flex flex-col h-full bg-transparent border-0 outline-none focus:outline-none focus-visible:outline-none ring-0 shadow-none select-none transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
    >
      {/* 1. Product Image Slot (Borderless 4:5 Rectangular Frame) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md bg-transparent border-0 shadow-none ring-0 shrink-0">
        <Link
          href={productHref}
          onClick={handleOpenPopup}
          className="block w-full h-full relative border-0 outline-none focus:outline-none focus-visible:outline-none"
          aria-label={`View ${product.name}`}
        >
          {primaryImage ? (
            (() => {
              const imgPos =
                primaryImage.includes('03M') || primaryImage.includes('05m')
                  ? 'object-bottom'
                  : 'object-center';
              const cls = `w-full h-full object-cover ${imgPos} group-hover:scale-105 transition-transform duration-500 ease-out block ${
                isOutAtStore ? 'opacity-65' : ''
              }`;
              return primaryImage.startsWith('/') ? (
                <Image
                  src={primaryImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 180px, (max-width: 1024px) 240px, 300px"
                  quality={80}
                  loading="lazy"
                  className={cls}
                />
              ) : (
                <img
                  src={primaryImage}
                  alt={product.name}
                  className={cls}
                  loading="lazy"
                  decoding="async"
                />
              );
            })()
          ) : (
            <div
              className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FAF6F0] to-[#F3E6D6] text-brand-chocolate/35 group-hover:text-brand-caramel/55 transition-colors ${
                isOutAtStore ? 'opacity-60' : ''
              }`}
            >
              {product.itemType === 'pastry' ? (
                <CakeSlice className="w-10 h-10 sm:w-11 sm:h-11 stroke-[1.35] group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <Cake className="w-10 h-10 sm:w-11 sm:h-11 stroke-[1.35] group-hover:scale-105 transition-transform duration-300" />
              )}
            </div>
          )}
          {isOutAtStore && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-red-600/95 text-white text-[9px] font-bold uppercase tracking-wider shadow-xs">
              Out of Stock
            </span>
          )}
        </Link>
      </div>

      {/* 2. Title, Price, Wishlist Toggle & Add to Cart Icon */}
      <div className="pt-2 sm:pt-2.5 flex flex-col gap-1 flex-1 min-w-0">
        {/* Title */}
        <Link
          href={productHref}
          onClick={handleOpenPopup}
          className="block group/title"
        >
          <h3
            className="font-body font-bold text-xs sm:text-[13.5px] text-[#260A05] group-hover/title:text-amber-800 transition-colors line-clamp-1 leading-snug tracking-tight"
            title={product.name}
          >
            {product.name}
          </h3>
        </Link>

        {/* Price, Wishlist Icon & Add to Cart Icon */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5 mt-auto">
          {/* Price */}
          <div className="flex items-baseline gap-0.5 shrink-0">
            <span className="text-[11px] sm:text-xs font-bold text-amber-800 font-body">₹</span>
            <span className="font-body text-sm sm:text-base font-bold text-[#260A05] leading-none">
              {displayPrice}
            </span>
          </div>

          {/* Action Icons */}
          <div
            className="card-actions-responsive flex items-center gap-1.5 shrink-0 transition-opacity duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Wishlist Icon */}
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90 ${
                isWished
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-[#260A05]/70 hover:text-rose-600 hover:bg-neutral-100'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWished ? 'fill-rose-600 stroke-rose-600' : 'stroke-[2]'}`} />
            </button>

            {/* Add to Cart Icon */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAdding || isOutAtStore}
              aria-label={`Add ${product.name} to Cart`}
              title={isOutAtStore ? 'Out of stock at selected shop' : justAdded ? 'Added to Cart' : `Add ${product.name} to Cart`}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed ${
                justAdded
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-[#260A05] hover:bg-black text-amber-300 hover:text-white shadow-xs'
              }`}
            >
              {justAdded ? (
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.8]" />
              ) : (
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(ProductCard);
