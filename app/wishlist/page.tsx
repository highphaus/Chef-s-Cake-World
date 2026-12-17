'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, ArrowRight, Trash2, Cake } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/products/ProductCard';

export default function WishlistPage() {
  const { wishlist, wishlistCount, clearWishlist } = useWishlist();

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-6 sm:space-y-8 min-h-[60vh]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 sm:pb-5 border-b border-brand-chocolate/12 gap-3 sm:gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold uppercase tracking-wider mb-2">
            <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
            <span>Saved Celebrations</span>
          </div>
          <h1 className="font-heading text-[clamp(1.375rem,3.5vw,2.25rem)] leading-tight text-brand-chocolate font-black">
            My Wishlist ({wishlistCount})
          </h1>
          <p className="text-xs sm:text-sm text-brand-chocolate/75 font-medium mt-1">
            Keep track of your favorite celebration cakes and easily add them to your cart.
          </p>
        </div>

        {wishlistCount > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-700 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 hover:border-rose-600 transition-all cursor-pointer self-start sm:self-auto shadow-2xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Wishlist</span>
          </button>
        )}
      </div>

      {/* Content */}
      {wishlistCount === 0 ? (
        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-brand-chocolate/10 shadow-xs max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto shadow-inner">
            <Heart className="w-8 h-8 stroke-[1.8]" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-heading text-lg sm:text-xl font-bold text-brand-chocolate">
              Your Wishlist is Empty
            </h3>
            <p className="text-xs sm:text-sm text-brand-chocolate/70 max-w-sm mx-auto">
              Explore our handcrafted celebration cakes and tap the heart icon on any cake to save it here.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/cakes"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-chocolate text-brand-gold text-xs sm:text-sm font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm active:scale-95"
            >
              <Cake className="w-4 h-4" />
              <span>Browse Cakes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product as any} />
          ))}
        </div>
      )}
    </div>
  );
}
