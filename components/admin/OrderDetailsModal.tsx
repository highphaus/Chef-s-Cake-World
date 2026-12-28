'use client';

import React from 'react';
import { X, MessageCircle, MapPin, Phone, Mail, Calendar, Package } from 'lucide-react';
import { formatWhatsAppDigits } from '@/lib/branchesData';
import { isCustomCakeItem } from '@/lib/customCakeConfig';

interface OrderDetailsModalProps {
  order: any | null;
  onClose: () => void;
}

export default function OrderDetailsModal({ order, onClose }: OrderDetailsModalProps) {
  if (!order) return null;

  const addr = order.deliveryAddress || {};
  const addressText =
    order.deliveryType === 'PICKUP'
      ? `Self-Pickup at ${order.branch?.branchName || 'Branch'}`
      : [addr.house, addr.street, addr.area, addr.city, addr.state, addr.pincode ? `PIN ${addr.pincode}` : '']
          .filter(Boolean)
          .join(', ');

  const customerWaPhone = order.customer?.phone ? formatWhatsAppDigits(order.customer.phone) : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-chocolate/65 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Order ${order.orderNumber} full details`}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-5 sm:p-7 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-5 border border-brand-chocolate/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-brand-chocolate/10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-heading text-xl text-brand-chocolate font-extrabold">
                Order #{order.orderNumber}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-brand-peach text-brand-chocolate">
                {order.orderStatus || 'Confirmed'}
              </span>
              {order.paymentMethod === 'WHATSAPP' && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                  WhatsApp Order
                </span>
              )}
            </div>
            {order.createdAt && (
              <p className="text-[11px] text-brand-chocolate/60 mt-1">
                Placed on {new Date(order.createdAt).toLocaleString()}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="w-8 h-8 rounded-full bg-brand-cream hover:bg-brand-peach text-brand-chocolate flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Customer & Branch Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-brand-cream/45 border border-brand-chocolate/10 space-y-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-caramel block">
              Customer Information
            </span>
            <p className="font-bold text-sm text-brand-chocolate">{order.customer?.name || 'Customer'}</p>
            <p className="flex items-center gap-1.5 text-brand-chocolate/80">
              <Phone className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
              <span>{order.customer?.phone || addr.phone || '—'}</span>
            </p>
            {order.customer?.email && (
              <p className="flex items-center gap-1.5 text-brand-chocolate/80 break-all">
                <Mail className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
                <span>{order.customer.email}</span>
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-brand-cream/45 border border-brand-chocolate/10 space-y-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-caramel block">
              Branch &amp; Fulfillment
            </span>
            <p className="font-bold text-sm text-brand-chocolate">
              {order.branch?.branchName || "Chef's Cake World"}
            </p>
            <p className="flex items-center gap-1.5 text-brand-chocolate/80">
              <Calendar className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
              <span>
                {order.deliveryDate} &bull; {order.deliverySlot}
              </span>
            </p>
            <p className="flex items-start gap-1.5 text-brand-chocolate/80">
              <MapPin className="w-3.5 h-3.5 text-brand-caramel shrink-0 mt-0.5" />
              <span>
                <strong className="uppercase text-[10px] mr-1">
                  [{order.deliveryType === 'PICKUP' ? 'Pickup' : 'Delivery'}]
                </strong>
                {addressText || '—'}
              </span>
            </p>
            {addr.landmark && (
              <p className="text-[11px] text-brand-chocolate/65 pl-5">Landmark: {addr.landmark}</p>
            )}
          </div>
        </div>

        {/* Ordered Items */}
        <div className="space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand-chocolate flex items-center gap-1.5">
            <Package className="w-4 h-4 text-brand-caramel" />
            <span>Ordered Cakes &amp; Items ({order.items?.length || 0})</span>
          </span>
          <div className="divide-y divide-brand-chocolate/10 rounded-2xl border border-brand-chocolate/10 overflow-hidden bg-white">
            {(order.items || []).map((it: any, idx: number) => (
              <div key={idx} className="p-3.5 flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-3 min-w-0">
                  {it.productImage && (
                    <a
                      href={it.productImage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-14 h-14 rounded-xl overflow-hidden border border-brand-chocolate/15 bg-brand-cream shrink-0 block"
                      title="View full reference image"
                    >
                      <img
                        src={it.productImage}
                        alt={it.productName}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  )}
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-bold text-brand-chocolate text-sm">
                      {it.quantity}x {it.productName}
                    </p>
                    <p className="text-brand-chocolate/75">
                      Weight: <strong>{it.selectedWeight}</strong> &bull; Flavour:{' '}
                      <strong>{it.selectedFlavour || 'Signature'}</strong> &bull;{' '}
                      <span className="font-semibold">{it.isEggless ? 'Eggless' : 'With Egg'}</span>
                    </p>
                    {it.customMessage && (
                      <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded inline-block mt-1">
                        Cake Message: &ldquo;{it.customMessage}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
                <span className="font-bold text-brand-chocolate text-sm shrink-0">
                  {isCustomCakeItem(it) && Number(it.totalPrice ?? it.unitPrice ?? 0) === 0
                    ? 'Chef Quote'
                    : `₹${it.totalPrice ?? Number(it.unitPrice || 0) * Number(it.quantity || 1)}`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Notes & Totals */}
        <div className="p-4 rounded-2xl bg-brand-peach/35 border border-brand-chocolate/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            {order.orderNotes ? (
              <p className="text-brand-chocolate">
                <strong>Order Notes:</strong> {order.orderNotes}
              </p>
            ) : (
              <p className="text-brand-chocolate/65">No special delivery notes.</p>
            )}
            <p className="text-brand-chocolate/75">
              Payment: <strong>{order.paymentMethod || 'WHATSAPP'}</strong> ({order.paymentStatus || 'CONFIRMED'})
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0 space-y-0.5">
            {Number(order.discount) > 0 && (
              <p className="text-[11px] text-emerald-700 font-semibold">
                Discount{order.couponCode ? ` (${order.couponCode})` : ''}: -₹{order.discount}
              </p>
            )}
            <p className="font-heading text-xl font-black text-brand-chocolate">
              {Array.isArray(order.items) &&
              order.items.length > 0 &&
              order.items.every(isCustomCakeItem) &&
              Number(order.totalAmount || 0) === 0
                ? 'Total: Custom Quote'
                : `Total: ₹${order.totalAmount}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {order.whatsappUrl && (
            <a
              href={order.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Open Order WhatsApp</span>
            </a>
          )}
          {!order.whatsappUrl && customerWaPhone && (
            <a
              href={`https://wa.me/${customerWaPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Message Customer</span>
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
