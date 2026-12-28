'use client';

import React from 'react';
import Link from 'next/link';
import { isCustomCakeItem } from '@/lib/customCakeConfig';
import {
  Eye,
  Pencil,
  Trash2,
  MessageCircle,
  MapPin,
  Phone,
  Mail,
  Calendar,
  ExternalLink,
} from 'lucide-react';

interface AdminOrderCardProps {
  order: any;
  onViewDetails: (order: any) => void;
  onEdit: (order: any) => void;
  onDelete: (order: any) => void;
  onChangeStatus?: (order: any) => void;
}

export default function AdminOrderCard({
  order,
  onViewDetails,
  onEdit,
  onDelete,
  onChangeStatus,
}: AdminOrderCardProps) {
  const addr = order.deliveryAddress || {};
  const addrSummary =
    order.deliveryType === 'PICKUP'
      ? `Self-Pickup at ${order.branch?.branchName || 'Store'}`
      : [addr.house, addr.street, addr.area, addr.city, addr.pincode ? `PIN ${addr.pincode}` : '']
          .filter(Boolean)
          .join(', ');

  return (
    <div className="rounded-2xl border border-brand-chocolate/12 bg-white shadow-2xs hover:shadow-cake-soft transition-shadow overflow-hidden">
      {/* Top Header Strip: Order Ref + Amount + All Management Buttons Always Visible */}
      <div className="px-4 py-3 bg-brand-cream/45 border-b border-brand-chocolate/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-heading text-sm sm:text-base font-extrabold text-brand-chocolate">
            #{order.orderNumber}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-brand-peach text-brand-chocolate">
            {order.orderStatus || 'Confirmed'}
          </span>
          {order.paymentMethod === 'WHATSAPP' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
              WhatsApp Order
            </span>
          )}
          <span className="text-sm font-black text-brand-chocolate ml-1">
            {Array.isArray(order.items) &&
            order.items.length > 0 &&
            order.items.every(isCustomCakeItem) &&
            Number(order.totalAmount || 0) === 0
              ? 'Custom Quote'
              : `₹${order.totalAmount ?? 0}`}
          </span>
          {order.createdAt && (
            <span className="text-[11px] text-brand-chocolate/60">
              &bull; {new Date(order.createdAt).toLocaleString()}
            </span>
          )}
        </div>

        {/* All Action Buttons Clearly Visible Without Horizontal Scroll */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onViewDetails(order)}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-brand-cream text-brand-chocolate border border-brand-chocolate/20 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(order)}
            className="px-2.5 py-1.5 rounded-lg bg-brand-peach/70 hover:bg-brand-peach text-brand-chocolate border border-brand-chocolate/20 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>

          {onChangeStatus && (
            <button
              type="button"
              onClick={() => onChangeStatus(order)}
              className="px-2.5 py-1.5 rounded-lg bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white text-[11px] font-bold cursor-pointer transition-colors"
            >
              Status
            </button>
          )}

          {order.whatsappUrl && (
            <a
              href={order.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          )}

          <Link
            href={`/order-confirmation/${order.orderNumber}`}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-brand-cream text-brand-chocolate/80 border border-brand-chocolate/15 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
            title="View Tracking Page"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Track</span>
          </Link>

          <button
            type="button"
            onClick={() => onDelete(order)}
            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Body Grid: Customer, Cakes Ordered, Branch & Address */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-brand-chocolate/85">
        {/* Col 1: Customer */}
        <div className="space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-caramel block">
            Customer
          </span>
          <p className="font-bold text-sm text-brand-chocolate">{order.customer?.name || 'Customer'}</p>
          <p className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
            <span>{order.customer?.phone || addr.phone || '—'}</span>
          </p>
          {order.customer?.email && (
            <p className="flex items-center gap-1.5 text-[11px] text-brand-chocolate/70 break-all">
              <Mail className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
              <span>{order.customer.email}</span>
            </p>
          )}
        </div>

        {/* Col 2: Items */}
        <div className="space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-caramel block">
            Ordered Cakes ({order.items?.length || 0})
          </span>
          <div className="space-y-1">
            {(order.items || []).map((it: any, i: number) => (
              <div key={i} className="leading-snug">
                <span className="font-bold text-brand-chocolate">
                  {it.quantity || 1}x {it.productName}
                </span>{' '}
                <span className="text-brand-chocolate/70">
                  ({it.selectedWeight}, {it.isEggless ? 'Eggless' : 'With Egg'})
                </span>
                {it.customMessage && (
                  <span className="block text-[11px] text-amber-800 italic">
                    Msg: &ldquo;{it.customMessage}&rdquo;
                  </span>
                )}
              </div>
            ))}
          </div>
          {order.orderNotes && (
            <p className="text-[11px] text-brand-chocolate/75 bg-brand-cream/50 px-2.5 py-1 rounded-lg mt-1">
              <strong>Note:</strong> {order.orderNotes}
            </p>
          )}
        </div>

        {/* Col 3: Branch & Delivery */}
        <div className="space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-caramel block">
            Branch &amp; Fulfillment
          </span>
          <p className="font-bold text-brand-chocolate">{order.branch?.branchName || "Chef's Cake World"}</p>
          <p className="flex items-center gap-1.5 text-[11px]">
            <Calendar className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
            <span>
              {order.deliveryDate} &bull; {order.deliverySlot}
            </span>
          </p>
          {addrSummary && (
            <p className="flex items-start gap-1.5 text-[11px] text-brand-chocolate/75 leading-snug">
              <MapPin className="w-3.5 h-3.5 text-brand-caramel shrink-0 mt-0.5" />
              <span>
                <strong className="uppercase text-[10px] mr-1">
                  [{order.deliveryType === 'PICKUP' ? 'Pickup' : 'Delivery'}]
                </strong>
                {addrSummary}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
