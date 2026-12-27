'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  TrendingUp,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  IndianRupee,
  Cake,
  Store,
  Users,
  Settings,
  ArrowRight,
  Search
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { readStoreAdmins } from '@/lib/branchesData';
import {
  MASTER_PRODUCTS,
  MASTER_CATEGORIES,
  ProductItem,
  applyAdminProductOverrides,
} from '@/lib/productsData';
import {
  readLocalOrderRecords,
  mergeOrdersByOrderNumber,
  readLocalWhatsAppAttempts,
  mergeAttemptsByRef,
} from '@/lib/orderLedger';
import { api } from '@/lib/api';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAdmin, isStoreManager, loading: authLoading } = useAuth();
  const { branches } = useBranch();
  const [storeAdmins, setStoreAdmins] = useState(() => readStoreAdmins());
  const [data, setData] = useState<any>(null);
  const [apiProducts, setApiProducts] = useState<ProductItem[]>([]);
  const [catalogRevision, setCatalogRevision] = useState(0);
  const [ordersRevision, setOrdersRevision] = useState(0);
  const [productSearch, setProductSearch] = useState('');
  const [selectedProductCategory, setSelectedProductCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/login');
      return;
    }

    if (!authLoading && isStoreManager && user?.branchCode) {
      router.replace(`/admin/store/${user.branchCode}`);
      return;
    }

    const loadStats = async () => {
      try {
        setLoading(true);
        const [statsRes, prodRes] = await Promise.all([
          api.getDashboardStats().catch(() => null),
          api.getProducts('limit=200').catch(() => null),
        ]);
        if (statsRes?.success) {
          setData(statsRes);
        }
        if (prodRes?.success && Array.isArray(prodRes.products)) {
          setApiProducts(prodRes.products.filter((p: any) => Boolean(p.weightPrices)));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (isAdmin) {
      setStoreAdmins(readStoreAdmins());
      loadStats();
    }
    const onAdminsUpdate = () => setStoreAdmins(readStoreAdmins());
    const onCatalogUpdate = () => setCatalogRevision((r) => r + 1);
    const onOrdersUpdate = () => setOrdersRevision((r) => r + 1);
    window.addEventListener('ccw:store-admins-updated', onAdminsUpdate);
    window.addEventListener('ccw:catalog-updated', onCatalogUpdate);
    window.addEventListener('ccw:orders-updated', onOrdersUpdate);
    return () => {
      window.removeEventListener('ccw:store-admins-updated', onAdminsUpdate);
      window.removeEventListener('ccw:catalog-updated', onCatalogUpdate);
      window.removeEventListener('ccw:orders-updated', onOrdersUpdate);
    };
  }, [isAdmin, isStoreManager, user, authLoading, router]);

  const catalogProducts = useMemo(() => {
    void catalogRevision;
    const apiSlugs = new Set(apiProducts.map((p) => p.slug));
    const combined = [
      ...apiProducts,
      ...MASTER_PRODUCTS.filter((p) => !apiSlugs.has(p.slug)),
    ];
    return applyAdminProductOverrides(combined).filter((p) => p.itemType !== 'pastry');
  }, [apiProducts, catalogRevision]);

  const filteredCatalogProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return catalogProducts.filter((p) => {
      if (selectedProductCategory !== 'all' && p.category?.slug !== selectedProductCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q) ||
        p.slug?.toLowerCase().includes(q)
      );
    });
  }, [catalogProducts, productSearch, selectedProductCategory]);

  const branchPerformance = Array.isArray(data?.branchPerformance) ? data.branchPerformance : [];
  const recentOrders = useMemo(() => {
    void ordersRevision;
    const remoteOrders = Array.isArray(data?.recentOrders) ? data.recentOrders : [];
    return mergeOrdersByOrderNumber(remoteOrders, readLocalOrderRecords());
  }, [data, ordersRevision]);

  const recentAttempts = useMemo(() => {
    void ordersRevision;
    const remoteAttempts = Array.isArray(data?.recentAttempts) ? data.recentAttempts : [];
    return mergeAttemptsByRef(remoteAttempts, readLocalWhatsAppAttempts());
  }, [data, ordersRevision]);

  const stats = useMemo(() => {
    const emptyStats = {
      totalRevenue: 0,
      totalOrders: 0,
      todayOrders: 0,
      pendingOrders: 0,
      confirmedOrders: 0,
      preparingOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
      totalProducts: 0,
      totalCustomers: 0,
    };
    const base = data?.stats ? data.stats : emptyStats;
    if (base.totalOrders >= recentOrders.length) return base;
    const extraLocalOnly = recentOrders.filter(
      (ord) => !Array.isArray(data?.recentOrders) || !data.recentOrders.some((r: any) => r.orderNumber === ord.orderNumber)
    );
    const extraRev = extraLocalOnly.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    return {
      ...base,
      totalOrders: Math.max(base.totalOrders, recentOrders.length),
      confirmedOrders: base.confirmedOrders + extraLocalOnly.filter((o) => o.orderStatus === 'Confirmed').length,
      totalRevenue: base.totalRevenue + extraRev,
    };
  }, [data, recentOrders]);

  if (authLoading || loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-brand-chocolate">Loading administrative metrics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-brand-chocolate/10">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-brand-caramel shrink-0" />
            <h1 className="font-heading text-[clamp(1.25rem,3.2vw,1.875rem)] leading-tight text-brand-chocolate">
              Main Admin Panel
            </h1>
          </div>
          <p className="text-xs text-brand-chocolate/70 mt-1 font-body">
            Authenticated as <strong>{user?.name}</strong> ({user?.role}) &bull; Central Main Admin &amp; Multi-Store Control
          </p>
        </div>

        {/* Quick Nav Links */}
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/store-admins"
            className="px-3.5 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Assign Store Admins</span>
          </Link>
          <Link
            href="/admin/branches"
            className="px-3.5 py-2 rounded-xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 text-xs font-bold hover:bg-brand-peach/70 transition-all shadow-sm flex items-center gap-1.5"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Manage Branches ({branches.length})</span>
          </Link>
          <Link
            href="/admin/products"
            className="px-3.5 py-2 rounded-xl bg-brand-caramel text-white text-xs font-bold hover:bg-brand-chocolate hover:text-brand-gold transition-all shadow-sm flex items-center gap-1.5"
          >
            <Cake className="w-3.5 h-3.5" />
            <span>Manage Cakes</span>
          </Link>
          <Link
            href="/admin/orders"
            className="px-3.5 py-2 rounded-xl bg-white border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-peach/40"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/custom-cakes"
            className="px-3.5 py-2 rounded-xl bg-white border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-peach/40"
          >
            Custom Cake Inquiries
          </Link>
        </div>
      </div>

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-2xl p-5 border border-brand-chocolate/10 shadow-cake-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-brand-chocolate/60">Total Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-brand-peach text-brand-chocolate flex items-center justify-center font-bold">
              ₹
            </div>
          </div>
          <div className="font-heading text-2xl sm:text-3xl text-brand-chocolate">
            ₹{stats.totalRevenue.toLocaleString()}
          </div>
          <span className="text-[11px] text-brand-caramel font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Direct WhatsApp &amp; Verified Sales
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-brand-chocolate/10 shadow-cake-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-brand-chocolate/60">Total Orders</span>
            <div className="w-8 h-8 rounded-lg bg-brand-peach text-brand-chocolate flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="font-heading text-2xl sm:text-3xl text-brand-chocolate">
            {stats.totalOrders}
          </div>
          <span className="text-[11px] text-brand-chocolate/60">
            {stats.todayOrders} placed today
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-brand-chocolate/10 shadow-cake-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-brand-chocolate/60">In Preparation</span>
            <div className="w-8 h-8 rounded-lg bg-brand-peach text-brand-chocolate flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="font-heading text-2xl sm:text-3xl text-brand-caramel">
            {stats.preparingOrders + stats.confirmedOrders}
          </div>
          <span className="text-[11px] text-brand-chocolate/60">
            Active baking in branch kitchens
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-brand-chocolate/10 shadow-cake-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-brand-chocolate/60">Fulfilled Successfully</span>
            <div className="w-8 h-8 rounded-lg bg-brand-peach text-brand-chocolate flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="font-heading text-2xl sm:text-3xl text-brand-chocolate">
            {stats.deliveredOrders}
          </div>
          <span className="text-[11px] text-brand-caramel font-semibold">
            Completed customer deliveries
          </span>
        </div>
      </div>

      {/* Branch Performance & Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8">
        {/* Branch-wise Revenue Distribution & Live Shops Summary (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-brand-chocolate/10">
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-brand-caramel" />
              <h2 className="font-heading text-lg text-brand-chocolate">
                Store Admin Panels &amp; PIN Coverage ({branches.length})
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/admin/store"
                className="text-xs font-bold text-brand-chocolate hover:text-brand-caramel hover:underline"
              >
                All Store Panels
              </Link>
              <Link
                href="/admin/branches"
                className="text-xs font-bold text-brand-caramel hover:underline flex items-center gap-1"
              >
                <span>Add / Edit / Delete Shops</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {branches.map((branch) => {
              const perf = branchPerformance.find((bp: any) =>
                bp.name?.toLowerCase().includes(branch.shortName.toLowerCase())
              );
              const assignedAdmin = storeAdmins.find(
                (a) => a.branchCode.toUpperCase() === branch.branchCode.toUpperCase() && a.isActive
              );
              return (
                <div
                  key={branch.branchCode}
                  className="p-3.5 rounded-2xl bg-brand-cream/35 border border-brand-chocolate/10 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-sm text-brand-chocolate truncate">
                        {branch.shortName}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-brand-chocolate text-brand-gold text-[10px] font-bold shrink-0">
                        {branch.branchCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-brand-chocolate/70 truncate">
                      PINs: {branch.serviceablePincodes.slice(0, 4).join(', ')}
                      {branch.serviceablePincodes.length > 4
                        ? ` +${branch.serviceablePincodes.length - 4}`
                        : ''}
                    </p>
                    <p className="text-[11px] font-semibold text-brand-chocolate/80 truncate">
                      Admin:{' '}
                      {assignedAdmin ? (
                        <span className="text-emerald-700 font-bold">{assignedAdmin.email}</span>
                      ) : (
                        <span className="text-amber-700 font-bold">Unassigned</span>
                      )}
                    </p>
                    {perf && (
                      <p className="text-[11px] font-semibold text-brand-caramel">
                        ₹{perf.revenue.toLocaleString()} &bull; {perf.orderCount} orders
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/admin/store/${branch.branchCode}`}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-white hover:bg-brand-chocolate text-brand-chocolate hover:text-brand-gold border border-brand-chocolate/15 text-[11px] font-bold transition-colors flex items-center justify-center gap-1"
                    >
                      <span>Store Panel</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                    <Link
                      href={`/admin/store-admins?branch=${branch.branchCode}`}
                      className="py-1.5 px-2.5 rounded-xl bg-brand-peach/70 hover:bg-brand-caramel text-brand-chocolate hover:text-white text-[11px] font-bold transition-colors shrink-0"
                    >
                      {assignedAdmin ? 'Edit Admin' : 'Assign'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operational Status Tally (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-brand-chocolate/10">
            <h2 className="font-heading text-lg text-brand-chocolate">Real-time Order Queues</h2>
            <Link href="/admin/orders" className="text-xs font-bold text-brand-caramel hover:underline">
              View All &rarr;
            </Link>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-brand-peach/50 text-brand-chocolate flex justify-between font-bold border border-brand-chocolate/15">
              <span>Pending Verification</span>
              <span>{stats.pendingOrders}</span>
            </div>
            <div className="p-3 rounded-xl bg-brand-cream text-brand-chocolate flex justify-between font-bold border border-brand-chocolate/20">
              <span>Confirmed Orders</span>
              <span>{stats.confirmedOrders}</span>
            </div>
            <div className="p-3 rounded-xl bg-brand-peach text-brand-chocolate flex justify-between font-bold border border-brand-chocolate/20">
              <span>Baking &amp; Decorating (Preparing)</span>
              <span>{stats.preparingOrders}</span>
            </div>
            <div className="p-3 rounded-xl bg-brand-cream text-brand-chocolate flex justify-between font-bold border border-brand-gold/60">
              <span>Delivered to Customers</span>
              <span>{stats.deliveredOrders}</span>
            </div>
            <div className="p-3 rounded-xl bg-brand-cream/60 text-brand-chocolate/70 flex justify-between font-bold border border-brand-chocolate/10">
              <span>Cancelled / Refunded</span>
              <span>{stats.cancelledOrders}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Added Catalog Products Overview */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-brand-chocolate/10">
          <div>
            <h2 className="font-heading text-xl text-brand-chocolate flex items-center gap-2">
              <Cake className="w-5 h-5 text-brand-caramel" />
              <span>Catalog Products ({catalogProducts.length})</span>
            </h2>
            <p className="text-xs text-brand-chocolate/65 mt-0.5">
              All cakes currently added to the store menu across {MASTER_CATEGORIES.length} categories.
            </p>
          </div>
          <Link
            href="/admin/products"
            className="px-4 py-2 rounded-xl bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white text-xs font-bold transition-colors self-start sm:self-auto"
          >
            Add / Edit Products &rarr;
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="w-4 h-4 text-brand-chocolate/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search added cakes..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs border border-brand-chocolate/20 text-brand-chocolate focus:outline-none focus:ring-1 focus:ring-brand-caramel"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedProductCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                selectedProductCategory === 'all'
                  ? 'bg-brand-chocolate text-brand-gold'
                  : 'bg-brand-cream text-brand-chocolate hover:bg-brand-peach'
              }`}
            >
              All ({catalogProducts.length})
            </button>
            {MASTER_CATEGORIES.map((cat) => {
              const count = catalogProducts.filter((p) => p.category?.slug === cat.slug).length;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedProductCategory(cat.slug)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                    selectedProductCategory === cat.slug
                      ? 'bg-brand-chocolate text-brand-gold'
                      : 'bg-brand-cream text-brand-chocolate hover:bg-brand-peach'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto border border-brand-chocolate/10 rounded-2xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-brand-cream/70 text-brand-chocolate uppercase tracking-wider font-bold sticky top-0 z-10">
              <tr>
                <th className="p-3">Cake</th>
                <th className="p-3">Category</th>
                <th className="p-3">Base Price</th>
                <th className="p-3">Weights</th>
                <th className="p-3">Dietary</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-chocolate/10 text-brand-chocolate/80">
              {filteredCatalogProducts.map((p) => (
                <tr key={p._id} className="hover:bg-brand-cream/20 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      {p.images?.[0] ? (
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover bg-brand-cream shrink-0 border border-brand-chocolate/10"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-[#FAF6F0] border border-brand-chocolate/10 flex items-center justify-center text-brand-caramel shrink-0">
                          <Cake className="w-4 h-4" />
                        </div>
                      )}
                      <span className="font-bold text-brand-chocolate">{p.name}</span>
                    </div>
                  </td>
                  <td className="p-3 font-medium">{p.category?.name || 'Cakes'}</td>
                  <td className="p-3 font-bold text-brand-chocolate">₹{p.basePrice}</td>
                  <td className="p-3 text-[11px]">{(p.availableWeights || []).join(', ')}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        p.egglessAvailable
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-brand-cream text-brand-chocolate'
                      }`}
                    >
                      {p.egglessAvailable ? 'Eggless' : 'With Egg'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Link
                      href="/admin/products"
                      className="text-xs font-bold text-brand-caramel hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-brand-chocolate/10">
          <h2 className="font-heading text-xl text-brand-chocolate">Recent Orders (Live Sync)</h2>
          <Link href="/admin/orders" className="text-xs font-bold text-brand-caramel hover:underline">
            Manage Complete Order Book &rarr;
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-xs text-brand-chocolate/60 py-8 text-center">
            No orders placed yet. Orders submitted by customers will reflect here automatically.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-cream/50 text-brand-chocolate uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-3">Order Ref</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Branch</th>
                  <th className="p-3">Scheduled Slot</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-chocolate/10 text-brand-chocolate/80">
                {recentOrders.map((ord: any) => (
                  <tr key={ord._id} className="hover:bg-brand-cream/20 transition-colors">
                    <td className="p-3 font-bold text-brand-chocolate">
                      <span className="block">{ord.orderNumber}</span>
                      {ord.paymentMethod === 'WHATSAPP' && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold uppercase">
                          WhatsApp
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="font-semibold block text-brand-chocolate">{ord.customer?.name}</span>
                      <span className="text-[10px] text-brand-chocolate/60">{ord.customer?.phone}</span>
                    </td>
                    <td className="p-3 font-medium">{ord.branch?.branchName}</td>
                    <td className="p-3">
                      {ord.deliveryDate} ({ord.deliverySlot?.split(' ')[0]})
                    </td>
                    <td className="p-3 font-bold text-brand-chocolate">₹{ord.totalAmount}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          ord.paymentStatus === 'PAID' || ord.paymentMethod === 'WHATSAPP'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-brand-cream text-brand-chocolate'
                        }`}
                      >
                        {ord.paymentMethod === 'WHATSAPP' ? 'WhatsApp' : ord.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-peach text-brand-chocolate uppercase">
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2 whitespace-nowrap">
                      {ord.whatsappUrl && (
                        <a
                          href={ord.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-emerald-700 hover:underline"
                        >
                          WhatsApp
                        </a>
                      )}
                      <Link
                        href={`/admin/orders`}
                        className="text-xs font-bold text-brand-caramel hover:underline"
                      >
                        Update Status
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* WhatsApp Order Activity & Attempts (Orders + Tries to Order) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-brand-chocolate/10">
          <div>
            <h2 className="font-heading text-xl text-brand-chocolate">
              WhatsApp Order Activity &amp; Attempts ({recentAttempts.length})
            </h2>
            <p className="text-xs text-brand-chocolate/65 mt-0.5">
              Live log of every customer who ordered or tried to order via WhatsApp.
            </p>
          </div>
          <Link href="/admin/orders" className="text-xs font-bold text-brand-caramel hover:underline">
            View Full Activity &rarr;
          </Link>
        </div>

        {recentAttempts.length === 0 ? (
          <p className="text-xs text-brand-chocolate/60 py-6 text-center">
            No WhatsApp order clicks recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-cream/50 text-brand-chocolate uppercase tracking-wider font-bold sticky top-0">
                <tr>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Branch &amp; PIN</th>
                  <th className="p-3">Cakes</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Action / Status</th>
                  <th className="p-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-chocolate/10 text-brand-chocolate/80">
                {recentAttempts.slice(0, 30).map((att: any) => (
                  <tr key={att._id || att.attemptRef} className="hover:bg-brand-cream/20 transition-colors">
                    <td className="p-3">
                      <span className="font-bold block text-brand-chocolate">{att.customer?.name || 'Guest'}</span>
                      <span className="text-[10px] text-brand-chocolate/65 block">
                        {[att.customer?.phone, att.customer?.email].filter(Boolean).join(' • ') || 'Not entered yet'}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="font-semibold block">{att.branch?.branchName || "Chef's Cake World"}</span>
                      {att.pincode && <span className="text-[10px] text-brand-chocolate/65">PIN {att.pincode}</span>}
                    </td>
                    <td className="p-3 max-w-xs">
                      {(att.items || []).map((it: any, idx: number) => (
                        <div key={idx} className="text-[11px] truncate">
                          &bull; {it.quantity}x {it.productName} ({it.selectedWeight})
                        </div>
                      ))}
                    </td>
                    <td className="p-3 font-bold text-brand-chocolate">₹{att.totalAmount || 0}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase inline-block ${
                          att.status === 'SENT_TO_WHATSAPP'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : att.status === 'LOGIN_REQUIRED'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {att.status === 'SENT_TO_WHATSAPP'
                          ? 'Ordered via WhatsApp'
                          : att.status === 'LOGIN_REQUIRED'
                          ? 'Tried (Login Needed)'
                          : 'Tried (Incomplete Form)'}
                      </span>
                      {att.reason && <span className="block text-[10px] text-brand-chocolate/60 mt-0.5">{att.reason}</span>}
                    </td>
                    <td className="p-3 text-[10px] text-brand-chocolate/65 whitespace-nowrap">
                      {att.createdAt ? new Date(att.createdAt).toLocaleString() : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

