'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Cake,
  Truck,
  Package,
  Calendar,
  Printer,
  ShoppingBag,
  Store,
  ChevronRight,
  Check,
  MessageCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import {
  isCustomCakeItem,
  resolveWhatsAppImageUrl,
  shareCustomImagesWithText,
  imageSourceToFile,
} from '@/lib/customCakeConfig';
import { formatWhatsAppDigits } from '@/lib/branchesData';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sharingPhotos, setSharingPhotos] = useState(false);
  const [shareHint, setShareHint] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) return;
      const orderKey = String(id);
      const readLocalOrder = () => {
        if (typeof window === 'undefined') return null;
        try {
          const raw = localStorage.getItem(`ccw_order_${orderKey}`);
          return raw ? JSON.parse(raw) : null;
        } catch {
          return null;
        }
      };

      const localCached = readLocalOrder();
      if (localCached) {
        setOrder(localCached);
      }

      try {
        if (!localCached) setLoading(true);
        const res = await api.getOrderById(orderKey);
        if (res.success && res.order) {
          setOrder(res.order);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="font-heading text-lg text-brand-chocolate">Retrieving order confirmation &amp; live timeline...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto py-24 text-center px-4 space-y-4">
        <h2 className="font-heading text-2xl text-brand-chocolate">Order Not Found</h2>
        <p className="text-sm text-brand-chocolate/70">
          We could not locate this order reference. Please check your order number or account history.
        </p>
        <Link href="/" className="inline-block px-6 py-2.5 rounded-full bg-brand-chocolate text-brand-gold font-bold text-sm">
          Return Home
        </Link>
      </div>
    );
  }

  // Ordered timeline phases
  const stages = [
    { title: 'Confirmed', desc: 'Order received and verified' },
    { title: 'Preparing', desc: 'Baking and decorating by pastry chef' },
    { title: 'Ready for Dispatch', desc: 'Chilled packaging & quality checked' },
    { title: 'Out for Delivery', desc: 'On the way to your celebration' },
    { title: 'Delivered', desc: 'Safely handed over to you' },
  ];

  const orderItems: any[] = Array.isArray(order.items) ? order.items : [];
  const customOrderImageSources = orderItems
    .filter((it: any) => isCustomCakeItem(it))
    .map((it: any) => String(it?.productImage || '').trim())
    .filter(Boolean);

  const siteOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://www.chefscakeworld.com';

  const branchWaDigits = formatWhatsAppDigits(order.branch?.phone || '9847960677');
  const resolvedWaText =
    order.waMessage ||
    [
      ...orderItems.map((it: any, idx: number) => {
        const imgUrl = resolveWhatsAppImageUrl(
          it.productImage,
          siteOrigin,
          `/api-proxy/orders/${order.orderNumber}/item-image/${idx}`
        );
        const eggTag = it.isEggless ? 'Eggless' : 'With Egg';
        const qtyPart = it.quantity > 1 ? ` x${it.quantity}` : '';
        return `${orderItems.length > 1 ? `Cake ${idx + 1}` : 'Cake'}: ${it.productName} (${it.selectedWeight}, ${eggTag})${qtyPart}${imgUrl ? `\nImage: ${imgUrl}` : ''}`;
      }),
      ``,
      `Name: ${order.customer?.name || ''}`,
      `Phone: ${order.customer?.phone || ''}`,
    ]
      .filter((l) => l !== null && l !== undefined)
      .join('\n');

  const resolvedWhatsappUrl =
    order.whatsappUrl || `https://wa.me/${branchWaDigits}?text=${encodeURIComponent(resolvedWaText)}`;

  const handleSendPhotosToWhatsApp = async (imagesToSend: string[], customLabel?: string) => {
    setSharingPhotos(true);
    setShareHint('');
    try {
      const shared = await shareCustomImagesWithText({
        title: customLabel || `Order ${order.orderNumber}`,
        text: resolvedWaText,
        imageSources: imagesToSend,
      });
      if (!shared) {
        for (let i = 0; i < imagesToSend.length; i += 1) {
          const file = await imageSourceToFile(
            imagesToSend[i],
            `cake-${order.orderNumber}-${i + 1}.jpg`
          );
          if (file) {
            const dlUrl = URL.createObjectURL(file);
            const a = document.createElement('a');
            a.href = dlUrl;
            a.download = file.name;
            a.click();
            setTimeout(() => URL.revokeObjectURL(dlUrl), 4000);
          }
        }
        window.open(resolvedWhatsappUrl, '_blank', 'noopener,noreferrer');
        setShareHint(
          'Cake image(s) downloaded and WhatsApp opened — you can also attach the downloaded photo directly in chat.'
        );
      }
    } finally {
      setSharingPhotos(false);
    }
  };

  const currentStatusIndex = stages.findIndex((s) => s.title.toLowerCase() === order.orderStatus.toLowerCase());

  return (
    <div className="max-w-4xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-6 sm:space-y-10">
      {/* Success Hero Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-5 xs:p-6 sm:p-10 border border-brand-chocolate/10 shadow-cake-soft text-center space-y-3 sm:space-y-4">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand-peach text-brand-chocolate flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-brand-caramel" />
        </div>

        <span className="text-xs uppercase font-bold text-brand-caramel tracking-wider block">
          Order Placed Successfully
        </span>

        <h1 className="font-heading text-[clamp(1.5rem,3.5vw,2.25rem)] leading-tight text-brand-chocolate">
          Thank You, {order.customer.name.split(' ')[0]}!
        </h1>

        <p className="text-xs sm:text-sm text-brand-chocolate/80 max-w-md mx-auto leading-relaxed">
          Your order has been allocated to our <strong>{order.branch.branchName}</strong> kitchen.
          We will bake and decorate your cakes with the highest care and precision.
        </p>

        <div className="inline-block px-3.5 sm:px-4 py-2 rounded-xl bg-brand-peach/40 border border-brand-chocolate/10 font-bold text-xs sm:text-sm text-brand-chocolate">
          Order Number: <span className="text-brand-caramel font-heading tracking-wide">{order.orderNumber}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <a
            href={resolvedWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open Order in Branch WhatsApp</span>
          </a>
          {customOrderImageSources.length > 0 && (
            <button
              type="button"
              disabled={sharingPhotos}
              onClick={() => handleSendPhotosToWhatsApp(customOrderImageSources)}
              className="px-5 py-2.5 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {sharingPhotos ? 'Preparing Photo...' : 'Send Cake Image to WhatsApp'}
              </span>
            </button>
          )}
        </div>

        {shareHint && (
          <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl max-w-lg mx-auto">
            {shareHint}
          </p>
        )}
      </div>

      {/* Live Order Timeline */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-6 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-brand-chocolate/10">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-brand-caramel" />
            <h2 className="font-heading text-lg sm:text-xl text-brand-chocolate">Live Order Progress</h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-brand-caramel text-white font-bold text-xs uppercase tracking-wider">
            {order.orderStatus}
          </span>
        </div>

        <div className="relative pl-6 border-l-2 border-brand-chocolate/20 space-y-8 my-4">
          {stages.map((stage, idx) => {
            const isCompleted = currentStatusIndex >= idx;
            const isCurrent = currentStatusIndex === idx;

            return (
              <div key={idx} className="relative group">
                <div
                  className={`absolute -left-[31px] top-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isCompleted
                      ? 'bg-brand-chocolate text-brand-gold'
                      : 'bg-brand-cream text-brand-chocolate/40 border border-brand-chocolate/20'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </div>
                <div>
                  <h4 className={`text-sm font-bold ${isCurrent ? 'text-brand-caramel font-heading text-base' : 'text-brand-chocolate'}`}>
                    {stage.title}
                  </h4>
                  <p className="text-xs text-brand-chocolate/60 mt-0.5">{stage.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Summary & Fulfillment Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cakes Breakdown */}
        <div className="bg-white rounded-3xl p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
          <h3 className="font-heading text-lg text-brand-chocolate pb-2 border-b border-brand-chocolate/10 flex items-center gap-2">
            <Cake className="w-4 h-4 text-brand-caramel" />
            <span>Items Ordered</span>
          </h3>

          <div className="space-y-3">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="flex gap-3 text-xs pb-3 border-b border-brand-chocolate/5">
                {item.productImage ? (
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-12 h-12 rounded-lg object-cover bg-brand-cream/40 flex-shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-[#FAF6F0] border border-brand-chocolate/10 flex items-center justify-center text-brand-caramel flex-shrink-0">
                    <Cake className="w-5 h-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-brand-chocolate truncate">{item.productName}</h4>
                  <p className="text-brand-chocolate/70">
                    {item.selectedWeight} &bull; {item.isEggless ? 'Eggless' : 'With Egg'} &bull; Qty: {item.quantity}
                  </p>
                  {item.customMessage && (
                    <p className="text-[10px] text-brand-caramel italic">
                      Inscription: &ldquo;{item.customMessage}&rdquo;
                    </p>
                  )}
                  {isCustomCakeItem(item) && item.productImage && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={sharingPhotos}
                        onClick={() =>
                          handleSendPhotosToWhatsApp(
                            [item.productImage],
                            `${item.productName} - Order ${order.orderNumber}`
                          )
                        }
                        className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-brand-peach/70 hover:bg-brand-chocolate text-brand-chocolate hover:text-white cursor-pointer disabled:opacity-50"
                      >
                        Send / Download Cake Photo
                      </button>
                    </div>
                  )}
                </div>
                {isCustomCakeItem(item) && Number(item.totalPrice ?? item.unitPrice ?? 0) <= 0 ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-peach/70 text-brand-chocolate shrink-0 self-start">
                    Chef Quote Pending
                  </span>
                ) : (
                  <span className="font-bold text-brand-chocolate">
                    ₹{item.totalPrice}
                  </span>
                )}
              </div>
            ))}
          </div>

          {orderItems.length > 0 && orderItems.every(isCustomCakeItem) ? (
            Number(order.totalAmount || 0) > 0 ? (
              <div className="pt-2 space-y-1.5 text-xs text-brand-chocolate/80">
                <div className="flex justify-between text-sm font-bold text-brand-chocolate pt-2 border-t border-brand-chocolate/10">
                  <span>Chef Verified Amount:</span>
                  <span className="font-heading text-lg font-extrabold text-emerald-700">₹{order.totalAmount}</span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-brand-peach/45 border border-brand-chocolate/15 text-xs text-brand-chocolate leading-relaxed">
                <strong>Pricing Pending Chef Verification:</strong> Our branch chef will verify your custom cake on WhatsApp and reveal the final amount once confirmed.
              </div>
            )
          ) : (
            <div className="pt-2 space-y-1.5 text-xs text-brand-chocolate/80">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-bold">₹{order.subtotal}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-brand-chocolate pt-2 border-t border-brand-chocolate/10">
                <span>Total Payable:</span>
                <span className="font-heading text-lg font-extrabold text-brand-chocolate">₹{order.totalAmount}</span>
              </div>
            </div>
          )}
        </div>

        {/* Fulfillment & Delivery Details */}
        <div className="bg-white rounded-3xl p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
          <h3 className="font-heading text-lg text-brand-chocolate pb-2 border-b border-brand-chocolate/10 flex items-center gap-2">
            <Truck className="w-4 h-4 text-brand-caramel" />
            <span>Delivery &amp; Branch Hub</span>
          </h3>

          <div className="space-y-3 text-xs text-brand-chocolate/80">
            <div>
              <span className="font-bold text-brand-chocolate block">Scheduled Slot:</span>
              <p className="mt-0.5 text-brand-caramel font-semibold">
                {order.deliveryDate} &bull; {order.deliverySlot}
              </p>
            </div>

            <div>
              <span className="font-bold text-brand-chocolate block">Fulfillment Kitchen:</span>
              <p className="mt-0.5">{order.branch.branchName}</p>
              <p className="text-[11px] text-brand-chocolate/60">{order.branch.address}</p>
            </div>

            <div>
              <span className="font-bold text-brand-chocolate block">Destination Address:</span>
              <p className="mt-0.5">
                {order.deliveryAddress.house}, {order.deliveryAddress.street}, {order.deliveryAddress.city} - {order.deliveryAddress.pincode}
              </p>
            </div>

            <div>
              <span className="font-bold text-brand-chocolate block">Order Mode:</span>
              <p className="mt-0.5">
                <strong>{order.paymentMethod === 'WHATSAPP' ? 'Direct Branch WhatsApp Order' : order.paymentMethod}</strong> &bull;{' '}
                <strong className="text-brand-caramel">{order.paymentStatus}</strong>
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-brand-chocolate/10 flex flex-col gap-2.5">
            <a
              href={resolvedWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Open Order in Branch WhatsApp</span>
            </a>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 min-h-[44px] rounded-xl border border-brand-chocolate/20 text-brand-chocolate font-bold text-xs hover:bg-brand-peach/40 flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
              <Link
                href="/"
                className="flex-1 py-2.5 min-h-[44px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-xs hover:bg-brand-caramel hover:text-white text-center flex items-center justify-center"
              >
                Back to Store
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

