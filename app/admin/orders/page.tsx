'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight,
  Eye,
  AlertCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import {
  readLocalOrderRecords,
  mergeOrdersByOrderNumber,
  readLocalWhatsAppAttempts,
  mergeAttemptsByRef,
  deleteLocalOrderRecord,
  deleteLocalWhatsAppAttempt,
} from '@/lib/orderLedger';
import OrderDetailsModal from '@/components/admin/OrderDetailsModal';
import OrderEditModal from '@/components/admin/OrderEditModal';
import { api } from '@/lib/api';

export default function AdminOrdersPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { branches } = useBranch();
  const [orders, setOrders] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [activeView, setActiveView] = useState<'orders' | 'attempts'>('orders');
  const [detailOrder, setDetailOrder] = useState<any | null>(null);
  const [editOrder, setEditOrder] = useState<any | null>(null);
  const [syncWarning, setSyncWarning] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const statusList = [
    'Pending',
    'Confirmed',
    'Preparing',
    'Ready for Pickup',
    'Ready for Dispatch',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
    'Refund Initiated',
    'Refunded',
  ];

  const loadOrders = async () => {
    const localOrders = readLocalOrderRecords();
    const localAttempts = readLocalWhatsAppAttempts();
    const token = typeof window !== 'undefined' ? localStorage.getItem('ccw_auth_token') || '' : '';
    setSyncWarning('');
    if (token.startsWith('mock_token_')) {
      setSyncWarning(
        'Signed in with an offline/local session token. Sign out and log in again as Main Admin (admin@chefscakeworld.com) while server is online to fetch all customer orders from MongoDB.'
      );
    }

    try {
      setLoading(true);
      const [ordersRes, dashRes, attemptsRes] = await Promise.all([
        api.getAllAdminOrders().catch((e: any) => ({ _error: e?.message || 'Orders fetch failed' })),
        api.getDashboardStats().catch((e: any) => ({ _error: e?.message || 'Dashboard fetch failed' })),
        api.getWhatsAppAttempts().catch(() => null),
      ]);
      const remoteOrders =
        ordersRes && !(ordersRes as any)._error && Array.isArray((ordersRes as any).orders)
          ? (ordersRes as any).orders
          : dashRes && !(dashRes as any)._error && Array.isArray((dashRes as any).recentOrders)
          ? (dashRes as any).recentOrders
          : [];
      if (
        !token.startsWith('mock_token_') &&
        (ordersRes as any)?._error &&
        (dashRes as any)?._error
      ) {
        setSyncWarning(
          `Could not fetch remote orders (${(ordersRes as any)._error}). Showing locally cached orders.`
        );
      }

      const remoteAttempts =
        attemptsRes?.success && Array.isArray(attemptsRes.attempts)
          ? attemptsRes.attempts
          : Array.isArray((dashRes as any)?.recentAttempts)
          ? (dashRes as any).recentAttempts
          : [];

      setOrders(mergeOrdersByOrderNumber(remoteOrders, localOrders));
      setAttempts(mergeAttemptsByRef(remoteAttempts, localAttempts));
    } catch (err) {
      console.error(err);
      setOrders(localOrders);
      setAttempts(localAttempts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/login');
      return;
    }
    if (isAdmin) {
      loadOrders();
    }
    const onUpdate = () => {
      setOrders((prev) => mergeOrdersByOrderNumber(prev, readLocalOrderRecords()));
      setAttempts((prev) => mergeAttemptsByRef(prev, readLocalWhatsAppAttempts()));
    };
    window.addEventListener('ccw:orders-updated', onUpdate);
    return () => window.removeEventListener('ccw:orders-updated', onUpdate);
  }, [isAdmin, authLoading, router]);

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !newStatus) return;

    setUpdating(true);
    setFeedbackMessage('');

    try {
      try {
        await api.updateOrderStatus(selectedOrder._id, newStatus, statusNote);
      } catch (apiErr) {
        // Backend offline or mock fallback
        console.warn('API update failed, updating local state:', apiErr);
      }

      setOrders((prev) =>
        prev.map((o) =>
          o._id === selectedOrder._id ? { ...o, orderStatus: newStatus } : o
        )
      );
      setFeedbackMessage(`Order #${selectedOrder.orderNumber} successfully updated to "${newStatus}"!`);
      setSelectedOrder(null);
    } catch (err: any) {
      setFeedbackMessage(err.message || 'Error updating order status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteOrder = async (ord: any) => {
    const label = ord?.orderNumber || ord?._id || 'this order';
    if (!window.confirm(`Delete order ${label}? This action cannot be undone.`)) return;
    setFeedbackMessage('');
    try {
      const targetId =
        ord._id && !String(ord._id).startsWith('local_') ? ord._id : ord.orderNumber;
      if (targetId) {
        await api.deleteOrder(targetId).catch((e: any) => {
          if (ord._id && !String(ord._id).startsWith('local_')) throw e;
        });
      }
      deleteLocalOrderRecord(ord.orderNumber, ord._id);
      setOrders((prev) =>
        prev.filter((o) => o.orderNumber !== ord.orderNumber && o._id !== ord._id)
      );
      setFeedbackMessage(`Order #${label} deleted successfully.`);
    } catch (err: any) {
      setFeedbackMessage(err?.message || 'Error deleting order.');
    }
  };

  const handleDeleteAttempt = async (att: any) => {
    if (!window.confirm('Delete this WhatsApp activity record?')) return;
    const targetId =
      att._id && !String(att._id).startsWith('local_') ? att._id : att.attemptRef;
    try {
      if (targetId) {
        await api.deleteWhatsAppAttempt(targetId).catch(() => null);
      }
      deleteLocalWhatsAppAttempt(att.attemptRef, att._id);
      setAttempts((prev) =>
        prev.filter((a) => a.attemptRef !== att.attemptRef && a._id !== att._id)
      );
      setFeedbackMessage('WhatsApp activity record deleted.');
    } catch (err: any) {
      setFeedbackMessage(err?.message || 'Error deleting WhatsApp activity record.');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customer?.name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer?.phone.includes(search);
    const matchesStatus = statusFilter ? o.orderStatus === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-brand-chocolate/10">
        <div>
          <h1 className="font-heading text-[clamp(1.25rem,3.2vw,1.875rem)] leading-tight text-brand-chocolate">
            Order Fulfillment &amp; Workflow Manager
          </h1>
          <p className="text-xs sm:text-sm text-brand-chocolate/70">
            Control order lifecycles across all Kerala kitchens.
          </p>
        </div>
        <Link
          href="/admin"
          className="px-4 py-2 rounded-xl bg-brand-cream border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate hover:bg-brand-peach"
        >
          &larr; Back to Dashboard
        </Link>
      </div>

      {feedbackMessage && (
        <div className="p-4 rounded-xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/10 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-brand-caramel" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {syncWarning && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span className="font-semibold">{syncWarning}</span>
          </div>
          <button
            type="button"
            onClick={loadOrders}
            className="px-4 py-2 rounded-xl bg-amber-900 hover:bg-brand-chocolate text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Refresh Sync
          </button>
        </div>
      )}

      {/* View Tabs: Complete Orders vs WhatsApp Attempts */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveView('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeView === 'orders'
              ? 'bg-brand-chocolate text-brand-gold shadow-sm'
              : 'bg-white border border-brand-chocolate/15 text-brand-chocolate hover:bg-brand-cream'
          }`}
        >
          Placed Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveView('attempts')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeView === 'attempts'
              ? 'bg-brand-chocolate text-brand-gold shadow-sm'
              : 'bg-white border border-brand-chocolate/15 text-brand-chocolate hover:bg-brand-cream'
          }`}
        >
          WhatsApp Order Attempts &amp; Clicks ({attempts.length})
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-cake-soft flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by Order ID, name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm border border-brand-chocolate/20 text-brand-chocolate focus:ring-1 focus:ring-brand-caramel"
          />
          <Search className="w-4 h-4 text-brand-chocolate/50 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-brand-caramel" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-medium text-brand-chocolate bg-white"
          >
            <option value="">All Statuses</option>
            {statusList.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table or WhatsApp Attempts Table */}
      <div className="bg-white rounded-3xl p-6 border border-brand-chocolate/10 shadow-cake-soft overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-xs font-semibold text-brand-chocolate">
            Syncing orders...
          </div>
        ) : activeView === 'attempts' ? (
          attempts.length === 0 ? (
            <div className="py-12 text-center text-xs text-brand-chocolate/60">
              No WhatsApp order clicks or attempts recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-brand-cream/50 text-brand-chocolate uppercase font-bold tracking-wider">
                  <tr>
                    <th className="p-3">Ref</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Branch &amp; PIN</th>
                    <th className="p-3">Items</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Time</th>
                    <th className="p-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-chocolate/10 text-brand-chocolate/80">
                  {attempts
                    .filter((a) => {
                      const q = search.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        String(a.customer?.name || '').toLowerCase().includes(q) ||
                        String(a.customer?.phone || '').includes(q) ||
                        String(a.orderNumber || a.attemptRef || '').toLowerCase().includes(q) ||
                        String(a.pincode || '').includes(q)
                      );
                    })
                    .map((att) => (
                      <tr key={att._id || att.attemptRef} className="hover:bg-brand-cream/20 transition-colors">
                        <td className="p-3 font-bold text-brand-chocolate">
                          {att.orderNumber || att.attemptRef}
                        </td>
                        <td className="p-3">
                          <span className="font-semibold block text-brand-chocolate">{att.customer?.name || 'Guest'}</span>
                          <span className="text-[10px] text-brand-chocolate/60 block">
                            {[att.customer?.phone, att.customer?.email].filter(Boolean).join(' • ') || 'Not entered'}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-medium block">{att.branch?.branchName}</span>
                          {att.pincode && <span className="text-[10px] text-brand-chocolate/60">PIN {att.pincode}</span>}
                        </td>
                        <td className="p-3">
                          {(att.items || []).map((it: any, idx: number) => (
                            <div key={idx} className="text-[11px] truncate max-w-xs">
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
                              ? 'Tried (Login Required)'
                              : 'Tried (Incomplete Form)'}
                          </span>
                          {att.reason && <span className="block text-[10px] text-brand-chocolate/60 mt-0.5">{att.reason}</span>}
                        </td>
                        <td className="p-3 text-[10px] text-brand-chocolate/65 whitespace-nowrap">
                          {att.createdAt ? new Date(att.createdAt).toLocaleString() : ''}
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteAttempt(att)}
                            className="px-2.5 py-1 rounded bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredOrders.length === 0 ? (
          <div className="py-12 text-center text-xs text-brand-chocolate/60">
            No matching orders found in database.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-cream/50 text-brand-chocolate uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-3">Order Ref &amp; Time</th>
                  <th className="p-3">Customer Details</th>
                  <th className="p-3">Branch &amp; Address</th>
                  <th className="p-3">Delivery Slot</th>
                  <th className="p-3">Items Ordered</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-chocolate/10 text-brand-chocolate/80">
                {filteredOrders.map((ord) => {
                  const addr = ord.deliveryAddress || {};
                  const addrSummary =
                    ord.deliveryType === 'PICKUP'
                      ? 'Self-Pickup at Store'
                      : [addr.house, addr.street, addr.area, addr.city, addr.pincode ? `PIN ${addr.pincode}` : '']
                          .filter(Boolean)
                          .join(', ');
                  return (
                    <tr key={ord._id || ord.orderNumber} className="hover:bg-brand-cream/20 transition-colors align-top">
                      <td className="p-3 font-bold text-brand-chocolate whitespace-nowrap">
                        <span className="block">{ord.orderNumber}</span>
                        {ord.paymentMethod === 'WHATSAPP' && (
                          <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold uppercase">
                            WhatsApp Order
                          </span>
                        )}
                        {ord.createdAt && (
                          <span className="block text-[10px] font-normal text-brand-chocolate/60 mt-0.5">
                            {new Date(ord.createdAt).toLocaleString()}
                          </span>
                        )}
                      </td>
                      <td className="p-3 min-w-[155px]">
                        <span className="font-bold block text-brand-chocolate">{ord.customer?.name}</span>
                        <span className="text-[11px] block">{ord.customer?.phone}</span>
                        {ord.customer?.email && (
                          <span className="text-[10px] text-brand-chocolate/60 block break-all">{ord.customer.email}</span>
                        )}
                      </td>
                      <td className="p-3 min-w-[180px] max-w-xs">
                        <span className="font-semibold text-brand-chocolate block">{ord.branch?.branchName}</span>
                        <span className="text-[10px] uppercase font-bold text-brand-caramel">
                          {ord.deliveryType === 'PICKUP' ? 'Self-Pickup' : 'Home Delivery'}
                        </span>
                        {addrSummary && (
                          <span className="text-[11px] text-brand-chocolate/75 block mt-0.5">{addrSummary}</span>
                        )}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className="font-semibold">{ord.deliveryDate}</span>
                        <span className="text-[10px] text-brand-chocolate/60 block">{ord.deliverySlot}</span>
                      </td>
                      <td className="p-3 min-w-[190px] max-w-xs space-y-1">
                        {ord.items?.map((it: any, i: number) => (
                          <div key={i} className="text-[11px]">
                            <span className="font-semibold text-brand-chocolate">
                              {it.quantity}x {it.productName}
                            </span>{' '}
                            <span>({it.selectedWeight}, {it.isEggless ? 'Eggless' : 'With Egg'})</span>
                            {it.customMessage && (
                              <span className="block text-[10px] text-amber-800 italic">
                                Msg: &ldquo;{it.customMessage}&rdquo;
                              </span>
                            )}
                          </div>
                        ))}
                        {ord.orderNotes && (
                          <span className="block text-[10px] text-brand-chocolate/65">
                            <strong>Note:</strong> {ord.orderNotes}
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-bold text-brand-chocolate whitespace-nowrap">₹{ord.totalAmount}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-brand-peach text-brand-chocolate uppercase inline-block">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="p-3 text-right space-y-1.5 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailOrder(ord)}
                            className="px-2.5 py-1 rounded bg-white border border-brand-chocolate/20 text-brand-chocolate font-bold text-[11px] hover:bg-brand-cream cursor-pointer"
                          >
                            Full Details
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditOrder(ord)}
                            className="px-2.5 py-1 rounded bg-brand-cream hover:bg-brand-peach text-brand-chocolate border border-brand-chocolate/20 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(ord)}
                            className="px-2.5 py-1 rounded bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(ord);
                              setNewStatus(ord.orderStatus);
                              setStatusNote('');
                            }}
                            className="px-2.5 py-1 rounded bg-brand-chocolate text-brand-gold font-bold text-[11px] hover:bg-brand-caramel hover:text-white transition-colors cursor-pointer"
                          >
                            Change Status
                          </button>
                          <Link
                            href={`/order-confirmation/${ord.orderNumber}`}
                            className="p-1 text-brand-chocolate/60 hover:text-brand-caramel inline-block"
                            title="View Public Tracking Timeline"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Status Modal */}
      <OrderDetailsModal order={detailOrder} onClose={() => setDetailOrder(null)} />
      <OrderEditModal
        order={editOrder}
        branches={branches}
        onClose={() => setEditOrder(null)}
        onSaved={(updated) => {
          setOrders((prev) =>
            prev.map((o) =>
              o.orderNumber === updated.orderNumber || o._id === updated._id ? updated : o
            )
          );
          setFeedbackMessage(`Order #${updated.orderNumber} updated successfully!`);
        }}
      />

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-chocolate/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4 border border-brand-chocolate/10">
            <h3 className="font-heading text-xl text-brand-chocolate">
              Update Order #{selectedOrder.orderNumber}
            </h3>

            <p className="text-xs text-brand-chocolate/70">
              Customer: <strong>{selectedOrder.customer.name}</strong> &bull; Assigned: <strong>{selectedOrder.branch.branchName}</strong>
            </p>

            <form onSubmit={handleStatusUpdate} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Transition Status To:
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-semibold text-brand-chocolate bg-white"
                >
                  {statusList.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Status Note (Customer visible in tracking timeline)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Master decorator has completed fondant floral drape"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-2.5 rounded-xl border border-brand-chocolate/20 text-brand-chocolate font-bold text-xs hover:bg-brand-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold font-bold text-xs hover:bg-brand-caramel hover:text-white transition-all disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Update Status & Notify'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

