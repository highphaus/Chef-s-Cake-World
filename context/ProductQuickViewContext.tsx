'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface QuickViewProduct {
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
  egglessAvailable?: boolean;
  eggOptionAvailable?: boolean;
  ingredients?: string[];
  allergens?: string[];
  preparationTimeHours?: number;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  averageRating?: number;
  reviewCount?: number;
  itemType?: 'cake' | 'pastry' | 'sweet';
  availableBranches?: string[];
}

interface ProductQuickViewContextType {
  isOpen: boolean;
  product: QuickViewProduct | null;
  preferEggless: boolean;
  openProductModal: (productOrSlug: QuickViewProduct | string, options?: { preferEggless?: boolean }) => void;
  closeProductModal: () => void;
}

const ProductQuickViewContext = createContext<ProductQuickViewContextType | undefined>(undefined);

/** Provides global Quick-View Product Detail popup state so products open over any page. */
export const ProductQuickViewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [product, setProduct] = useState<QuickViewProduct | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [preferEggless, setPreferEggless] = useState(false);

  const openProductModal = useCallback(
    (productOrSlug: QuickViewProduct | string, options?: { preferEggless?: boolean }) => {
      setPreferEggless(Boolean(options?.preferEggless));
      if (typeof productOrSlug === 'string') {
      setIsOpen(true);
      void import('@/lib/productsData').then(({ findMasterProduct, applyAdminProductOverrides, MASTER_PRODUCTS }) => {
        const all = applyAdminProductOverrides(MASTER_PRODUCTS);
        const found =
          all.find((p) => p.slug === productOrSlug || p._id === productOrSlug) ||
          findMasterProduct(productOrSlug);
        setProduct(found);
      });
    } else {
      setProduct(productOrSlug);
      setIsOpen(true);
      void import('@/lib/productsData').then(({ applyAdminProductOverrides, MASTER_PRODUCTS }) => {
        const all = applyAdminProductOverrides(MASTER_PRODUCTS);
        const latest = all.find(
          (p) => p._id === productOrSlug._id || (productOrSlug.slug && p.slug === productOrSlug.slug)
        );
        if (latest) {
          setProduct({ ...productOrSlug, ...latest });
        }
      });
    }
  }, []);

  const closeProductModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <ProductQuickViewContext.Provider value={{ isOpen, product, preferEggless, openProductModal, closeProductModal }}>
      {children}
    </ProductQuickViewContext.Provider>
  );
};

export const useProductQuickView = () => {
  const ctx = useContext(ProductQuickViewContext);
  if (!ctx) {
    throw new Error('useProductQuickView must be used within a ProductQuickViewProvider');
  }
  return ctx;
};
