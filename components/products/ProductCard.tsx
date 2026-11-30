'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Star, Heart, Check, Clock, Sparkles } from 'lucide-react';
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
  const reviewCount = product.reviewCount || 120;
  const flavourNote = product.availableFlavours?.[0] || 'Couverture Chocolate';
  const weights = product.availableWeights?.length ? product.availableWeights : ['0.5 kg', '1 kg', '2 kg'];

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
        selectedWeight: weights[0] || '1 kg',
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
    <div className="group relative flex flex-col justify-between h-full bg-white rounded-3xl border border-amber-900/10 hover:border-amber-500/40 shadow-[0_4px_20px_rgba(70,15,0,0.05)] hover:shadow-[0_16px_36px_rgba(70,15,0,0.12)] hover:-translate-y-1.5 transition-all duration-400 ease-out select-none overflow-hidden">
      
      {/* 1. Cake Image Canvas: Full-bleed cover presentation */}
      <div className="relative aspect-square w-full overflow-hidden bg-amber-50/40 shrink-0">
        <Link
          href={`/cakes/${product.slug}`}
          className="block w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.images?.[0] || '/Cakes/cake.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out block"
            loading="lazy"
          />

          {/* Gentle Warm Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </Link>

        {/* Floating Top Left Badge: Eggless / Bestseller */}
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 pointer-events-none">
          {product.egglessAvailable ? (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-emerald-500/40 text-emerald-800 text-[10.5px] font-black uppercase tracking-wider shadow-sm"
              title="100% Pure Vegetarian / Eggless"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-600 ring-2 ring-emerald-200" />
              <span>Eggless</span>
            </span>
          ) : product.isBestSeller ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-amber-950 font-black text-[10px] uppercase tracking-wider shadow-sm">
              <Sparkles className="w-3 h-3 text-amber-900 fill-amber-900" />
              <span>Bestseller</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md border border-amber-900/10 text-amber-900 font-bold text-[10px] uppercase tracking-wider shadow-xs">
              Fresh Daily
            </span>
          )}
        </div>

        {/* Floating Wishlist Heart Button: Top Right */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 z-20 w-8.5 h-8.5 rounded-full flex items-center justify-center transition-all duration-300 shadow-md backdrop-blur-md cursor-pointer active:scale-90 ${
            isWished
              ? 'bg-rose-600 text-white shadow-rose-200 scale-105'
              : 'bg-white/90 text-stone-700 hover:bg-white hover:text-rose-600 hover:scale-110'
          }`}
        >
          <Heart className={`w-4 h-4 transition-transform duration-200 ${isWished ? 'fill-white stroke-white scale-110' : 'stroke-[2.2]'}`} />
        </button>
      </div>

      {/* 2. Appetizing Cake Details with Bright High-Contrast Font Colors */}
      <div className="p-4 sm:p-4.5 flex flex-col justify-between flex-1 space-y-3">
        <div className="space-y-1.5">
          
          {/* Micro Flavour Kicker & Rating Row */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 font-body truncate">
              {flavourNote}
            </span>

            {/* Rating Pill */}
            <div
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-black shrink-0"
              title={`Rated ${rating.toFixed(1)} out of 5 stars based on ${reviewCount} reviews`}
            >
              <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
              <span>{rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Cake Title in Bold, Bright, High-Contrast Typography */}
          <Link
            href={`/cakes/${product.slug}`}
            className="block group/title"
          >
            <h3
              className="font-heading font-extrabold text-base sm:text-lg text-[#2A0500] group-hover/title:text-amber-600 transition-colors line-clamp-1 leading-snug tracking-tight"
              title={product.name}
            >
              {product.name}
            </h3>
          </Link>

          {/* Portion / Available Sizes Chips */}
          <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
            {weights.slice(0, 3).map((w, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-amber-50/70 border border-amber-200/60 text-[10px] font-bold text-amber-900"
              >
                {w}
              </span>
            ))}
          </div>
        </div>

        {/* 3. Bright Price & Prominent Add to Cart Button */}
        <div className="pt-3 border-t border-amber-900/10 space-y-2">
          <div className="flex items-center justify-between gap-2">
            
            {/* Price Column */}
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-extrabold text-amber-900/70 uppercase tracking-wider font-body">
                Starting at
              </span>
              <div className="flex items-baseline gap-0.5">
                <span className="text-sm font-black text-amber-600 font-heading">₹</span>
                <span className="font-heading text-lg sm:text-xl font-black text-[#2A0500] leading-none">
                  {product.basePrice}
                </span>
              </div>
            </div>

            {/* Bright, Friendly Bakery Add to Cart Button */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAdding}
              className={`font-body font-black inline-flex items-center justify-center gap-1.5 px-4 sm:px-4.5 py-2.5 rounded-full text-xs sm:text-[13px] transition-all duration-300 shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap shrink-0 touch-manipulation min-h-[40px] cursor-pointer ${
                justAdded
                  ? 'bg-emerald-600 text-white shadow-emerald-200'
                  : 'bg-amber-500 hover:bg-amber-600 text-white hover:scale-[1.02]'
              }`}
              title={`Add ${product.name} to Cart`}
              aria-label={`Add ${product.name} to Cart`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Added!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 stroke-[2.2] shrink-0" />
                  <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
                </>
              )}
            </button>
          </div>

          {/* Fresh Delivery Guarantee */}
          <div className="flex items-center justify-between text-[10px] font-bold text-emerald-700 pt-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-600" />
              <span>Baked Fresh Daily</span>
            </span>
            <span className="text-amber-800/80 font-medium">2-Hr Kerala Transit</span>
          </div>
        </div>

      </div>
    </div>
  );
}
