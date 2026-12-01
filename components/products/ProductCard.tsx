'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Heart, Check, Star } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug?: string;
    description?: string;
    basePrice: number;
    images?: string[];
    availableWeights?: string[];
    availableFlavours?: string[];
    averageRating?: number;
    reviewCount?: number;
    isBestSeller?: boolean;
    isFeatured?: boolean;
    egglessAvailable?: boolean;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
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

  const handleCardClick = (e: React.MouseEvent) => {
    // If the click happened on or inside an interactive action button (Wishlist or Cart), do not navigate
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    router.push(productHref);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      _id: product._id,
      name: product.name,
      slug: productSlug,
      basePrice: product.basePrice,
      images: product.images && product.images.length > 0 ? product.images : ['/Cakes/cake.jpg'],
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
        productImage: product.images?.[0] || '/Cakes/cake.jpg',
        productSlug: productSlug,
        selectedWeight: defaultWeight,
        selectedFlavour: flavourNote,
        isEggless: Boolean(product.egglessAvailable),
        unitPrice: product.basePrice,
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
      onClick={handleCardClick}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if ((e.target as HTMLElement).closest('button')) return;
          e.preventDefault();
          router.push(productHref);
        }
      }}
      className="group relative flex flex-row sm:flex-col items-stretch gap-3 sm:gap-0 h-full p-2.5 sm:p-0 rounded-2xl sm:rounded-none bg-white sm:bg-transparent border border-brand-chocolate/10 sm:border-0 shadow-[0_2px_10px_rgba(50,5,0,0.04)] sm:shadow-none select-none transition-transform duration-300 sm:hover:-translate-y-1 cursor-pointer"
    >
      {/* 1. Product Image: Left square thumbnail on mobile, full square top on tablet/desktop */}
      <div className="relative w-24 h-24 xs:w-28 xs:h-28 sm:w-full sm:h-auto sm:aspect-square overflow-hidden rounded-xl bg-[#FAF6F0] shrink-0">
        <Link
          href={productHref}
          onClick={(e) => {
            // Stop propagation so card click doesn't double-trigger
            e.stopPropagation();
          }}
          className="block w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.images?.[0] || '/Cakes/cake.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out block"
            loading="lazy"
            decoding="async"
          />
        </Link>
      </div>

      {/* 2. Product Details: Right column on mobile, stacked below image on tablet/desktop */}
      <div className="flex-1 min-w-0 sm:pt-2.5 flex flex-col justify-between gap-1.5 sm:gap-1 py-0.5 sm:py-0">
        <div className="space-y-1 min-w-0">
          {/* Title */}
          <Link
            href={productHref}
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="block group/title"
          >
            <h3
              className="font-heading font-bold sm:font-black text-xs xs:text-[13px] text-[#260A05] group-hover/title:text-amber-800 transition-colors line-clamp-2 sm:line-clamp-1 leading-snug tracking-tight uppercase"
              title={product.name}
            >
              {product.name}
            </h3>
          </Link>

          {/* Compact Rating & Portion Metadata on Mobile Horizontal Cards */}
          <div className="flex sm:hidden items-center flex-wrap gap-x-2 gap-y-0.5 text-[10.5px] font-semibold text-brand-chocolate/70">
            {typeof product.averageRating === 'number' && product.averageRating > 0 && (
              <span className="inline-flex items-center gap-0.5 text-amber-800 font-bold">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500 shrink-0" />
                <span>{product.averageRating.toFixed(1)}</span>
              </span>
            )}
            <span className="truncate">{defaultWeight}</span>
            {product.egglessAvailable && (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
                <span>Eggless</span>
              </span>
            )}
          </div>
        </div>

        {/* Bottom Alignment Row: Price + Wishlist & Add to Cart */}
        <div className="flex items-center justify-between gap-2 pt-1 mt-auto">
          {/* Price */}
          <div className="flex items-baseline gap-0.5 shrink-0">
            <span className="text-[11px] sm:text-xs font-black text-amber-800 font-heading">₹</span>
            <span className="font-heading text-sm sm:text-base font-black text-[#260A05] leading-none">
              {product.basePrice}
            </span>
          </div>

          {/* Action Icons: Inline on touch devices, hover-revealed on desktop */}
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
              className={`w-8 h-8 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90 ${
                isWished
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-[#260A05]/70 hover:text-rose-600 hover:bg-neutral-100'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWished ? 'fill-rose-600 stroke-rose-600' : 'stroke-[2]'}`} />
            </button>

            {/* Add to Cart Icon */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAdding}
              aria-label={`Add ${product.name} to Cart`}
              title={justAdded ? 'Added to Cart' : `Add ${product.name} to Cart`}
              className={`w-8 h-8 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-90 ${
                justAdded
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-[#260A05] hover:bg-black text-amber-300 hover:text-white shadow-xs'
              }`}
            >
              {justAdded ? (
                <Check className="w-4 h-4 stroke-[2.8]" />
              ) : (
                <ShoppingBag className="w-4 h-4 stroke-[2]" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
