'use client';

import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { BranchItem } from '@/lib/branchesData';
import { updateLocalOrderRecord } from '@/lib/orderLedger';
import { api } from '@/lib/api';

const ORDER_STATUSES = [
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

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'];

interface OrderEditModalProps {
  order: any | null;
  branches: BranchItem[];
  onClose: () => void;
  onSaved: (updatedOrder: any) => void;
}

export default function OrderEditModal({
  order,
  branches,
  onClose,
  onSaved,
}: OrderEditModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [deliveryType, setDeliveryType] = useState<'DELIVERY' | 'PICKUP'>('DELIVERY');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('');
  const [house, setHouse] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [orderStatus, setOrderStatus] = useState('Confirmed');
  const [paymentStatus, setPaymentStatus] = useState('PENDING');
  const [totalAmount, setTotalAmount] = useState('0');
  const [orderNotes, setOrderNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!order) return;
    setError('');
    setCustomerName(order.customer?.name || '');
    setCustomerPhone(order.customer?.phone || '');
    setCustomerEmail(order.customer?.email || '');
    const matchedBranch = branches.find(
      (b) =>
        b.branchCode === order.branch?.branchCode ||
        b._id === order.branch?.branchId ||
        (order.branch?.branchName && b.name.toLowerCase() === order.branch.branchName.toLowerCase())
    );
    setBranchCode(matchedBranch?.branchCode || order.branch?.branchCode || '');
    setDeliveryType(order.deliveryType === 'PICKUP' ? 'PICKUP' : 'DELIVERY');
    setDeliveryDate(order.deliveryDate || '');
    setDeliverySlot(order.deliverySlot || '');
    setHouse(order.deliveryAddress?.house || '');
    setStreet(order.deliveryAddress?.street || '');
    setArea(order.deliveryAddress?.area || '');
    setCity(order.deliveryAddress?.city || '');
    setPincode(order.deliveryAddress?.pincode || '');
    setOrderStatus(order.orderStatus || 'Confirmed');
    setPaymentStatus(
      PAYMENT_STATUSES.includes(order.paymentStatus) ? order.paymentStatus : 'PENDING'
    );
    setTotalAmount(String(order.totalAmount ?? 0));
    setOrderNotes(order.orderNotes || '');
  }, [order, branches]);

  if (!order) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const chosenBranch = branches.find((b) => b.branchCode === branchCode);
    const updatedBranch = chosenBranch
      ? {
          branchId: chosenBranch._id || chosenBranch.branchCode,
          branchCode: chosenBranch.branchCode,
          branchName: chosenBranch.name,
          phone: chosenBranch.phone,
          address: chosenBranch.address,
        }
      : order.branch;

    const payload = {
      customer: {
        ...(order.customer || {}),
        name: customerName.trim(),
        phone: customerPhone.trim(),
        email: customerEmail.trim().toLowerCase(),
      },
      branch: updatedBranch,
      deliveryType,
      deliveryDate: deliveryDate.trim(),
      deliverySlot: deliverySlot.trim(),
      deliveryAddress: {
        ...(order.deliveryAddress || {}),
        house: house.trim(),
        street: street.trim(),
        area: area.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
      },
      orderStatus,
      paymentStatus,
      totalAmount: Math.max(0, Number(totalAmount) || 0),
      orderNotes: orderNotes.trim(),
    };

    try {
      const targetId =
        order._id && !String(order._id).startsWith('local_')
          ? order._id
          : order.orderNumber;
      let savedOrder = { ...order, ...payload };
      try {
        const res = await api.updateOrder(targetId, payload);
        if (res?.success && res.order) {
          savedOrder = { ...savedOrder, ...res.order };
        }
      } catch (apiErr: any) {
        if (order._id && !String(order._id).startsWith('local_')) {
          setError(apiErr?.message || 'Could not save changes to server.');
          setSaving(false);
          return;
        }
      }

      updateLocalOrderRecord(order.orderNumber, payload);
      onSaved(savedOrder);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-chocolate/65 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit Order ${order.orderNumber}`}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-5 sm:p-7 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4 border border-brand-chocolate/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-brand-chocolate/10">
          <div>
            <h3 className="font-heading text-xl text-brand-chocolate font-extrabold">
              Edit Order #{order.orderNumber}
            </h3>
            <p className="text-[11px] text-brand-chocolate/65">
              Update customer contact, delivery details, branch, amount, or status.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit order modal"
            className="w-8 h-8 rounded-full bg-brand-cream hover:bg-brand-peach text-brand-chocolate flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Customer Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Phone *</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Email</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Branch</label>
              <select
                value={branchCode}
                onChange={(e) => setBranchCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 bg-white text-brand-chocolate"
              >
                <option value="">Keep Current ({order.branch?.branchName})</option>
                {branches.map((b) => (
                  <option key={b.branchCode} value={b.branchCode}>
                    {b.shortName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Delivery Mode</label>
              <select
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value === 'PICKUP' ? 'PICKUP' : 'DELIVERY')}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 bg-white text-brand-chocolate"
              >
                <option value="DELIVERY">Home Delivery</option>
                <option value="PICKUP">Self-Pickup</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Delivery Date</label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Time Slot</label>
              <input
                type="text"
                value={deliverySlot}
                onChange={(e) => setDeliverySlot(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">House / Flat</label>
              <input
                type="text"
                value={house}
                onChange={(e) => setHouse(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Street / Road</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Area / City</label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">PIN Code</label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">
                Total Amount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 font-bold text-brand-chocolate"
              />
              <p className="text-[10px] text-brand-chocolate/60 mt-1">
                For custom cake orders, enter the amount decided by the branch chef after verifying the cake.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Order Status</label>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 bg-white font-semibold text-brand-chocolate"
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-brand-chocolate block mb-1">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 bg-white font-semibold text-brand-chocolate"
              >
                {PAYMENT_STATUSES.map((ps) => (
                  <option key={ps} value={ps}>
                    {ps}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-brand-chocolate block mb-1">Order Notes</label>
            <textarea
              rows={2}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-brand-chocolate/20 text-brand-chocolate font-bold hover:bg-brand-cream cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold font-bold hover:bg-brand-caramel hover:text-white transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Order Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
