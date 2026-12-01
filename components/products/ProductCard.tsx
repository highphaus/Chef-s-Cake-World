'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Heart, Check } from 'lucide-react';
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
      className="group relative flex flex-col h-full bg-transparent select-none transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
    >
      {/* 1. Cake Image: Clean Square Format (Aspect Square) */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#FAF6F0] shrink-0">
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

        {/* Floating Top Left: Authentic Green Veg / Eggless Emblem if applicable */}
        {product.egglessAvailable && (
          <div className="absolute top-2 left-2 z-20 pointer-events-none">
            <div
              className="w-4.5 h-4.5 rounded-md bg-white/95 border border-emerald-600 flex items-center justify-center shadow-xs"
              title="100% Pure Vegetarian / Eggless"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            </div>
          </div>
        )}
      </div>

      {/* 2. Editorial Details Under Image (No Box Container) */}
      <div className="pt-2 sm:pt-2.5 flex flex-col gap-0.5 sm:gap-1 flex-1">
        {/* Title */}
        <Link
          href={productHref}
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="block group/title"
        >
          <h3
            className="font-heading font-black text-xs sm:text-[13px] text-[#260A05] group-hover/title:text-amber-800 transition-colors line-clamp-1 leading-snug tracking-tight uppercase"
            title={product.name}
          >
            {product.name}
          </h3>
        </Link>

        {/* Price, Wishlist Icon & Add to Cart Icon */}
        <div className="flex items-center justify-between pt-0.5 mt-auto">
          {/* Price */}
          <div className="flex items-baseline gap-0.5">
            <span className="text-[11px] sm:text-xs font-black text-amber-800 font-heading">₹</span>
            <span className="font-heading text-sm sm:text-base font-black text-[#260A05] leading-none">
              {product.basePrice}
            </span>
          </div>

          {/* Action Icons: Wishlist & Add to Cart (Only Icons) */}
          <div className="flex items-center gap-1 sm:gap-1.5" onClick={(e) => e.stopPropagation()}>
            {/* Wishlist Icon */}
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90 ${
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
              disabled={isAdding}
              aria-label={`Add ${product.name} to Cart`}
              title={justAdded ? 'Added to Cart' : `Add ${product.name} to Cart`}
              className={`w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-90 ${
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
