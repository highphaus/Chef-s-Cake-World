'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Store,
  PackageCheck,
  ShoppingBag,
  MapPin,
  Search,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
  Save,
  X,
  Phone,
  Clock,
  ShieldCheck,
  ImagePlus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { api } from '@/lib/api';
import {
  CUSTOM_INSPIRATION_PRESETS,
  compressCakeImageToDataUrl,
} from '@/lib/customCakeConfig';
import {
  StoreStockEntry,
  readStoreInventory,
  writeStoreInventory,
  getProductStockForBranch,
} from '@/lib/branchesData';
import {
  MASTER_PRODUCTS,
  MASTER_CATEGORIES,
  ProductItem,
  applyAdminProductOverrides,
  readAdminProductsOverride,
  writeAdminProductsOverride,
} from '@/lib/productsData';
import {
  readLocalOrderRecords,
  mergeOrdersByOrderNumber,
  deleteLocalOrderRecord,
} from '@/lib/orderLedger';
import OrderDetailsModal from '@/components/admin/OrderDetailsModal';
import OrderEditModal from '@/components/admin/OrderEditModal';

export default function StoreAdminPanelPage() {
  const params = useParams();
  const router = useRouter();
  const rawCode = String(params?.branchCode || '').toUpperCase().trim();

  const { user, isAdmin, isMainAdmin, isStoreManager, loading: authLoading } = useAuth();
  const { branches, updateBranch } = useBranch();

  const activeBranch = useMemo(
    () =>
      branches.find((b) => b.branchCode.toUpperCase() === rawCode) ||
      branches.find((b) => b._id === rawCode) ||
      branches[0],
    [branches, rawCode]
  );

  const branchCode = activeBranch?.branchCode || rawCode || 'CCW-KL-07';

  const [activeTab, setActiveTab] = useState<'stock' | 'orders' | 'settings'>('stock');
  const [catalogRevision, setCatalogRevision] = useState(0);
  const [inventoryMap, setInventoryMap] = useState<Record<string, StoreStockEntry>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock' | 'low' | 'out' | 'cake' | 'pastry'>('all');
  const [savingAll, setSavingAll] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Store Orders state
  const [storeOrders, setStoreOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [detailOrder, setDetailOrder] = useState<any | null>(null);
  const [editOrder, setEditOrder] = useState<any | null>(null);

  const handleDeleteStoreOrder = async (ord: any) => {
    const label = ord?.orderNumber || ord?._id || 'this order';
    if (!window.confirm(`Delete order ${label}? This action cannot be undone.`)) return;
    try {
      const targetId =
        ord._id && !String(ord._id).startsWith('local_') ? ord._id : ord.orderNumber;
      if (targetId) {
        await api.deleteOrder(targetId).catch((e: any) => {
          if (ord._id && !String(ord._id).startsWith('local_')) throw e;
        });
      }
      deleteLocalOrderRecord(ord.orderNumber, ord._id);
      setStoreOrders((prev) =>
        prev.filter((o) => o.orderNumber !== ord.orderNumber && o._id !== ord._id)
      );
      setFeedback(`Order ${label} deleted successfully.`);
    } catch (err: any) {
      setFeedback(err?.message || `Could not delete order ${label}.`);
    }
  };

  // Store Settings state
  const [phoneInput, setPhoneInput] = useState('');
  const [hoursInput, setHoursInput] = useState('');
  const [feeInput, setFeeInput] = useState('40');
  const [pincodesInput, setPincodesInput] = useState('');

  // Quick Add Store Item modal
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('599');
  const [newItemCategory, setNewItemCategory] = useState('fresh-cream');
  const [newItemType, setNewItemType] = useState<'cake' | 'pastry' | 'sweet'>('cake');
  const [newItemStock, setNewItemStock] = useState('15');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemImage, setNewItemImage] = useState('');
  const itemImageFileRef = useRef<HTMLInputElement>(null);
  const rowImageFileRef = useRef<HTMLInputElement>(null);
  const [imageTargetProduct, setImageTargetProduct] = useState<ProductItem | null>(null);

  // Auth & store access guard
  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      router.push('/login');
      return;
    }
    if (isStoreManager && user?.branchCode && user.branchCode.toUpperCase() !== branchCode.toUpperCase()) {
      router.replace(`/admin/store/${user.branchCode}`);
    }
  }, [authLoading, isAdmin, isStoreManager, user, branchCode, router]);

  // Sync store details form when branch loads
  useEffect(() => {
    if (!activeBranch) return;
    setPhoneInput(activeBranch.phone || '');
    setHoursInput(activeBranch.openingHours || '09:00 AM - 10:30 PM');
    setFeeInput(String(activeBranch.defaultDeliveryFee ?? 40));
    setPincodesInput((activeBranch.serviceablePincodes || []).join(', '));
  }, [activeBranch]);

  const catalogProducts = useMemo(() => {
    void catalogRevision;
    return applyAdminProductOverrides(MASTER_PRODUCTS);
  }, [catalogRevision]);

  // Load store inventory (merge live API + localStorage + defaults)
  useEffect(() => {
    if (!branchCode) return;

    const initialMap: Record<string, StoreStockEntry> = {};
    for (const p of catalogProducts) {
      initialMap[p.slug || p._id] = getProductStockForBranch(p, branchCode);
    }
    const stored = readStoreInventory(branchCode);
    for (const [k, v] of Object.entries(stored)) {
      initialMap[k] = v;
    }
    setInventoryMap(initialMap);

    api
      .getBranchInventory(branchCode)
      .then((res) => {
        if (res?.success && Array.isArray(res.inventory) && res.inventory.length > 0) {
          setInventoryMap((prev) => {
            const next = { ...prev };
            for (const doc of res.inventory) {
              next[doc.productKey] = {
                isAvailable: Boolean(doc.isAvailable) && Number(doc.stockCount) > 0,
                stockCount: Number(doc.stockCount ?? 20),
                dailyCapacity: Number(doc.dailyCapacity ?? 50),
                branchPrice: doc.branchPrice ?? undefined,
                updatedAt: doc.lastUpdated,
              };
            }
            return next;
          });
        }
      })
      .catch(() => {
        // Local inventory state remains ready
      });
  }, [branchCode, catalogProducts]);

  // Load orders scoped to this store (merged with local WhatsApp ledger without overwriting existing data)
  useEffect(() => {
    if (!isAdmin || !activeBranch) return;
    const matchLocalBranchOrders = () => {
      const short = activeBranch.shortName?.toLowerCase() || '';
      const code = branchCode.toUpperCase();
      return readLocalOrderRecords().filter((ord) => {
        const bCode = String(ord?.branch?.branchCode || ord?.branch?.branchId || '').toUpperCase();
        const bName = String(ord?.branch?.branchName || '').toLowerCase();
        return bCode === code || (short && bName.includes(short));
      });
    };

    const loadStoreOrders = async () => {
      setLoadingOrders(true);
      const localOrders = matchLocalBranchOrders();
      try {
        const res = await api.getBranchOrders(branchCode);
        if (res?.success && Array.isArray(res.orders)) {
          setStoreOrders(mergeOrdersByOrderNumber(res.orders, localOrders));
          setLoadingOrders(false);
          return;
        }
      } catch {
        // Real store orders unavailable offline
      }
      setStoreOrders(localOrders);
      setLoadingOrders(false);
    };
    loadStoreOrders();
    const onOrdersUpdated = () => {
      setStoreOrders((prev) => mergeOrdersByOrderNumber(prev, matchLocalBranchOrders()));
    };
    window.addEventListener('ccw:orders-updated', onOrdersUpdated);
    return () => window.removeEventListener('ccw:orders-updated', onOrdersUpdated);
  }, [isAdmin, branchCode, activeBranch]);

  const updateRowState = (key: string, patch: Partial<StoreStockEntry>) => {
    setInventoryMap((prev) => {
      const curr = prev[key] || { isAvailable: true, stockCount: 20, dailyCapacity: 50 };
      const nextCount = patch.stockCount !== undefined ? Math.max(0, patch.stockCount) : curr.stockCount;
      const nextAvailable =
        patch.isAvailable !== undefined
          ? patch.isAvailable
          : patch.stockCount !== undefined
          ? nextCount > 0
          : curr.isAvailable;

      return {
        ...prev,
        [key]: {
          ...curr,
          ...patch,
          stockCount: patch.isAvailable === false && patch.stockCount === undefined ? 0 : nextCount === 0 && patch.isAvailable === true ? 10 : nextCount,
          isAvailable: nextAvailable,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const persistSingleRow = async (product: ProductItem) => {
    const key = product.slug || product._id;
    const entry = inventoryMap[key] || { isAvailable: true, stockCount: 20, dailyCapacity: 50 };

    const nextMap = { ...readStoreInventory(branchCode), ...inventoryMap, [key]: entry };
    writeStoreInventory(branchCode, nextMap);

    try {
      await api.updateBranchInventory(branchCode, {
        productKey: key,
        productId: product._id,
        isAvailable: entry.isAvailable && entry.stockCount > 0,
        stockCount: entry.stockCount,
        dailyCapacity: entry.dailyCapacity,
        branchPrice: entry.branchPrice ?? null,
      });
    } catch {
      // Saved locally immediately
    }
    setFeedback(`Saved stock for "${product.name}" at ${activeBranch?.shortName || branchCode}.`);
  };

  const handleSaveAllStock = async () => {
    setSavingAll(true);
    setFeedback('');
    try {
      writeStoreInventory(branchCode, inventoryMap);
      const items = catalogProducts.map((p) => {
        const key = p.slug || p._id;
        const entry = inventoryMap[key] || { isAvailable: true, stockCount: 20, dailyCapacity: 50 };
        return {
          productKey: key,
          productId: p._id,
          isAvailable: entry.isAvailable && entry.stockCount > 0,
          stockCount: entry.stockCount,
          dailyCapacity: entry.dailyCapacity,
          branchPrice: entry.branchPrice ?? null,
        };
      });
      await api.updateBranchInventory(branchCode, { items }).catch(() => null);
      setFeedback(`All stock updates saved for ${activeBranch?.shortName || branchCode}. Customers browsing this PIN now see updated stock.`);
    } finally {
      setSavingAll(false);
    }
  };

  const handleMarkAllInStock = () => {
    const next: Record<string, StoreStockEntry> = { ...inventoryMap };
    for (const p of catalogProducts) {
      const key = p.slug || p._id;
      const existing = next[key];
      next[key] = {
        ...existing,
        isAvailable: true,
        stockCount: existing && existing.stockCount > 0 ? existing.stockCount : 15,
        dailyCapacity: existing?.dailyCapacity || 50,
        updatedAt: new Date().toISOString(),
      };
    }
    setInventoryMap(next);
    writeStoreInventory(branchCode, next);
    setFeedback(`Marked all items In Stock at ${activeBranch?.shortName || branchCode}.`);
  };

  const handleAddStoreItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const matchedCat = MASTER_CATEGORIES.find((c) => c.slug === newItemCategory);
    const qty = Math.max(0, Number(newItemStock) || 15);
    const price = Math.max(1, Number(newItemPrice) || 499);
    const slug = `${newItemName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString(36)}`;

    const createdItem: ProductItem = {
      _id: `store_prod_${Date.now()}`,
      name: newItemName.trim(),
      slug,
      description: newItemDesc.trim() || `Freshly prepared at our ${activeBranch?.shortName || branchCode} kitchen.`,
      category: {
        name: matchedCat?.name || 'Celebration Cakes',
        slug: newItemCategory,
      },
      basePrice: price,
      images: [
        newItemImage.trim() || '/Cakes/black forest.webp',
      ],
      availableWeights: newItemType === 'pastry' ? ['1 Slice', 'Box of 2', 'Box of 4'] : ['0.5 kg', '1 kg', '2 kg'],
      availableFlavours: ['Signature Flavor'],
      egglessAvailable: true,
      eggOptionAvailable: true,
      averageRating: 4.9,
      reviewCount: 1,
      itemType: newItemType,
      availableBranches: [branchCode],
    };

    const override = readAdminProductsOverride();
    override.added = [createdItem, ...override.added];
    writeAdminProductsOverride(override);

    const stockEntry: StoreStockEntry = {
      isAvailable: qty > 0,
      stockCount: qty,
      dailyCapacity: Math.max(qty, 50),
      branchPrice: price,
      updatedAt: new Date().toISOString(),
    };
    const nextMap = { ...inventoryMap, [slug]: stockEntry };
    setInventoryMap(nextMap);
    writeStoreInventory(branchCode, nextMap);

    await api
      .createProduct({
        ...createdItem,
        category: newItemCategory,
      })
      .catch(() => null);

    setCatalogRevision((r) => r + 1);
    setAddItemOpen(false);
    setNewItemName('');
    setNewItemDesc('');
    setNewItemImage('');
    setFeedback(`Added "${createdItem.name}" to ${activeBranch?.shortName || branchCode} store stock.`);
  };

  const handleAssignProductImage = async (product: ProductItem, imageUrl: string) => {
    const clean = imageUrl.trim();
    if (!clean) return;
    const override = readAdminProductsOverride();
    const key = product.slug || product._id;
    override.updated[key] = {
      ...(override.updated[key] || {}),
      images: [clean],
    };
    writeAdminProductsOverride(override);
    if (/^[0-9a-fA-F]{24}$/.test(product._id)) {
      await api.updateProduct(product._id, { images: [clean] }).catch(() => null);
    }
    setCatalogRevision((r) => r + 1);
    setFeedback(`Updated photo for "${product.name}".`);
  };

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBranch) return;
    const parsedPins = Array.from(
      new Set(
        pincodesInput
          .split(/[\s,;]+/)
          .map((p) => p.replace(/\D/g, '').trim())
          .filter((p) => p.length === 6)
      )
    );
    await updateBranch(branchCode, {
      phone: phoneInput.trim(),
      openingHours: hoursInput.trim(),
      defaultDeliveryFee: Number(feeInput) || 40,
      serviceablePincodes: parsedPins,
    });
    setFeedback(`Updated store contact details and ${parsedPins.length} delivery PIN codes for ${activeBranch.shortName}.`);
  };

  const handleOrderStatusChange = async (orderId: string, nextStatus: string) => {
    setStoreOrders((prev) =>
      prev.map((o) => (o._id === orderId ? { ...o, orderStatus: nextStatus } : o))
    );
    await api.updateOrderStatus(orderId, nextStatus, `Updated by ${activeBranch?.shortName || branchCode} Store Panel`).catch(() => null);
    setFeedback(`Order status updated to "${nextStatus}".`);
  };

  const filteredProducts = useMemo(() => {
    return catalogProducts.filter((p) => {
      const key = p.slug || p._id;
      const stock = inventoryMap[key] || { isAvailable: true, stockCount: 20, dailyCapacity: 50 };
      const available = stock.isAvailable && stock.stockCount > 0;

      if (stockFilter === 'in-stock' && !available) return false;
      if (stockFilter === 'out' && available) return false;
      if (stockFilter === 'low' && (!available || stock.stockCount > 5)) return false;
      if (stockFilter === 'cake' && p.itemType !== 'cake') return false;
      if (stockFilter === 'pastry' && p.itemType !== 'pastry') return false;

      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q)
      );
    });
  }, [catalogProducts, inventoryMap, stockFilter, searchQuery]);

  const stockStats = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    for (const p of catalogProducts) {
      const entry = inventoryMap[p.slug || p._id] || { isAvailable: true, stockCount: 20 };
      if (!entry.isAvailable || entry.stockCount <= 0) outOfStock++;
      else {
        inStock++;
        if (entry.stockCount <= 5) lowStock++;
      }
    }
    return { total: catalogProducts.length, inStock, lowStock, outOfStock };
  }, [catalogProducts, inventoryMap]);

  if (authLoading || !isAdmin) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-brand-chocolate">Loading store admin panel...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Top Store Admin Header */}
      <div className="bg-brand-chocolate text-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-7 shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-brand-gold text-brand-chocolate text-[10px] font-black uppercase tracking-wider">
                {branchCode}
              </span>
              <span className="text-[11px] font-semibold text-amber-200 uppercase tracking-wider">
                Store Admin Panel
              </span>
            </div>
            <h1 className="font-heading text-[clamp(1.375rem,3.4vw,2rem)] leading-tight font-bold">
              {activeBranch?.name || `Store ${branchCode}`}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/80">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <span>{activeBranch?.address || activeBranch?.city}</span>
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <span>{activeBranch?.phone}</span>
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <span>{activeBranch?.openingHours}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isMainAdmin && (
              <>
                <select
                  value={branchCode}
                  onChange={(e) => router.push(`/admin/store/${e.target.value}`)}
                  className="px-3 py-2 rounded-xl bg-white text-brand-chocolate text-xs font-bold cursor-pointer"
                  aria-label="Switch Store Admin Panel"
                >
                  {branches.map((b) => (
                    <option key={b.branchCode} value={b.branchCode}>
                      {b.shortName} ({b.branchCode})
                    </option>
                  ))}
                </select>
                <Link
                  href="/admin"
                  className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-brand-gold" />
                  <span>Main Admin Panel</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Store KPI Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/15 text-xs">
          <div className="bg-white/10 rounded-xl p-3">
            <span className="text-white/75 block">Catalog Items</span>
            <strong className="font-heading text-xl text-white">{stockStats.total}</strong>
          </div>
          <div className="bg-white/10 rounded-xl p-3">
            <span className="text-white/75 block">In Stock</span>
            <strong className="font-heading text-xl text-emerald-300">{stockStats.inStock}</strong>
          </div>
          <div className="bg-white/10 rounded-xl p-3">
            <span className="text-white/75 block">Low / Out of Stock</span>
            <strong className="font-heading text-xl text-amber-300">
              {stockStats.lowStock} / {stockStats.outOfStock}
            </strong>
          </div>
          <div className="bg-white/10 rounded-xl p-3">
            <span className="text-white/75 block">Store Orders</span>
            <strong className="font-heading text-xl text-brand-gold">{storeOrders.length}</strong>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-caramel shrink-0" />
            <span>{feedback}</span>
          </span>
          <button type="button" onClick={() => setFeedback('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Store Panel Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-brand-chocolate/12 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('stock')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'stock'
              ? 'bg-brand-chocolate text-brand-gold shadow-sm'
              : 'bg-white border border-brand-chocolate/15 text-brand-chocolate hover:bg-brand-peach/40'
          }`}
        >
          <PackageCheck className="w-4 h-4" />
          <span>Stock &amp; Price Updates</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-brand-chocolate text-brand-gold shadow-sm'
              : 'bg-white border border-brand-chocolate/15 text-brand-chocolate hover:bg-brand-peach/40'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Store Orders ({storeOrders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-brand-chocolate text-brand-gold shadow-sm'
              : 'bg-white border border-brand-chocolate/15 text-brand-chocolate hover:bg-brand-peach/40'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Store Details &amp; PIN Codes</span>
        </button>
      </div>

      {/* TAB 1: STOCK & INVENTORY UPDATES */}
      {activeTab === 'stock' && (
        <div className="space-y-5">
          {/* Action & Filter Bar */}
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-brand-chocolate/10 shadow-cake-soft space-y-3">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1 md:max-w-sm">
                <Search className="w-4 h-4 text-brand-chocolate/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search cake or pastry stock..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm border border-brand-chocolate/20 text-brand-chocolate"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAddItemOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 text-xs font-bold hover:bg-brand-peach/70 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Store Item</span>
                </button>
                <button
                  type="button"
                  onClick={handleMarkAllInStock}
                  className="px-3.5 py-2 rounded-xl bg-brand-cream border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-peach/40 cursor-pointer"
                >
                  Mark All In Stock
                </button>
                <button
                  type="button"
                  onClick={handleSaveAllStock}
                  disabled={savingAll}
                  className="px-4 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingAll ? 'Saving...' : 'Save All Stock'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-brand-chocolate/10">
              {[
                { id: 'all', label: 'All Items' },
                { id: 'in-stock', label: 'In Stock' },
                { id: 'low', label: 'Low Stock (<=5)' },
                { id: 'out', label: 'Out of Stock' },
                { id: 'cake', label: 'Cakes' },
                { id: 'pastry', label: 'Pastries' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStockFilter(pill.id as any)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    stockFilter === pill.id
                      ? 'bg-brand-chocolate text-brand-gold'
                      : 'bg-brand-cream text-brand-chocolate hover:bg-brand-peach/50'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Responsive Stock Rows */}
          <div className="space-y-3">
            {filteredProducts.map((product) => {
              const key = product.slug || product._id;
              const entry = inventoryMap[key] || {
                isAvailable: true,
                stockCount: 20,
                dailyCapacity: 50,
              };
              const inStock = entry.isAvailable && entry.stockCount > 0;
              const effectivePrice = entry.branchPrice ?? product.basePrice;

              return (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl p-3.5 sm:p-4 border border-brand-chocolate/10 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3.5"
                >
                  {/* Item Identity */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => {
                        setImageTargetProduct(product);
                        rowImageFileRef.current?.click();
                      }}
                      title="Click to upload or change product image"
                      className="relative group/img w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-[#FAF6F0] border border-brand-chocolate/10 shrink-0 cursor-pointer flex items-center justify-center text-brand-caramel"
                    >
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Store className="w-6 h-6" />
                      )}
                      <span className="absolute inset-0 bg-black/55 text-white text-[9px] font-bold opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center gap-0.5 transition-opacity">
                        <ImagePlus className="w-3.5 h-3.5 text-brand-gold" />
                        <span>Image</span>
                      </span>
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-brand-cream text-brand-chocolate">
                          {product.category?.name || product.itemType}
                        </span>
                        {!inStock ? (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                            Out of Stock
                          </span>
                        ) : entry.stockCount <= 5 ? (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            Low Stock ({entry.stockCount})
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                            In Stock ({entry.stockCount})
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading text-sm sm:text-base font-bold text-brand-chocolate truncate mt-1">
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-brand-chocolate/65">
                        Base Price: ₹{product.basePrice}
                      </p>
                    </div>
                  </div>

                  {/* Stock Controls */}
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-brand-chocolate/10">
                    {/* Availability Toggle */}
                    <button
                      type="button"
                      onClick={() => updateRowState(key, { isAvailable: !inStock })}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        inStock
                          ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }`}
                    >
                      {inStock ? 'Available' : 'Out of Stock'}
                    </button>

                    {/* Stock Quantity Stepper */}
                    <div className="flex items-center gap-1 bg-brand-cream/60 px-2 py-1 rounded-xl border border-brand-chocolate/15">
                      <span className="text-[10px] font-bold uppercase text-brand-chocolate/60 mr-1">
                        Qty
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateRowState(key, { stockCount: Math.max(0, entry.stockCount - 1) })
                        }
                        className="p-1 text-brand-chocolate hover:text-brand-caramel cursor-pointer"
                        aria-label="Decrease stock"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={entry.stockCount}
                        onChange={(e) =>
                          updateRowState(key, { stockCount: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-12 text-center bg-white border border-brand-chocolate/15 rounded-lg py-1 text-xs font-bold text-brand-chocolate"
                      />
                      <button
                        type="button"
                        onClick={() => updateRowState(key, { stockCount: entry.stockCount + 1 })}
                        className="p-1 text-brand-chocolate hover:text-brand-caramel cursor-pointer"
                        aria-label="Increase stock"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Store Price Input */}
                    <div className="flex items-center gap-1 bg-brand-cream/60 px-2.5 py-1 rounded-xl border border-brand-chocolate/15">
                      <span className="text-[10px] font-bold text-brand-chocolate/70">₹</span>
                      <input
                        type="number"
                        min={1}
                        value={effectivePrice}
                        onChange={(e) =>
                          updateRowState(key, {
                            branchPrice: Math.max(1, Number(e.target.value) || product.basePrice),
                          })
                        }
                        className="w-16 bg-white border border-brand-chocolate/15 rounded-lg px-2 py-1 text-xs font-bold text-brand-chocolate"
                        aria-label="Store price"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => persistSingleRow(product)}
                      className="px-3.5 py-2 rounded-xl bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: STORE ORDERS */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
          <h2 className="font-heading text-lg sm:text-xl font-bold text-brand-chocolate">
            Orders Assigned to {activeBranch?.shortName || branchCode}
          </h2>

          {loadingOrders ? (
            <p className="text-xs text-brand-chocolate/60 py-8 text-center">Loading orders...</p>
          ) : storeOrders.length === 0 ? (
            <p className="text-xs text-brand-chocolate/60 py-8 text-center">
              No orders routed to this store yet.
            </p>
          ) : (
            <div className="space-y-3">
              {storeOrders.map((ord) => {
                const addr = ord.deliveryAddress || {};
                const addrLine =
                  ord.deliveryType === 'PICKUP'
                    ? 'Self-Pickup at Store'
                    : [addr.house, addr.street, addr.area, addr.city, addr.pincode ? `PIN ${addr.pincode}` : '']
                        .filter(Boolean)
                        .join(', ');
                return (
                  <div
                    key={ord._id || ord.orderNumber}
                    className="p-4 rounded-2xl bg-brand-cream/35 border border-brand-chocolate/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading font-bold text-sm text-brand-chocolate">
                          {ord.orderNumber}
                        </span>
                        {ord.paymentMethod === 'WHATSAPP' && (
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                            WhatsApp
                          </span>
                        )}
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-brand-peach text-brand-chocolate">
                          ₹{ord.totalAmount}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-brand-chocolate/80">
                        {ord.customer?.name} &bull; {ord.customer?.phone}
                        {ord.customer?.email ? ` • ${ord.customer.email}` : ''}
                      </p>
                      <p className="text-[11px] text-brand-chocolate/70">
                        {ord.deliveryDate} ({ord.deliverySlot}) &bull; {addrLine}
                      </p>
                      <p className="text-[11px] text-brand-chocolate/80 font-medium">
                        {ord.items
                          ?.map(
                            (i: any) =>
                              `${i.quantity || 1}x ${i.productName} (${i.selectedWeight}, ${
                                i.isEggless ? 'Eggless' : 'With Egg'
                              })`
                          )
                          .join(' | ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDetailOrder(ord)}
                        className="px-3 py-2 rounded-xl bg-white border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-cream cursor-pointer"
                      >
                        Full Details
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditOrder(ord)}
                        className="px-3 py-2 rounded-xl bg-brand-cream hover:bg-brand-peach border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStoreOrder(ord)}
                        className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 border border-rose-200 text-rose-700 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                      <select
                        value={ord.orderStatus}
                        onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                        className="px-3 py-2 rounded-xl border border-brand-chocolate/20 bg-white text-xs font-bold text-brand-chocolate cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: STORE DETAILS & PINCODES */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveStoreSettings}
          className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-6 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft max-w-2xl space-y-4"
        >
          <h2 className="font-heading text-lg sm:text-xl font-bold text-brand-chocolate">
            {activeBranch?.shortName} Store Info &amp; Serviceable PIN Codes
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-brand-chocolate block mb-1">Store Phone</label>
              <input
                type="text"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-brand-chocolate block mb-1">Opening Hours</label>
              <input
                type="text"
                required
                value={hoursInput}
                onChange={(e) => setHoursInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-brand-chocolate block mb-1">
              Standard Delivery Fee (₹)
            </label>
            <input
              type="number"
              min={0}
              value={feeInput}
              onChange={(e) => setFeeInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-brand-chocolate block mb-1">
              Delivery PIN Codes Covered by This Store (comma separated)
            </label>
            <textarea
              rows={3}
              value={pincodesInput}
              onChange={(e) => setPincodesInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-semibold text-brand-chocolate"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold text-xs sm:text-sm font-bold hover:bg-brand-caramel hover:text-white transition-all cursor-pointer"
          >
            Save Store Details
          </button>
        </form>
      )}

      {/* Quick Add Item Modal for This Store */}
      {addItemOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAddItemOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-brand-chocolate/15 space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-brand-chocolate/10">
              <h3 className="font-heading text-lg font-bold text-brand-chocolate">
                Add Item for {activeBranch?.shortName || branchCode}
              </h3>
              <button type="button" onClick={() => setAddItemOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-brand-chocolate" />
              </button>
            </div>

            <form onSubmit={handleAddStoreItem} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">Item Name *</label>
                <input
                  type="text"
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Pistachio Tres Leches Cake"
                  className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Initial Stock Qty *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newItemStock}
                    onChange={(e) => setNewItemStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Category</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate bg-white"
                  >
                    {MASTER_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Type</label>
                  <select
                    value={newItemType}
                    onChange={(e) => setNewItemType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate bg-white"
                  >
                    <option value="cake">Cake</option>
                    <option value="pastry">Pastry</option>
                    <option value="sweet">Dessert</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  placeholder="Optional short description..."
                  className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-chocolate block">Product Photo</label>
                <select
                  value={newItemImage}
                  onChange={(e) => setNewItemImage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate bg-white"
                >
                  <option value="">Default category image</option>
                  {CUSTOM_INSPIRATION_PRESETS.map((p) => (
                    <option key={p.id} value={p.src}>
                      {p.label}
                    </option>
                  ))}
                  <option value="/Cakes/Plum cake/Rich Plum.webp">Rich Plum Cake</option>
                  <option value="/Cakes/Plum cake/Exotic plum cake.webp">Exotic Plum Cake</option>
                  <option value="/Cakes/Plum cake/Jealousy.webp">Plum Jealousy Cake</option>
                  <option value="/Cakes/Plum cake/Plum cake.webp">Classic Plum Cake</option>
                  <option value="/Cakes/Plum cake/Rum.webp">Rum Cake</option>
                  <option value="/Cakes/Plum cake/Rum & Raisins.webp">Rum &amp; Raisins Cake</option>
                  <option value="/Hero/Mobiles/06m.webp">Custom Theme Cakes</option>
                  <option value="/Hero/Mobiles/07m.webp">Christmas Plum Collection</option>
                  <option value="/Cakes/Mango.webp">Fresh Mango Cake</option>
                  <option value="/Cakes/Red Velvet.webp">Red Velvet Cake</option>
                </select>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newItemImage}
                    onChange={(e) => setNewItemImage(e.target.value)}
                    placeholder="Or paste /Cakes/... path or upload"
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                  <input
                    ref={itemImageFileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await compressCakeImageToDataUrl(file);
                        setNewItemImage(dataUrl);
                      } finally {
                        if (itemImageFileRef.current) itemImageFileRef.current.value = '';
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => itemImageFileRef.current?.click()}
                    className="px-3 py-2 rounded-xl bg-brand-cream border border-brand-chocolate/20 text-brand-chocolate hover:bg-brand-peach text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5 text-brand-caramel" />
                    <span>Upload</span>
                  </button>
                </div>
                {newItemImage.trim() && (
                  <img
                    src={newItemImage.trim()}
                    alt="New store item preview"
                    className="w-14 h-14 rounded-lg object-cover border border-brand-chocolate/15 bg-brand-cream"
                  />
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddItemOpen(false)}
                  className="px-4 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white cursor-pointer"
                >
                  Add &amp; Stock Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hidden quick image upload input for existing store inventory rows */}
      <input
        ref={rowImageFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          const target = imageTargetProduct;
          if (rowImageFileRef.current) rowImageFileRef.current.value = '';
          if (!file || !target) return;
          const dataUrl = await compressCakeImageToDataUrl(file);
          await handleAssignProductImage(target, dataUrl);
          setImageTargetProduct(null);
        }}
      />
      <OrderDetailsModal order={detailOrder} onClose={() => setDetailOrder(null)} />
      <OrderEditModal
        order={editOrder}
        branches={branches}
        onClose={() => setEditOrder(null)}
        onSaved={(updated) => {
          setStoreOrders((prev) =>
            prev.map((o) =>
              o.orderNumber === updated.orderNumber || o._id === updated._id ? updated : o
            )
          );
          setFeedback(`Order ${updated.orderNumber} updated successfully.`);
        }}
      />
    </div>
  );
}
