'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Star, Heart, Check } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    description: string;
    basePrice: number;
    images: string[];
    availableWeights: string[];
    availableFlavours?: string[];
    averageRating?: number;
    reviewCount?: number;
    isBestSeller?: boolean;
    isFeatured?: boolean;
    egglessAvailable?: boolean;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isWished = isInWishlist(product._id);
  const rating = product.averageRating || 4.9;
  const flavourNote = product.availableFlavours?.[0] || (product.egglessAvailable ? '100% Pure Eggless' : 'Artisan Couverture');
  const sizeNote = product.availableWeights?.length ? `${product.availableWeights.length} Sizes Available` : 'Fresh Daily';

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
        productSlug: product.slug,
        selectedWeight: product.availableWeights?.[0] || '1 kg',
        selectedFlavour: product.availableFlavours?.[0] || 'Classic',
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
    <div className="group relative flex flex-col justify-between h-full bg-white rounded-2xl sm:rounded-3xl border border-brand-chocolate/10 hover:border-brand-caramel/40 shadow-[0_2px_16px_rgba(50,5,0,0.04)] hover:shadow-[0_16px_36px_rgba(50,5,0,0.1)] hover:-translate-y-1 transition-all duration-500 ease-out select-none overflow-hidden">
      {/* 1. Full-Bleed Image Canvas: Covers entire given space with zero inset border */}
      <div className="relative aspect-square w-full overflow-hidden border-0 bg-brand-cream/10 shrink-0">
        <Link
          href={`/cakes/${product.slug}`}
          className="block w-full h-full"
        >
          <img
            src={product.images?.[0] || '/Cakes/cake.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out block"
          />

          {/* Subtle Gradient Shadow on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </Link>

        {/* Wishlist Button: Floating on top-right of image */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 shadow-md backdrop-blur-md cursor-pointer active:scale-90 ${
            isWished
              ? 'bg-rose-600 text-white hover:bg-rose-700 scale-105'
              : 'bg-white/85 text-brand-chocolate/75 hover:bg-white hover:text-rose-600 hover:scale-110'
          }`}
        >
          <Heart className={`w-4 h-4 transition-transform duration-200 ${isWished ? 'fill-white stroke-white scale-110' : 'stroke-[2.2]'}`} />
        </button>
      </div>

      {/* 2. Editorial Product Information */}
      <div className="p-3 sm:p-3.5 flex flex-col justify-between flex-1">
        <div>
          {/* Micro Category / Flavour Note */}
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-extrabold text-[#853205] tracking-wide uppercase font-body truncate mb-1">
            <span>{flavourNote}</span>
            <span className="text-brand-chocolate/30">&bull;</span>
            <span className="text-brand-chocolate/75 font-semibold lowercase">{sizeNote}</span>
          </div>

          {/* Product Title with Veg Representation Dot & Rating */}
          <div className="flex items-center justify-between gap-1.5">
            <Link
              href={`/cakes/${product.slug}`}
              className="flex items-center gap-1.5 min-w-0 flex-1 group/title"
            >
              {product.egglessAvailable && (
                <span
                  className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[2px] border border-emerald-600 bg-white shrink-0 p-[2px]"
                  title="100% Pure Vegetarian / Eggless"
                  aria-label="Pure Vegetarian"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                </span>
              )}
              <h3
                className="product-title font-body font-semibold text-xs sm:text-sm text-brand-chocolate group-hover/title:text-brand-caramel transition-colors truncate leading-snug tracking-tight"
                title={product.name}
              >
                {product.name}
              </h3>
            </Link>

            {/* Rating next to cake name */}
            <div
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-50/90 border border-amber-200/70 text-brand-chocolate text-[10px] sm:text-[10.5px] font-bold shrink-0"
              title={`Rated ${rating.toFixed(1)} out of 5 stars`}
            >
              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
              <span>{rating.toFixed(1)}</span>
            </div>
          </div>
        </div>

        {/* 3. Luxury Price & Add to Cart Action */}
        <div className="mt-2.5 sm:mt-3 flex items-center justify-between gap-1.5 pt-2 border-t border-brand-chocolate/8">
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] text-brand-chocolate/50 font-medium uppercase tracking-wider font-body truncate">Starting at</span>
            <span className="font-heading text-xs xs:text-sm sm:text-base font-bold text-brand-chocolate leading-none">
              ₹{product.basePrice}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className={`btn font-body font-bold inline-flex items-center justify-center gap-1.5 px-3 xs:px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[10px] xs:text-[11px] sm:text-xs transition-all duration-300 shadow-2xs group/btn active:scale-95 whitespace-nowrap shrink-0 touch-manipulation min-h-[34px] sm:min-h-[38px] cursor-pointer ${
              justAdded
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white'
            }`}
            title={`Add ${product.name} to Cart`}
            aria-label={`Add ${product.name} to Cart`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 shrink-0 group-hover/btn:scale-110 transition-transform" />
                <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
