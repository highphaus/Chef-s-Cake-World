'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Filter,
  Search,
  X,
  SlidersHorizontal,
  ArrowUpDown,
  Sparkles,
  Star,
  Check,
  RotateCcw,
  Cake,
  Cookie,
  UtensilsCrossed,
  Tag
} from 'lucide-react';
import { api } from '@/lib/api';
import ProductCard from '@/components/products/ProductCard';
import ActiveBranchBar from '@/components/common/ActiveBranchBar';
import { useBranch } from '@/context/BranchContext';
import { isProductAvailableAtBranch } from '@/lib/branchesData';
import {
  MASTER_PRODUCTS,
  MASTER_CATEGORIES,
  ProductItem,
  CategoryItem,
  applyAdminProductOverrides,
  resolveMainCategoryAndSubcategory,
  matchesMainCategoryFilter,
} from '@/lib/productsData';

function CakesCatalogueContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { selectedBranch, branchOnlyMode } = useBranch();

  const initialRawCategory = searchParams.get('category') || '';
  const initialRawSubcategory = searchParams.get('subcategory') || '';
  const initialSearch = searchParams.get('search') || '';
  const initialTypeParam = searchParams.get('type') || '';
  const { mainSlug: initialMainCategory, subSlug: initialSubcategory } = resolveMainCategoryAndSubcategory(
    initialRawCategory,
    initialRawSubcategory
  );
  const initialEggless =
    searchParams.get('eggless') === 'true' || initialSubcategory === 'eggless-cakes';

  const resolvedInitialType: 'all' | 'cake' | 'pastry' | 'sweet' =
    initialMainCategory === 'pastries' || initialTypeParam === 'pastry'
      ? 'pastry'
      : initialMainCategory === 'sweets-desserts' || initialTypeParam === 'sweet'
      ? 'sweet'
      : initialTypeParam === 'all' || Boolean(initialSearch)
      ? 'all'
      : 'cake';

  const [categories] = useState<CategoryItem[]>(MASTER_CATEGORIES);
  const [allProducts, setAllProducts] = useState<ProductItem[]>(() => applyAdminProductOverrides(MASTER_PRODUCTS));
  const [loading, setLoading] = useState(false);

  // Filters state
  const [selectedCategory, setSelectedCategory] = useState<string>(initialMainCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(initialSubcategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [itemType, setItemType] = useState<'all' | 'cake' | 'pastry' | 'sweet'>(resolvedInitialType);
  const [egglessOnly, setEgglessOnly] = useState<boolean>(initialEggless);
  const [pricePreset, setPricePreset] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(4000);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedWeight, setSelectedWeight] = useState<string>('');
  const [sortOption, setSortOption] = useState<string>('popularity');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);
  const [desktopFilterOpen, setDesktopFilterOpen] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(64);

  useEffect(() => {
    setVisibleCount(64);
  }, [branchOnlyMode, selectedBranch, itemType, selectedCategory, selectedSubcategory, egglessOnly, searchQuery, pricePreset, maxPrice, minRating, selectedWeight, sortOption]);

  // Sync category, subcategory & type if URL param changes
  useEffect(() => {
    const rawCat = searchParams.get('category') || '';
    const rawSub = searchParams.get('subcategory') || '';
    const typeParam = searchParams.get('type') || '';
    const q = searchParams.get('search');

    const { mainSlug, subSlug } = resolveMainCategoryAndSubcategory(rawCat, rawSub);

    setSelectedCategory(mainSlug);
    setSelectedSubcategory(subSlug);

    if (mainSlug === 'pastries' || typeParam === 'pastry') {
      setItemType('pastry');
    } else if (mainSlug === 'sweets-desserts' || typeParam === 'sweet') {
      setItemType('sweet');
    } else if (typeParam === 'all' || q) {
      setItemType('all');
    } else {
      setItemType('cake');
    }

    if (subSlug === 'eggless-cakes' || searchParams.get('eggless') === 'true') {
      setEgglessOnly(true);
    } else if (!rawCat && !rawSub) {
      setEgglessOnly(false);
    }

    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  // Lock body scroll when mobile filter drawer is open
  useEffect(() => {
    if (mobileFilterOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileFilterOpen]);

  // Load live products from API if online, prioritizing Excel master catalog when legacy DB records lack weightPrices
  useEffect(() => {
    const fetchApiData = async () => {
      try {
        const prodRes = await api.getProducts('limit=200');
        if (prodRes.success && prodRes.products && prodRes.products.length > 0) {
          const syncedApi = prodRes.products
            .filter((p: any) => Boolean(p.weightPrices))
            .map((p: any) => {
              const masterMatch = MASTER_PRODUCTS.find((m) => m.slug === p.slug);
              return {
                ...p,
                images:
                  Array.isArray(p.images) && p.images.length > 0
                    ? p.images
                    : masterMatch?.images || [],
                itemType:
                  p.itemType ||
                  (p.category?.slug === 'pastries'
                    ? 'pastry'
                    : p.category?.slug === 'sweets-desserts'
                    ? 'sweet'
                    : 'cake'),
              };
            });
          if (syncedApi.length > 0) {
            const existingSlugs = new Set(syncedApi.map((p: any) => p.slug));
            const mergedProds = [
              ...syncedApi,
              ...MASTER_PRODUCTS.filter((p) => !existingSlugs.has(p.slug)),
            ];
            setAllProducts(applyAdminProductOverrides(mergedProds));
          }
        }
      } catch {
        // Safe offline fallback
        setAllProducts(applyAdminProductOverrides(MASTER_PRODUCTS));
      }
    };
    fetchApiData();
    const onCatalogUpdate = () => setAllProducts((prev) => applyAdminProductOverrides(prev.length > 0 ? prev : MASTER_PRODUCTS));
    window.addEventListener('ccw:catalog-updated', onCatalogUpdate);
    window.addEventListener('ccw:store-inventory-updated', onCatalogUpdate);
    return () => {
      window.removeEventListener('ccw:catalog-updated', onCatalogUpdate);
      window.removeEventListener('ccw:store-inventory-updated', onCatalogUpdate);
    };
  }, []);

  const activeMainCategory = useMemo(
    () => categories.find((c) => c.slug === selectedCategory) || null,
    [categories, selectedCategory]
  );

  const matchesCategoryFilter = (p: ProductItem, categorySlug: string, subSlug = ''): boolean => {
    return matchesMainCategoryFilter(p, categorySlug, subSlug);
  };

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    // 0. Nearest branch stock filter (when user enabled branch-only browsing)
    if (branchOnlyMode && selectedBranch) {
      result = result.filter((p) => isProductAvailableAtBranch(p, selectedBranch.branchCode));
    }

    // 1. Item Type filter
    if (itemType !== 'all') {
      result = result.filter((p) => {
        if (itemType === 'pastry') return p.itemType === 'pastry' || p.category?.slug === 'pastries';
        if (itemType === 'sweet') return p.itemType === 'sweet' || p.category?.slug === 'sweets-desserts';
        if (itemType === 'cake') return p.itemType === 'cake' || (!['pastries', 'sweets-desserts'].includes(p.category?.slug || ''));
        return true;
      });
    }

    // 2. Category & Subcategory filter
    if (selectedCategory) {
      result = result.filter((p) => matchesCategoryFilter(p, selectedCategory, selectedSubcategory));
    }

    // 3. Eggless filter
    if (egglessOnly) {
      result = result.filter((p) => p.egglessAvailable);
    }

    // 4. Text Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category?.name.toLowerCase().includes(q) ||
          p.availableFlavours?.some((f) => f.toLowerCase().includes(q))
      );
    }

    // 5. Price Preset or Slider
    if (pricePreset === 'under-500') {
      result = result.filter((p) => p.basePrice <= 500);
    } else if (pricePreset === '500-799') {
      result = result.filter((p) => p.basePrice >= 500 && p.basePrice <= 799);
    } else if (pricePreset === '800-1299') {
      result = result.filter((p) => p.basePrice >= 800 && p.basePrice <= 1299);
    } else if (pricePreset === '1300-plus') {
      result = result.filter((p) => p.basePrice >= 1300);
    } else if (maxPrice < 4000) {
      result = result.filter((p) => p.basePrice <= maxPrice);
    }

    // 6. Rating filter
    if (minRating > 0) {
      result = result.filter((p) => (p.averageRating || 0) >= minRating);
    }

    // 7. Weight / Portion filter
    if (selectedWeight) {
      result = result.filter((p) =>
        p.availableWeights?.some((w) => {
          const lw = w.toLowerCase();
          if (selectedWeight === '500g') {
            return lw.includes('500') || lw.includes('0.5');
          }
          return lw.includes(selectedWeight.toLowerCase());
        })
      );
    }

    // 8. Sorting
    result.sort((a, b) => {
      if (sortOption === 'price-asc') return a.basePrice - b.basePrice;
      if (sortOption === 'price-desc') return b.basePrice - a.basePrice;
      if (sortOption === 'popularity') {
        const hasImgA = a.images?.length ? 1 : 0;
        const hasImgB = b.images?.length ? 1 : 0;
        if (hasImgB !== hasImgA) return hasImgB - hasImgA;
        const ratingA = (a.averageRating || 4.5) * 100 + (a.reviewCount || 0);
        const ratingB = (b.averageRating || 4.5) * 100 + (b.reviewCount || 0);
        return ratingB - ratingA;
      }
      // 'newest' or default
      return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
    });

    return result;
  }, [allProducts, branchOnlyMode, selectedBranch, itemType, selectedCategory, selectedSubcategory, egglessOnly, searchQuery, pricePreset, maxPrice, minRating, selectedWeight, sortOption]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  // Active filters count (for badge and drawer header)
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedCategory) count++;
    if (selectedSubcategory) count++;
    if (itemType !== 'cake' && itemType !== 'all') count++;
    if (egglessOnly) count++;
    if (searchQuery.trim()) count++;
    if (pricePreset !== 'all' || maxPrice < 4000) count++;
    if (minRating > 0) count++;
    if (selectedWeight) count++;
    return count;
  }, [selectedCategory, selectedSubcategory, itemType, egglessOnly, searchQuery, pricePreset, maxPrice, minRating, selectedWeight]);

  const clearAllFilters = () => {
    setSelectedCategory('');
    setSelectedSubcategory('');
    setItemType('cake');
    setSearchQuery('');
    setEgglessOnly(false);
    setPricePreset('all');
    setMaxPrice(4000);
    setMinRating(0);
    setSelectedWeight('');
    setSortOption('popularity');
  };

  const handlePricePresetClick = (preset: string) => {
    if (pricePreset === preset) {
      setPricePreset('all');
      setMaxPrice(4000);
    } else {
      setPricePreset(preset);
      if (preset === 'under-500') setMaxPrice(500);
      else if (preset === '500-799') setMaxPrice(799);
      else if (preset === '800-1299') setMaxPrice(1299);
      else if (preset === '1300-plus') setMaxPrice(4000);
    }
  };

  // Reusable Filter Content (Used both in Desktop Sidebar and Mobile Slide-out Drawer)
  const FilterControls = () => (
    <div className="space-y-6">
      {/* 1. Item Department / Type (Cakes vs Pastries vs Sweets) */}
      <div className="space-y-2.5">
        <span className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider flex items-center gap-1.5">
          <UtensilsCrossed className="w-3.5 h-3.5 text-brand-caramel" />
          <span>Product Line</span>
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all', label: 'All Items' },
            { id: 'cake', label: 'All Cakes & Pies' },
            { id: 'pastry', label: 'French Pastries' },
          ].map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => {
                setItemType(type.id as any);
                if (type.id === 'pastry') setSelectedCategory('pastries');
                else if (selectedCategory === 'pastries' || selectedCategory === 'sweets-desserts') {
                  setSelectedCategory('');
                }
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition-all border flex items-center justify-center text-center ${
                itemType === type.id
                  ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-sm'
                  : 'bg-brand-cream/50 text-brand-chocolate/80 border-brand-chocolate/10 hover:bg-brand-peach/40'
              }`}
            >
              <span className="truncate">{type.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Dietary Preference (100% Pure Eggless) */}
      <div className="p-3.5 rounded-2xl bg-brand-cream/60 border border-brand-chocolate/10 space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="eggless-toggle" className="cursor-pointer flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
            <span className="text-xs font-bold text-brand-chocolate">100% Pure Eggless</span>
          </label>
          <input
            id="eggless-toggle"
            type="checkbox"
            checked={egglessOnly}
            onChange={(e) => setEgglessOnly(e.target.checked)}
            className="w-4 h-4 rounded text-brand-caramel accent-brand-chocolate cursor-pointer"
          />
        </div>
        <p className="text-[11px] text-brand-chocolate/65 leading-tight">
          Strictly segregated vegetarian line baked with pure dairy & natural vanilla.
        </p>
      </div>

      {/* 3. Categories & Subcategories Navigation */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider">
            Categories
          </span>
          {selectedCategory && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setSelectedSubcategory('');
              }}
              className="text-[11px] text-brand-caramel font-semibold hover:underline"
            >
              View All
            </button>
          )}
        </div>
        <div className="space-y-1.5 text-xs max-h-80 overflow-y-auto pr-1 scrollbar-thin">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setSelectedSubcategory('');
              setItemType('cake');
            }}
            className={`w-full text-left px-3 py-2 rounded-xl font-medium transition-colors flex items-center justify-between ${
              selectedCategory === '' && itemType === 'cake'
                ? 'bg-brand-chocolate text-brand-gold font-bold'
                : 'text-brand-chocolate/80 hover:bg-brand-peach/40'
            }`}
          >
            <span>All Cake Categories</span>
            <span className="text-[11px] opacity-75">
              {allProducts.filter((p) => p.itemType !== 'pastry' && p.itemType !== 'sweet').length}
            </span>
          </button>

          {categories.map((c) => {
            const count = allProducts.filter((p) => matchesCategoryFilter(p, c.slug)).length;
            const isSelected = selectedCategory === c.slug;

            return (
              <div key={c.slug} className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    const nextCat = isSelected ? '' : c.slug;
                    setSelectedCategory(nextCat);
                    setSelectedSubcategory('');
                    if (nextCat === 'pastries') setItemType('pastry');
                    else if (nextCat === 'sweets-desserts') setItemType('sweet');
                    else setItemType('cake');
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl font-medium transition-colors flex items-center justify-between ${
                    isSelected
                      ? 'bg-brand-chocolate text-brand-gold font-bold shadow-2xs'
                      : 'text-brand-chocolate/80 hover:bg-brand-peach/40'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="truncate">{c.name}</span>
                  </div>
                  {count > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                        isSelected
                          ? 'bg-brand-gold/30 text-brand-gold'
                          : 'bg-brand-chocolate/10 text-brand-chocolate/70'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>

                {isSelected && c.subcategories && c.subcategories.length > 0 && (
                  <div className="pl-3 space-y-1 border-l-2 border-brand-caramel/30 ml-2.5 py-0.5">
                    {c.subcategories.map((sub) => {
                      const subCount = allProducts.filter((p) =>
                        matchesCategoryFilter(p, c.slug, sub.slug)
                      ).length;
                      const isSubSelected = selectedSubcategory === sub.slug;
                      return (
                        <button
                          key={sub.slug}
                          type="button"
                          onClick={() =>
                            setSelectedSubcategory(isSubSelected ? '' : sub.slug)
                          }
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-between ${
                            isSubSelected
                              ? 'bg-brand-caramel text-white shadow-2xs'
                              : 'text-brand-chocolate/75 hover:bg-brand-peach/40 hover:text-brand-chocolate'
                          }`}
                        >
                          <span className="truncate">{sub.name}</span>
                          <span className={`text-[10px] ${isSubSelected ? 'text-white/90' : 'text-brand-chocolate/50'}`}>
                            {subCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Price Filter (Quick Presets & Continuous Slider) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider">
            Price Range
          </span>
          <span className="text-xs font-bold text-brand-caramel">
            {pricePreset === 'under-500'
              ? 'Under ₹500'
              : pricePreset === '500-799'
              ? '₹500 - ₹799'
              : pricePreset === '800-1299'
              ? '₹800 - ₹1,299'
              : pricePreset === '1300-plus'
              ? '₹1,300+'
              : `Up to ₹${maxPrice}`}
          </span>
        </div>

        {/* Quick Price Pills */}
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          {[
            { id: 'under-500', label: 'Under ₹500', desc: 'Fresh Cream & Fruit' },
            { id: '500-799', label: '₹500 - ₹799', desc: 'Chocolate, Special & New' },
            { id: '800-1299', label: '₹800 - ₹1,299', desc: 'Pastries, Pies & 1 kg' },
            { id: '1300-plus', label: '₹1,300+', desc: 'Cheesecakes & Hammer Cake' },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePricePresetClick(preset.id)}
              className={`p-2 rounded-xl text-left border transition-all ${
                pricePreset === preset.id
                  ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                  : 'bg-white text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/30'
              }`}
            >
              <div className="font-bold text-[11px]">{preset.label}</div>
              <div className="text-[9.5px] opacity-75 truncate">{preset.desc}</div>
            </button>
          ))}
        </div>

        {/* Slider */}
        <div className="space-y-1 pt-1">
          <input
            type="range"
            min={99}
            max={4000}
            step={50}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(Number(e.target.value));
              setPricePreset('custom');
            }}
            className="w-full accent-brand-caramel cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-brand-chocolate/50 font-medium">
            <span>₹99</span>
            <span>₹1,500</span>
            <span>₹4,000+</span>
          </div>
        </div>
      </div>

      {/* 5. Minimum Star Rating */}
      <div className="space-y-2">
        <span className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider block">
          Customer Rating
        </span>
        <div className="grid grid-cols-3 gap-1.5 text-xs">
          {[
            { val: 0, label: 'All' },
            { val: 4.5, label: '4.5+ Stars' },
            { val: 4.8, label: '4.8+ Stars' },
          ].map((r) => (
            <button
              key={r.val}
              type="button"
              onClick={() => setMinRating(minRating === r.val ? 0 : r.val)}
              className={`py-1.5 px-2 rounded-xl font-bold border text-center transition-all ${
                minRating === r.val
                  ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-2xs'
                  : 'bg-white text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/30'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6. Portion & Weight Options */}
      <div className="space-y-2">
        <span className="text-xs uppercase font-bold text-brand-chocolate/70 tracking-wider block">
          Portion / Size
        </span>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: '500g', label: '500g' },
            { id: '1 kg', label: '1 kg' },
            { id: '2 kg', label: '2 kg+' },
          ].map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWeight(selectedWeight === w.id ? '' : w.id)}
              className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all ${
                selectedWeight === w.id
                  ? 'bg-brand-chocolate text-brand-gold font-bold'
                  : 'bg-brand-cream/60 text-brand-chocolate hover:bg-brand-peach/50'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 overflow-x-hidden max-w-full">
      {/* Header Banner */}
      <div className="mb-5 sm:mb-8">
        <h1 className="font-heading text-[clamp(1.5rem,4vw,2.75rem)] leading-tight text-brand-chocolate tracking-tight">
          Handcrafted Cakes, Pastries &amp; Sweets
        </h1>
        <p className="text-xs sm:text-base text-brand-chocolate/75 mt-1 sm:mt-2 max-w-2xl font-body leading-relaxed">
          From 70% Callebaut Belgian chocolate truffle cakes to melt-in-mouth individual pastry slices and traditional Indian fusion sweets.
        </p>
      </div>

      <ActiveBranchBar className="mb-6" />

      {/* Top Search & Filter Control Bar */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-brand-chocolate/10 shadow-cake-soft mb-6 sm:mb-8 space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Search cakes, pastries, sweets (e.g. Truffle, Cheesecake, Tiramisu)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm border border-brand-chocolate/20 text-brand-chocolate placeholder:text-brand-chocolate/40 focus:ring-2 focus:ring-brand-caramel focus:border-brand-caramel focus:outline-none transition-all"
            />
            <Search className="w-4 h-4 text-brand-chocolate/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-chocolate/50 hover:text-brand-chocolate p-0.5"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Actions (Mobile & Desktop Filter Toggle + Sort Dropdown) */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
            {/* Mobile Filter Drawer Open/Close Button */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-chocolate text-brand-gold font-bold text-xs shadow-sm hover:bg-brand-caramel transition-all shrink-0 active:scale-95 cursor-pointer"
            >
              {mobileFilterOpen ? <X className="w-3.5 h-3.5" /> : <SlidersHorizontal className="w-3.5 h-3.5" />}
              <span>{mobileFilterOpen ? 'Close Filters' : 'Open Filters'}</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-brand-gold text-brand-chocolate text-[10px] font-black flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Desktop Sidebar Filter Open/Close Button */}
            <button
              type="button"
              onClick={() => setDesktopFilterOpen((prev) => !prev)}
              className={`hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs shadow-sm transition-all shrink-0 active:scale-95 cursor-pointer border ${
                desktopFilterOpen
                  ? 'bg-brand-cream text-brand-chocolate border-brand-chocolate/25 hover:bg-brand-peach/50'
                  : 'bg-brand-chocolate text-brand-gold border-brand-chocolate hover:bg-brand-caramel hover:border-brand-caramel hover:text-white'
              }`}
            >
              {desktopFilterOpen ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Close Filters</span>
                </>
              ) : (
                <>
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Open Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-brand-gold text-brand-chocolate text-[10px] font-black flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </>
              )}
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-chocolate min-w-0 flex-1 sm:flex-initial justify-end">
              <ArrowUpDown className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
              <span className="hidden sm:inline text-brand-chocolate/70">Sort:</span>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="w-full sm:w-auto max-w-full px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl border border-brand-chocolate/20 text-xs bg-white text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-caramel font-medium cursor-pointer truncate"
              >
                <option value="popularity">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Featured / Newest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Horizontal Quick Filter Pills (Responsive on All Devices, Zero Scrollbar) */}
        <div
          className="pt-2 border-t border-brand-chocolate/10 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <button
            type="button"
            onClick={() => {
              setItemType('cake');
              setSelectedCategory('');
              setSelectedSubcategory('');
              setEgglessOnly(false);
              setPricePreset('all');
              setMaxPrice(4000);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 ${
              itemType === 'cake' && !selectedCategory && !egglessOnly && pricePreset === 'all'
                ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                : 'bg-brand-cream/40 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
            }`}
          >
            All Cakes
          </button>

          <button
            type="button"
            onClick={() => {
              setItemType('all');
              setSelectedCategory('');
              setSelectedSubcategory('');
              setEgglessOnly(false);
              setPricePreset('all');
              setMaxPrice(4000);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 ${
              itemType === 'all' && !selectedCategory && !egglessOnly && pricePreset === 'all'
                ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                : 'bg-brand-cream/40 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
            }`}
          >
            All Items
          </button>

          <button
            type="button"
            onClick={() => {
              setItemType('pastry');
              setSelectedCategory('pastries');
              setSelectedSubcategory('');
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 ${
              itemType === 'pastry' || selectedCategory === 'pastries'
                ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                : 'bg-brand-cream/40 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
            }`}
          >
            French Pastries
          </button>

          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setItemType('cake');
                setSelectedCategory(selectedCategory === cat.slug ? '' : cat.slug);
                setSelectedSubcategory('');
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 ${
                selectedCategory === cat.slug
                  ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                  : 'bg-brand-cream/40 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
              }`}
            >
              {cat.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setEgglessOnly(!egglessOnly)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 flex items-center gap-1.5 ${
              egglessOnly
                ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                : 'bg-brand-cream/40 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>100% Pure Eggless</span>
          </button>

          <button
            type="button"
            onClick={() => handlePricePresetClick('under-500')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 ${
              pricePreset === 'under-500'
                ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                : 'bg-brand-cream/40 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
            }`}
          >
            Under ₹500
          </button>

          <button
            type="button"
            onClick={() => setMinRating(minRating === 4.8 ? 0 : 4.8)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 flex items-center gap-1 ${
              minRating === 4.8
                ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                : 'bg-brand-cream/40 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
            }`}
          >
            <Star className="w-3 h-3 fill-current text-brand-caramel" />
            <span>Top Rated (4.8+)</span>
          </button>
        </div>
      </div>

      {/* Active Filter Badges Bar (Shows when any filter is on) */}
      {activeFiltersCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2 p-3 rounded-xl bg-brand-cream/40 border border-brand-chocolate/10 text-xs">
          <span className="font-bold text-brand-chocolate/70 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-brand-caramel" />
            <span>Active Filters:</span>
          </span>

          {itemType !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-chocolate text-brand-gold font-bold">
              <span>{itemType === 'pastry' ? 'Pastries' : itemType === 'sweet' ? 'Sweets & Desserts' : 'Cakes'}</span>
              <button type="button" onClick={() => setItemType('all')} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedCategory && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-chocolate text-brand-gold font-bold">
              <span>{categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('');
                  setSelectedSubcategory('');
                }}
                className="hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedSubcategory && activeMainCategory && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-caramel text-white font-bold">
              <span>
                {activeMainCategory.subcategories.find((s) => s.slug === selectedSubcategory)?.name ||
                  selectedSubcategory}
              </span>
              <button
                type="button"
                onClick={() => setSelectedSubcategory('')}
                className="hover:text-brand-cream"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {egglessOnly && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-700 text-white font-bold">
              <span>100% Eggless</span>
              <button type="button" onClick={() => setEgglessOnly(false)} className="hover:text-emerald-200">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-chocolate text-brand-gold font-bold">
              <span>Search: &ldquo;{searchQuery}&rdquo;</span>
              <button type="button" onClick={() => setSearchQuery('')} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {pricePreset !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-chocolate text-brand-gold font-bold">
              <span>
                {pricePreset === 'under-500'
                  ? 'Under ₹500'
                  : pricePreset === '500-799'
                  ? '₹500 - ₹799'
                  : pricePreset === '800-1299'
                  ? '₹800 - ₹1,299'
                  : '₹1,300+'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPricePreset('all');
                  setMaxPrice(4000);
                }}
                className="hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {minRating > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-chocolate text-brand-gold font-bold">
              <span>{minRating}+ Stars Rated</span>
              <button type="button" onClick={() => setMinRating(0)} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedWeight && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-chocolate text-brand-gold font-bold">
              <span>Size: {selectedWeight}</span>
              <button type="button" onClick={() => setSelectedWeight('')} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={clearAllFilters}
            className="ml-auto text-brand-caramel font-bold hover:underline flex items-center gap-1 py-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
        </div>
      )}

      {/* Main Layout: Collapsible Desktop Sidebar Filter + Full-Width Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* DESKTOP SIDEBAR FILTER (Visible on >= lg only when opened) */}
        {desktopFilterOpen && (
          <aside className="hidden lg:block lg:col-span-1 bg-white rounded-3xl p-6 border border-brand-chocolate/10 shadow-cake-soft sticky top-28">
            <div className="flex items-center justify-between pb-4 border-b border-brand-chocolate/10 mb-6">
              <div className="flex items-center gap-2 text-brand-chocolate font-bold text-sm">
                <Filter className="w-4 h-4 text-brand-caramel" />
                <span>Filters</span>
              </div>
              <div className="flex items-center gap-2">
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-[11px] text-brand-caramel hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDesktopFilterOpen(false)}
                  className="p-1.5 rounded-lg text-brand-chocolate/70 hover:text-brand-chocolate hover:bg-brand-cream transition-colors cursor-pointer"
                  aria-label="Close filters"
                  title="Close filters"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <FilterControls />
          </aside>
        )}

        {/* PRODUCTS MAIN CONTENT AREA */}
        <main className={`${desktopFilterOpen ? 'lg:col-span-3' : 'lg:col-span-4'} space-y-6`}>
          {/* Subcategories Panel inside Selected Main Category */}
          {activeMainCategory && activeMainCategory.subcategories.length > 0 && (
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-brand-chocolate/10 shadow-cake-soft space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-widest font-bold text-brand-caramel block">
                    {activeMainCategory.name}
                  </span>
                  <p className="text-xs sm:text-sm text-brand-chocolate/80 font-medium">
                    {activeMainCategory.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('');
                    setSelectedSubcategory('');
                  }}
                  className="text-xs font-bold text-brand-caramel hover:underline shrink-0"
                >
                  All Main Categories
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedSubcategory('')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                    selectedSubcategory === ''
                      ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                      : 'bg-brand-cream/50 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/50'
                  }`}
                >
                  All {activeMainCategory.name}
                </button>
                {activeMainCategory.subcategories.map((sub) => {
                  const subCount = allProducts.filter((p) =>
                    matchesCategoryFilter(p, activeMainCategory.slug, sub.slug)
                  ).length;
                  const active = selectedSubcategory === sub.slug;
                  return (
                    <button
                      key={sub.slug}
                      type="button"
                      onClick={() => setSelectedSubcategory(active ? '' : sub.slug)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border inline-flex items-center gap-1.5 cursor-pointer ${
                        active
                          ? 'bg-brand-caramel text-white border-brand-caramel shadow-xs'
                          : 'bg-white text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
                      }`}
                    >
                      <span>{sub.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                          active
                            ? 'bg-white/25 text-white'
                            : 'bg-brand-chocolate/10 text-brand-chocolate/70'
                        }`}
                      >
                        {subCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Result Count and Quick Stats */}
          <div className="flex items-center justify-between text-xs font-semibold text-brand-chocolate/75 px-1">
            <span>
              Showing <strong className="text-brand-chocolate font-bold">{visibleProducts.length}</strong> of{' '}
              <strong className="text-brand-chocolate font-bold">{filteredProducts.length}</strong> fresh items
            </span>
            <span className="text-[11px] text-brand-chocolate/50 hidden sm:inline">
              Dispatched fresh within 2 hours
            </span>
          </div>

          {loading ? (
            <div className="py-24 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-semibold text-brand-chocolate">Curating fresh items...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-12 sm:py-20 text-center bg-white rounded-3xl border border-brand-chocolate/10 p-5 sm:p-8 space-y-4 shadow-cake-soft">
              <div className="w-14 h-14 rounded-2xl bg-brand-peach/60 text-brand-caramel flex items-center justify-center mx-auto">
                <Cake className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-lg sm:text-2xl text-brand-chocolate">No items match your selection</h3>
              <p className="text-xs sm:text-sm text-brand-chocolate/70 max-w-md mx-auto leading-relaxed">
                Try loosening your filters, selecting a different price bracket, or clearing the search query to view our complete collection.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-6 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className={`grid grid-cols-2 sm:grid-cols-3 ${desktopFilterOpen ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-3 sm:gap-4 lg:gap-5`}>
                {visibleProducts.map((p) => (
                  <ProductCard key={p._id} product={p as any} />
                ))}
              </div>
              {visibleCount < filteredProducts.length && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => Math.min(prev + 24, filteredProducts.length))}
                    className="px-6 py-2.5 rounded-full bg-brand-chocolate text-brand-gold text-xs sm:text-sm font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm active:scale-95"
                  >
                    Load More ({Math.min(24, filteredProducts.length - visibleCount)} more)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredProducts.length)}
                    className="px-5 py-2.5 rounded-full bg-white border border-brand-chocolate/20 text-brand-chocolate text-xs sm:text-sm font-semibold hover:bg-brand-peach/30 transition-all active:scale-95"
                  >
                    Show All ({filteredProducts.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* MOBILE RESPONSIVE FILTER DRAWER (Slide-over Bottom Sheet / Modal) */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden overflow-hidden">
          {/* Backdrop blur overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer container (Right slide-over) */}
          <div className="fixed inset-y-0 right-0 max-w-full w-full sm:max-w-md bg-white shadow-2xl flex flex-col z-50 transform transition-transform duration-300 ease-in-out">
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-brand-chocolate/10 flex items-center justify-between bg-brand-cream/30">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-brand-caramel" />
                <h2 className="font-heading text-lg text-brand-chocolate font-bold">
                  Filters
                </h2>
                {activeFiltersCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-brand-chocolate text-brand-gold text-[10px] font-black">
                    {activeFiltersCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 rounded-xl text-brand-chocolate hover:bg-brand-peach/40 transition-colors"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-6">
              <FilterControls />
            </div>

            {/* Drawer Sticky Action Footer */}
            <div className="p-4 border-t border-brand-chocolate/10 bg-white flex items-center gap-3 shadow-lg">
              <button
                type="button"
                onClick={clearAllFilters}
                className="py-3 px-4 rounded-xl border border-brand-chocolate/20 text-brand-chocolate font-bold text-xs hover:bg-brand-cream transition-all flex items-center justify-center gap-1.5 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-3 px-5 rounded-xl bg-brand-chocolate text-brand-gold font-bold text-xs hover:bg-brand-caramel hover:text-white transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4 text-brand-caramel" />
                <span>Show {filteredProducts.length} Items</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CakesCataloguePage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      }
    >
      <CakesCatalogueContent />
    </Suspense>
  );
}
