'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Cake,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle2,
  X,
  Store,
  ImagePlus,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { api } from '@/lib/api';
import { compressCakeImageToDataUrl } from '@/lib/customCakeConfig';
import {
  MASTER_PRODUCTS,
  MASTER_CATEGORIES,
  ProductItem,
  applyAdminProductOverrides,
  readAdminProductsOverride,
  writeAdminProductsOverride,
} from '@/lib/productsData';

const IMAGE_PRESETS = [
  { label: 'Belgian Chocolate Mirror', path: '/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.webp' },
  { label: 'Chocolate Dutch Truffle', path: '/Cakes/10.jpg.webp' },
  { label: 'Pistachio Nutty Glaze', path: '/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM (1).webp' },
  { label: 'Italian Fudge', path: '/Cakes/Italian fudge.webp' },
  { label: 'Vancho Fantasy', path: '/Cakes/Vancho.webp' },
  { label: 'Red Velvet Cream', path: '/Cakes/Red Velvet.webp' },
  { label: 'White Forest Cherry', path: '/Cakes/White Forest.webp' },
  { label: 'Black Forest Cherry', path: '/Cakes/black forest.webp' },
  { label: 'Alphonso Mango Cream', path: '/Cakes/Mango.webp' },
  { label: 'Caramel Butterscotch Cashew', path: '/Cakes/WhatsApp Image 2026-12-23 at 8.05.34 PM.webp' },
  { label: 'Nutty Bubble Crunch', path: '/Cakes/Nutty Bubble.webp' },
  { label: 'White Truffle Almond', path: '/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM.webp' },
  { label: 'Rainbow Kids Fantasy', path: '/Cakes/9.jpg.webp' },
  { label: 'Choco Pista Nutty', path: '/Cakes/6.webp' },
  { label: 'Strawberry Marble Swirl', path: '/Cakes/11.jpg.webp' },
  { label: 'Mexican Coffee Cake', path: '/Cakes/Mexican coffee.webp' },
  { label: 'Milky Nut Classic', path: '/Cakes/12.webp' },
  { label: 'Choco Butterscotch Crunch', path: '/Cakes/WhatsApp Image 2026-12-23 at 8.57.43 PM.webp' },
  { label: 'Dark Chocochip Ganache', path: '/Cakes/WhatsApp Image 2026-12-23 at 9.01.25 PM.webp' },
  { label: 'Milk Chocolate Truffle', path: '/Cakes/WhatsApp Image 2026-12-23 at 9.12.19 PM.webp' },
  { label: 'Golden Pineapple Drip', path: '/Cakes/WhatsApp Image 2026-12-23 at 9.18.19 PM.webp' },
  { label: 'Ferrero Rocher Praline', path: '/Cakes/WhatsApp Image 2026-12-23 at 9.22.21 PM.webp' },
  { label: 'Raffaello Coconut Cream', path: '/Cakes/WhatsApp Image 2026-12-23 at 9.29.50 PM.webp' },
  { label: 'Custom Theme Cakes', path: '/Hero/Mobiles/06m.webp' },
  { label: 'Christmas Plum Collection', path: '/Hero/Mobiles/07m.webp' },
  { label: 'Rich Plum Cake', path: '/Cakes/Plum cake/Rich Plum.webp' },
  { label: 'Exotic Plum Cake', path: '/Cakes/Plum cake/Exotic plum cake.webp' },
  { label: 'Plum Jealousy Cake', path: '/Cakes/Plum cake/Jealousy.webp' },
  { label: 'Carrot & Dates Plum Cake', path: '/Cakes/Plum cake/Carrot & Dates.webp' },
  { label: 'Banana Plum Cake', path: '/Cakes/Plum cake/banana.webp' },
  { label: 'Pineapple Plum Cake', path: '/Cakes/Plum cake/Pineapple plum.webp' },
  { label: 'Classic Plum Cake', path: '/Cakes/Plum cake/Plum cake.webp' },
  { label: 'Rum Cake', path: '/Cakes/Plum cake/Rum.webp' },
  { label: 'Rum & Raisins Cake', path: '/Cakes/Plum cake/Rum & Raisins.webp' },
];

interface ProductFormState {
  name: string;
  categorySlug: string;
  itemType: 'cake' | 'pastry' | 'sweet';
  basePrice: string;
  description: string;
  weightsText: string;
  flavoursText: string;
  image: string;
  egglessAvailable: boolean;
  eggOptionAvailable: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  allShops: boolean;
  selectedBranches: string[];
}

const DEFAULT_FORM: ProductFormState = {
  name: '',
  categorySlug: 'fresh-cream',
  itemType: 'cake',
  basePrice: '699',
  description: '',
  weightsText: '0.5 kg, 1 kg, 2 kg',
  flavoursText: 'Belgian Chocolate, Vanilla',
  image: '',
  egglessAvailable: true,
  eggOptionAvailable: true,
  isBestSeller: false,
  isFeatured: false,
  allShops: true,
  selectedBranches: [],
};

