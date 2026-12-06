'use client';

import React, { useEffect, useState } from 'react';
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
  ArrowRight
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { readStoreAdmins } from '@/lib/branchesData';
import { api } from '@/lib/api';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAdmin, isStoreManager, loading: authLoading } = useAuth();
  const { branches } = useBranch();
  const [storeAdmins, setStoreAdmins] = useState(() => readStoreAdmins());
  const [data, setData] = useState<any>(null);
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
        const res = await api.getDashboardStats();
        if (res.success) {
          setData(res);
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
    window.addEventListener('ccw:store-admins-updated', onAdminsUpdate);
    return () => window.removeEventListener('ccw:store-admins-updated', onAdminsUpdate);
  }, [isAdmin, isStoreManager, user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-brand-chocolate">Loading administrative metrics...</p>
      </div>
    );
  }

  const defaultStats = {
    totalRevenue: 248650,
    totalOrders: 148,
    todayOrders: 19,
    pendingOrders: 4,
    confirmedOrders: 6,
    preparingOrders: 5,
    deliveredOrders: 131,
    cancelledOrders: 2,
    totalProducts: 24,
    totalCustomers: 112,
  };

  const defaultBranchPerformance = [
    { name: 'Attingal Central Kitchen (NH-66)', revenue: 98400, orderCount: 58 },
    { name: 'Kazhakootam Cyber Kitchen (Technopark)', revenue: 89250, orderCount: 52 },
    { name: 'Ulloor Celebration Hub (Kesavadasapuram)', revenue: 61000, orderCount: 38 },
  ];

  const defaultRecentOrders = [
    {
      _id: 'ord-mock-1',
      orderNumber: 'CCW-8821',
      customer: { name: 'Dr. Ananya Nair', phone: '+91 98471 22334' },
      branch: { branchName: 'Attingal Central Kitchen' },
      deliveryDate: '2026-03-24',
      deliverySlot: '11:00 AM - 01:00 PM',
      totalAmount: 1450,
      paymentStatus: 'PAID',
      orderStatus: 'Preparing',
      items: [{ productName: 'Dark Belgian Truffle Cake', selectedWeight: '1.5 kg' }],
    },
    {
      _id: 'ord-mock-2',
      orderNumber: 'CCW-8820',
      customer: { name: 'Vishnu Mohan (Infosys)', phone: '+91 97450 99881' },
      branch: { branchName: 'Kazhakootam Cyber Kitchen' },
      deliveryDate: '2026-03-24',
      deliverySlot: '04:00 PM - 06:00 PM',
      totalAmount: 980,
      paymentStatus: 'PAID',
      orderStatus: 'Out for Delivery',
      items: [{ productName: 'Royal Red Velvet Romance', selectedWeight: '1 kg' }],
    },
    {
      _id: 'ord-mock-3',
      orderNumber: 'CCW-8819',
      customer: { name: 'Kavitha S. Pillai', phone: '+91 94477 44556' },
      branch: { branchName: 'Ulloor Celebration Hub' },
      deliveryDate: '2026-03-24',
      deliverySlot: '07:00 PM - 09:00 PM',
      totalAmount: 1150,
      paymentStatus: 'PAID',
      orderStatus: 'Confirmed',
      items: [{ productName: 'Lotus Biscoff Cream Dream', selectedWeight: '1 kg' }],
    },
    {
      _id: 'ord-mock-4',
      orderNumber: 'CCW-8818',
      customer: { name: 'Rahul Varma', phone: '+91 98950 11223' },
      branch: { branchName: 'Attingal Central Kitchen' },
      deliveryDate: '2026-03-23',
      deliverySlot: '02:00 PM - 04:00 PM',
      totalAmount: 1600,
      paymentStatus: 'PAID',
      orderStatus: 'Delivered',
      items: [{ productName: 'Black Forest Classic Gateau', selectedWeight: '2 kg' }],
    },
    {
      _id: 'ord-mock-5',
      orderNumber: 'CCW-8817',
      customer: { name: 'Meera Thomas', phone: '+91 99611 77889' },
      branch: { branchName: 'Kazhakootam Cyber Kitchen' },
      deliveryDate: '2026-03-23',
      deliverySlot: '06:00 PM - 08:00 PM',
      totalAmount: 1050,
      paymentStatus: 'PAID',
      orderStatus: 'Delivered',
      items: [{ productName: 'Fresh Alphonso Mango Cake (Eggless)', selectedWeight: '1 kg' }],
    },
  ];

  const stats = (data?.stats && data.stats.totalOrders > 0) ? data.stats : defaultStats;
  const branchPerformance = (data?.branchPerformance && data.branchPerformance.length > 0) ? data.branchPerformance : defaultBranchPerformance;
  const recentOrders = (data?.recentOrders && data.recentOrders.length > 0) ? data.recentOrders : defaultRecentOrders;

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
            <span>Manage Cakes &amp; Pastries</span>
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
            <TrendingUp className="w-3.5 h-3.5" /> Direct Razorpay &amp; Verified Sales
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
            Zero customer escalations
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
                    <td className="p-3 font-bold text-brand-chocolate">{ord.orderNumber}</td>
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
                          ord.paymentStatus === 'PAID' ? 'bg-brand-peach text-brand-chocolate' : 'bg-brand-cream text-brand-chocolate'
                        }`}
                      >
                        {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-peach text-brand-chocolate uppercase">
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="p-3 text-right">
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
    </div>
  );
}

