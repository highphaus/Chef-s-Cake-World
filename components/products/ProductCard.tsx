'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Star, Heart, Check, Sparkles } from 'lucide-react';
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
  const flavourNote = product.availableFlavours?.[0] || 'Artisan Couverture';
  const defaultWeight = product.availableWeights?.[0] || '0.5 kg';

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
    <div className="group relative flex flex-col justify-between h-full bg-white rounded-2xl sm:rounded-3xl border border-amber-900/10 shadow-[0_4px_18px_rgba(50,10,0,0.06)] hover:shadow-[0_20px_40px_rgba(50,10,0,0.14)] hover:-translate-y-1.5 transition-all duration-500 ease-out select-none overflow-hidden">
      
      {/* 1. Cake Image: High-Fashion Editorial Lookbook Portrait (Aspect 3/4) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FAF6F0] shrink-0">
        <Link
          href={`/cakes/${product.slug}`}
          className="block w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.images?.[0] || '/Cakes/cake.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700 ease-out block"
            loading="lazy"
          />

          {/* Gentle Editorial Vignette Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </Link>

        {/* Floating Top Left: Authentic Green Veg / Eggless Emblem or Bestseller */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 pointer-events-none">
          {product.egglessAvailable ? (
            <div
              className="w-5.5 h-5.5 rounded-md bg-white/95 backdrop-blur-md border border-emerald-600 flex items-center justify-center shadow-xs"
              title="100% Pure Vegetarian / Eggless"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            </div>
          ) : null}

          {product.isBestSeller && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 font-black text-[10px] uppercase tracking-wider shadow-xs">
              <Sparkles className="w-2.5 h-2.5 text-amber-950 fill-amber-950" />
              <span>Bestseller</span>
            </span>
          )}
        </div>

        {/* Floating Top Right: Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 z-20 w-8.5 h-8.5 rounded-full flex items-center justify-center transition-all duration-200 shadow-md backdrop-blur-md cursor-pointer active:scale-90 ${
            isWished
              ? 'bg-rose-600 text-white shadow-rose-200 scale-105'
              : 'bg-white/90 text-stone-700 hover:bg-white hover:text-rose-600 hover:scale-105'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWished ? 'fill-white stroke-white' : 'stroke-[2.2]'}`} />
        </button>
      </div>

      {/* 2. High-Fashion Editorial Typography & Details */}
      <div className="p-4 sm:p-5 flex flex-col justify-between flex-1 gap-3.5">
        <div className="space-y-1.5">
          
          {/* Flavour Note & Rating */}
          <div className="flex items-center justify-between gap-1.5 text-xs font-bold text-amber-800">
            <span className="truncate uppercase tracking-[0.18em] font-body text-[10.5px] text-amber-700 font-black">
              {flavourNote}
            </span>
            <div className="flex items-center gap-1 text-amber-900 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span className="font-black text-xs">{rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Cake Title in Bold, High-Fashion Typography */}
          <Link
            href={`/cakes/${product.slug}`}
            className="block group/title"
          >
            <h3
              className="font-heading font-black text-base sm:text-lg text-[#260A05] group-hover/title:text-amber-700 transition-colors line-clamp-1 leading-snug tracking-tight uppercase"
              title={product.name}
            >
              {product.name}
            </h3>
          </Link>

          {/* Portion specification */}
          <p className="text-xs text-[#61453D] font-medium">
            Atelier Size: <span className="font-bold text-[#260A05]">{defaultWeight}</span>
          </p>
        </div>

        {/* 3. Price & High-Fashion Add to Bag Button */}
        <div className="pt-3 border-t border-amber-900/10 flex items-center justify-between gap-2">
          
          {/* Price */}
          <div className="flex items-baseline gap-0.5 min-w-0">
            <span className="text-sm font-black text-amber-700 font-heading">₹</span>
            <span className="font-heading text-lg sm:text-xl font-black text-[#260A05] leading-none">
              {product.basePrice}
            </span>
          </div>

          {/* Couture Action Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className={`font-body font-black inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full text-xs transition-all duration-300 shadow-sm hover:shadow-md active:scale-95 whitespace-nowrap shrink-0 cursor-pointer uppercase tracking-wider ${
              justAdded
                ? 'bg-emerald-600 text-white shadow-emerald-200'
                : 'bg-[#260A05] hover:bg-black text-amber-300 hover:text-white'
            }`}
            title={`Add ${product.name} to Cart`}
            aria-label={`Add ${product.name} to Cart`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 stroke-[2.2]" />
                <span>{isAdding ? 'Adding...' : 'Add to Bag'}</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