// Note: default image stays empty unless explicitly set by admin.

export default function AdminProductsPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading } = useAuth();
  const { branches } = useBranch();

  const [apiProducts, setApiProducts] = useState<ProductItem[]>([]);
  const [catalogRevision, setCatalogRevision] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'cake' | 'pastry' | 'sweet'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [form, setForm] = useState<ProductFormState>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/login');
      return;
    }
    if (isAdmin) {
      api
        .getProducts('limit=200')
        .then((res) => {
          if (res?.success && Array.isArray(res.products)) {
            setApiProducts(res.products.filter((p: any) => Boolean(p.weightPrices)));
          }
        })
        .catch(() => {
          // Local catalog remains available
        });
    }
  }, [isAdmin, authLoading, router]);

  const allProducts = useMemo(() => {
    void catalogRevision;
    const apiSlugs = new Set(apiProducts.map((p) => p.slug));
    const combined = [
      ...apiProducts,
      ...MASTER_PRODUCTS.filter((p) => !apiSlugs.has(p.slug)),
    ];
    return applyAdminProductOverrides(combined).filter((p) => p.itemType !== 'pastry');
  }, [apiProducts, catalogRevision]);

  const filteredProducts = useMemo(() => {
    return allProducts.filter((p) => {
      if (typeFilter !== 'all' && p.itemType !== typeFilter) return false;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    });
  }, [allProducts, typeFilter, searchQuery]);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(DEFAULT_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product: ProductItem) => {
    const hasSpecificBranches =
      Array.isArray(product.availableBranches) && product.availableBranches.length > 0;
    setEditingProduct(product);
    setForm({
      name: product.name,
      categorySlug: product.category?.slug || 'fresh-cream',
      itemType: product.itemType || 'cake',
      basePrice: String(product.basePrice || 0),
      description: product.description || '',
      weightsText: (product.availableWeights || ['0.5 kg', '1 kg', '2 kg']).join(', '),
      flavoursText: (product.availableFlavours || []).join(', '),
      image: product.images?.[0] || '',
      egglessAvailable: Boolean(product.egglessAvailable),
      eggOptionAvailable: product.eggOptionAvailable !== false,
      isBestSeller: Boolean(product.isBestSeller),
      isFeatured: Boolean(product.isFeatured),
      allShops: !hasSpecificBranches,
      selectedBranches: hasSpecificBranches ? [...(product.availableBranches || [])] : [],
    });
    setModalOpen(true);
  };

  const toggleBranchSelection = (code: string) => {
    setForm((prev) => {
      const exists = prev.selectedBranches.includes(code);
      const next = exists
        ? prev.selectedBranches.filter((c) => c !== code)
        : [...prev.selectedBranches, code];
      return { ...prev, selectedBranches: next };
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');

    const matchedCat = MASTER_CATEGORIES.find((c) => c.slug === form.categorySlug);
    const weights = form.weightsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const flavours = form.flavoursText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const availableBranches = form.allShops ? [] : form.selectedBranches;

    const cleanSlug =
      editingProduct?.slug ||
      `${form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${Date.now().toString(36)}`;

    const productItem: ProductItem = {
      _id: editingProduct?._id || `prod_${Date.now()}`,
      name: form.name.trim(),
      slug: cleanSlug,
      description: form.description.trim() || 'Freshly baked with rich cream and quality ingredients.',
      category: {
        name: matchedCat?.name || 'Celebration Cakes',
        slug: form.categorySlug,
      },
      basePrice: Number(form.basePrice) || 499,
      images: form.image.trim() ? [form.image.trim()] : [],
      availableWeights: weights.length > 0 ? weights : ['0.5 kg', '1 kg'],
      availableFlavours: flavours,
      egglessAvailable: form.egglessAvailable,
      eggOptionAvailable: form.eggOptionAvailable,
      isBestSeller: form.isBestSeller,
      isFeatured: form.isFeatured,
      averageRating: editingProduct?.averageRating || 4.9,
      reviewCount: editingProduct?.reviewCount || 12,
      itemType: form.itemType,
      availableBranches,
    };

    try {
      const isMongoId = Boolean(editingProduct?._id && /^[0-9a-fA-F]{24}$/.test(editingProduct._id));
      const apiPayload = {
        name: productItem.name,
        slug: productItem.slug,
        description: productItem.description,
        category: form.categorySlug,
        itemType: productItem.itemType,
        basePrice: productItem.basePrice,
        images: productItem.images,
        availableWeights: productItem.availableWeights,
        availableFlavours: productItem.availableFlavours,
        egglessAvailable: productItem.egglessAvailable,
        eggOptionAvailable: productItem.eggOptionAvailable,
        isBestSeller: productItem.isBestSeller,
        isFeatured: productItem.isFeatured,
        availableBranches,
      };

      if (editingProduct && isMongoId) {
        await api.updateProduct(editingProduct._id, apiPayload).catch(() => null);
      } else if (!editingProduct) {
        const res = await api.createProduct(apiPayload).catch(() => null);
        if (res?.success && res.product?._id) {
          productItem._id = res.product._id;
        }
      }

      const override = readAdminProductsOverride();
      if (editingProduct) {
        override.updated[editingProduct._id] = productItem;
        override.updated[editingProduct.slug] = productItem;
        setFeedback(`Updated "${productItem.name}" successfully.`);
      } else {
        override.added = [productItem, ...override.added];
        setFeedback(`Added new item "${productItem.name}" to the storefront.`);
      }
      writeAdminProductsOverride(override);
      setCatalogRevision((r) => r + 1);
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (/^[0-9a-fA-F]{24}$/.test(deleteTarget._id)) {
      await api.deleteProduct(deleteTarget._id).catch(() => null);
    }
    const override = readAdminProductsOverride();
    override.added = override.added.filter((p) => p._id !== deleteTarget._id);
    if (!override.deletedIds.includes(deleteTarget._id)) {
      override.deletedIds.push(deleteTarget._id);
    }
    if (deleteTarget.slug && !override.deletedIds.includes(deleteTarget.slug)) {
      override.deletedIds.push(deleteTarget.slug);
    }
    writeAdminProductsOverride(override);
    setCatalogRevision((r) => r + 1);
    setFeedback(`Deleted "${deleteTarget.name}".`);
    setDeleteTarget(null);
  };

  if (authLoading || !isAdmin) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-brand-chocolate">Loading product manager...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-chocolate/10">
        <div>
          <div className="flex items-center gap-2">
            <Cake className="w-5 h-5 sm:w-6 sm:h-6 text-brand-caramel shrink-0" />
            <h1 className="font-heading text-[clamp(1.25rem,3.2vw,1.875rem)] leading-tight text-brand-chocolate">
              Cakes Catalog Manager ({allProducts.length})
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-brand-chocolate/70 mt-1">
            Add new cakes, edit prices or weights, delete items, and choose which shops stock each cake.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Cake</span>
          </button>
          <Link
            href="/admin/branches"
            className="px-3.5 py-2.5 rounded-xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 text-xs font-bold hover:bg-brand-peach/70 flex items-center gap-1.5"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Manage Shops ({branches.length})</span>
          </Link>
          <Link
            href="/admin"
            className="px-3.5 py-2.5 rounded-xl bg-white border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-cream"
          >
            &larr; Dashboard
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-caramel shrink-0" />
            <span>{feedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            className="text-brand-chocolate/60 hover:text-brand-chocolate cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Type Filter */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-brand-chocolate/10 shadow-cake-soft flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="w-4 h-4 text-brand-chocolate/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by cake name or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm border border-brand-chocolate/20 text-brand-chocolate focus:outline-none focus:ring-1 focus:ring-brand-caramel"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'cake', 'pastry', 'sweet'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer ${
                typeFilter === t
                  ? 'bg-brand-chocolate text-brand-gold'
                  : 'bg-brand-cream text-brand-chocolate hover:bg-brand-peach'
              }`}
            >
              {t === 'all' ? 'All Items' : `${t}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {filteredProducts.map((product) => {
          const shopCount = product.availableBranches?.length;
          return (
            <div
              key={product._id}
              className="bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-cake-soft flex flex-col justify-between gap-3"
            >
              <div className="flex gap-3 items-start">
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-brand-cream shrink-0 border border-brand-chocolate/10"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#FAF6F0] border border-brand-chocolate/10 flex items-center justify-center text-brand-caramel shrink-0">
                    <Cake className="w-7 h-7" />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-brand-peach text-brand-chocolate truncate">
                      {product.category?.name || product.itemType}
                    </span>
                    <span className="font-heading text-sm font-extrabold text-brand-chocolate shrink-0">
                      ₹{product.basePrice}
                    </span>
                  </div>
                  <h3 className="font-heading text-sm sm:text-base font-bold text-brand-chocolate line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-[11px] text-brand-chocolate/70 line-clamp-2">
                    {product.description}
                  </p>
                  <p className="text-[10px] font-semibold text-brand-caramel pt-0.5">
                    {shopCount && shopCount > 0
                      ? `Available at ${shopCount} selected shop(s)`
                      : 'Available at All Shops'}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-brand-chocolate/10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(product)}
                  className="flex-1 py-2 px-3 rounded-xl bg-brand-cream hover:bg-brand-peach text-brand-chocolate font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(product)}
                  className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-brand-chocolate/15 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-brand-chocolate/10 flex items-center justify-between bg-brand-cream/40 shrink-0">
              <h2 className="font-heading text-lg font-bold text-brand-chocolate">
                {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Cake or Pastry'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-brand-peach text-brand-chocolate cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Classic Belgian Chocolate Cake"
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Base Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.basePrice}
                    onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Category</label>
                  <select
                    value={form.categorySlug}
                    onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate bg-white"
                  >
                    {MASTER_CATEGORIES.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Item Type</label>
                  <select
                    value={form.itemType}
                    onChange={(e) => setForm({ ...form, itemType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate bg-white"
                  >
                    <option value="cake">Cake</option>
                    <option value="pastry">Pastry Slice / Box</option>
                    <option value="sweet">Dessert / Sweet</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe flavors, frosting, and sponge details..."
                  className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Weights / Pack Sizes</label>
                  <input
                    type="text"
                    value={form.weightsText}
                    onChange={(e) => setForm({ ...form, weightsText: e.target.value })}
                    placeholder="0.5 kg, 1 kg, 2 kg"
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Flavours</label>
                  <input
                    type="text"
                    value={form.flavoursText}
                    onChange={(e) => setForm({ ...form, flavoursText: e.target.value })}
                    placeholder="Belgian Chocolate, Classic"
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-brand-chocolate block mb-1">Preset Photo</label>
                    <select
                      value={IMAGE_PRESETS.some((p) => p.path === form.image) ? form.image : ''}
                      onChange={(e) => {
                        if (e.target.value) setForm({ ...form, image: e.target.value });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate bg-white"
                    >
                      <option value="">Custom path / upload</option>
                      {IMAGE_PRESETS.map((preset) => (
                        <option key={preset.path} value={preset.path}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-brand-chocolate block mb-1">Image Path / URL</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={form.image}
                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                        placeholder="/Cakes/... or upload"
                        className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                      />
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await compressCakeImageToDataUrl(file);
                            setForm((prev) => ({ ...prev, image: dataUrl }));
                          } finally {
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-2 rounded-xl bg-brand-cream border border-brand-chocolate/20 text-brand-chocolate hover:bg-brand-peach text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        title="Upload Photo from Device"
                      >
                        <ImagePlus className="w-3.5 h-3.5 text-brand-caramel" />
                        <span>Upload</span>
                      </button>
                    </div>
                  </div>
                </div>
                {form.image.trim() && (
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-brand-cream/40 border border-brand-chocolate/10">
                    <img
                      src={form.image.trim()}
                      alt="Product preview"
                      className="w-14 h-14 rounded-lg object-cover border border-brand-chocolate/15 bg-white"
                    />
                    <span className="text-[11px] font-semibold text-brand-chocolate/75 truncate">
                      Selected product photo preview
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-semibold text-brand-chocolate">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.egglessAvailable}
                    onChange={(e) => setForm({ ...form, egglessAvailable: e.target.checked })}
                    className="accent-brand-chocolate"
                  />
                  <span>Eggless Available</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.eggOptionAvailable}
                    onChange={(e) => setForm({ ...form, eggOptionAvailable: e.target.checked })}
                    className="accent-brand-chocolate"
                  />
                  <span>With Egg Option</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                    className="accent-brand-chocolate"
                  />
                  <span>Best Seller</span>
                </label>
              </div>

              {/* Shop Availability Selector */}
              <div className="p-3.5 rounded-2xl bg-brand-cream/50 border border-brand-chocolate/10 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-chocolate">
                    Available at Shops (For PIN Code Shopping)
                  </span>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-brand-caramel cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.allShops}
                      onChange={(e) => setForm({ ...form, allShops: e.target.checked })}
                      className="accent-brand-chocolate"
                    />
                    <span>All Active Shops</span>
                  </label>
                </div>

                {!form.allShops && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {branches.map((branch) => {
                      const checked = form.selectedBranches.includes(branch.branchCode);
                      return (
                        <label
                          key={branch.branchCode}
                          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                            checked
                              ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate'
                              : 'bg-white text-brand-chocolate border-brand-chocolate/15'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleBranchSelection(branch.branchCode)}
                            className="accent-brand-gold"
                          />
                          <span className="truncate">{branch.shortName}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-brand-chocolate/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate hover:bg-brand-cream cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-brand-chocolate/15 space-y-4 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-heading text-lg font-bold text-brand-chocolate">
              Delete {deleteTarget.name}?
            </h3>
            <p className="text-xs text-brand-chocolate/75">
              This removes the item from customer catalogs and homepage carousels.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate hover:bg-brand-cream cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Delete Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
