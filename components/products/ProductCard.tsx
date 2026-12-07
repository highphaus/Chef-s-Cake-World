'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Heart, Check } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { useProductQuickView } from '@/context/ProductQuickViewContext';
import { useBranch } from '@/context/BranchContext';
import { getProductStockForBranch } from '@/lib/branchesData';

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug?: string;
    description?: string;
    category?: { name: string; slug: string };
    basePrice: number;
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
}

function ProductCard({ product }: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { openProductModal } = useProductQuickView();
  const { selectedBranch } = useBranch();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isWished = isInWishlist(product._id);
  const flavourNote = product.availableFlavours?.[0] || 'Fresh Belgian Chocolate';
  const defaultWeight = product.availableWeights?.[0] || '0.5 kg';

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
  const productHref = productSlug ? `/cakes/${encodeURIComponent(productSlug)}` : '/cakes';

  const storeStock = selectedBranch
    ? getProductStockForBranch({ ...product, slug: productSlug }, selectedBranch.branchCode)
    : null;
  const displayPrice = storeStock?.branchPrice ?? product.basePrice;
  const isOutAtStore = Boolean(storeStock && (!storeStock.isAvailable || storeStock.stockCount <= 0));

  const handleOpenPopup = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    openProductModal(product);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      _id: product._id,
      name: product.name,
      slug: productSlug,
      basePrice: product.basePrice,
      images: product.images && product.images.length > 0 ? product.images : ['/Cakes/DSC_3142.JPG'],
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
        productImage: product.images?.[0] || '/Cakes/DSC_3142.JPG',
        productSlug: productSlug,
        selectedWeight: defaultWeight,
        selectedFlavour: flavourNote,
        isEggless: Boolean(product.egglessAvailable),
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
          openProductModal(product);
        }
      }}
      className="group relative flex flex-col h-full bg-transparent select-none transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
    >
      {/* 1. Product Image: Consistent Clean Square Format across all screens */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#FAF6F0] shrink-0">
        <Link
          href={productHref}
          onClick={handleOpenPopup}
          className="block w-full h-full relative"
          aria-label={`View ${product.name}`}
        >
          {(() => {
            const imgSrc = product.images?.[0] || '/Cakes/DSC_3142.JPG';
            const cls = `w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out block ${
              isOutAtStore ? 'opacity-65' : ''
            }`;
            return imgSrc.startsWith('/') ? (
              <Image
                src={imgSrc}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 195px, (max-width: 1024px) 225px, 250px"
                quality={80}
                loading="lazy"
                className={cls}
              />
            ) : (
              <img
                src={imgSrc}
                alt={product.name}
                className={cls}
                loading="lazy"
                decoding="async"
              />
            );
          })()}
          {isOutAtStore && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-red-600/95 text-white text-[9px] font-bold uppercase tracking-wider shadow-xs">
              Out of Stock
            </span>
          )}
        </Link>
      </div>

      {/* 2. Details Under Image (Consistent on mobile, tablet, and desktop) */}
      <div className="pt-2 sm:pt-2.5 flex flex-col gap-0.5 sm:gap-1 flex-1 min-w-0">
        {/* Title */}
        <Link
          href={productHref}
          onClick={handleOpenPopup}
          className="block group/title"
        >
          <h3
            className="font-heading font-black text-[11.5px] xs:text-xs sm:text-[13px] text-[#260A05] group-hover/title:text-amber-800 transition-colors line-clamp-1 leading-snug tracking-tight uppercase"
            title={product.name}
          >
            {product.name}
          </h3>
        </Link>

        {/* Price, Wishlist Icon & Add to Cart Icon */}
        <div className="flex items-center justify-between gap-1 pt-0.5 mt-auto">
          {/* Price */}
          <div className="flex items-baseline gap-0.5 shrink-0">
            <span className="text-[11px] sm:text-xs font-black text-amber-800 font-heading">₹</span>
            <span className="font-heading text-xs xs:text-sm sm:text-base font-black text-[#260A05] leading-none">
              {displayPrice}
            </span>
          </div>

          {/* Action Icons: Inline on touchscreens, hover-revealed on desktop */}
          <div
            className="card-actions-responsive flex items-center gap-1 sm:gap-1.5 shrink-0 transition-opacity duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Wishlist Icon */}
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90 ${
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
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed ${
                justAdded
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-[#260A05] hover:bg-black text-amber-300 hover:text-white shadow-xs'
              }`}
            >
              {justAdded ? (
                <Check className="w-3.5 h-3.5 stroke-[2.8]" />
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
