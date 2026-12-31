'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Truck,
  Store,
  MessageCircle,
  Phone,
  ArrowRight,
  ShoppingBag,
  Clock,
  Lock,
  LogIn,
  UserPlus,
  X,
  MapPin,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { useSavedAddresses } from '@/hooks/useSavedAddresses';
import { SavedAddressItem } from '@/lib/savedAddresses';
import { findNearestBranchByPincode, formatWhatsAppDigits } from '@/lib/branchesData';
import {
  appendLocalOrderRecord,
  appendLocalWhatsAppAttempt,
  LocalOrderAttemptRecord,
} from '@/lib/orderLedger';
import { api } from '@/lib/api';
import { trackMetaEvent } from '@/components/analytics/MetaPixel';
import { isCustomCakeItem, resolveWhatsAppImageUrl } from '@/lib/customCakeConfig';
import { MASTER_PRODUCTS } from '@/lib/productsData';

const AuthCard = dynamic(() => import('@/components/auth/AuthCard'), { ssr: false });

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart, deliveryDate: contextDeliveryDate, deliverySlot: contextDeliverySlot } = useCart();
  const { user, loading: authLoading } = useAuth();
  const [authModalTab, setAuthModalTab] = useState<'login' | 'signup' | null>(null);
  const {
    branches: contextBranches,
    pincode: savedPincode,
    selectedBranch: contextBranch,
    branchResult,
    openPopup,
    applyPincode,
  } = useBranch();

  const [customerDetails, setCustomerDetails] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    if (!user) return;
    setCustomerDetails((prev) => ({
      name: prev.name || user.name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || user.phone || '',
    }));
  }, [user]);

  const [deliveryType, setDeliveryType] = useState<'DELIVERY' | 'PICKUP'>('DELIVERY');

  const [address, setAddress] = useState({
    house: '',
    street: '',
    area: '',
    city: 'Alamcode',
    state: 'Kerala',
    pincode: '',
    landmark: '',
    deliveryInstructions: '',
  });

  const {
    addresses: savedAddresses,
    defaultAddress,
    saveAddress: persistSavedAddress,
    setDefaultAddress,
    deleteAddress: removeSavedAddress,
  } = useSavedAddresses(user);

  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddressForm, setShowAddressForm] = useState<boolean>(false);
  const [editingAddressId, setEditingAddressId] = useState<string>('');
  const [addressLabel, setAddressLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [saveAddressForFuture, setSaveAddressForFuture] = useState<boolean>(true);
  const [makeDefaultAddress, setMakeDefaultAddress] = useState<boolean>(true);
  const [addressNotice, setAddressNotice] = useState<string>('');
  const [hasAppliedDefaultAddr, setHasAppliedDefaultAddr] = useState<boolean>(false);

  const selectSavedAddressIntoForm = (item: SavedAddressItem) => {
    setSelectedAddressId(item.id);
    setAddress((prev) => ({
      ...prev,
      house: item.house || '',
      street: item.street || '',
      area: item.area || '',
      city: item.city || prev.city || 'Alamcode',
      state: item.state || 'Kerala',
      pincode: item.pincode || prev.pincode || '',
      landmark: item.landmark || '',
    }));
    if (item.fullName || item.phone) {
      setCustomerDetails((prev) => ({
        ...prev,
        name: prev.name || item.fullName || '',
        phone: prev.phone || item.phone || '',
      }));
    }
    setShowAddressForm(false);
    setEditingAddressId('');
    setAddressNotice('');
  };

  useEffect(() => {
    if (!hasAppliedDefaultAddr && defaultAddress) {
      setHasAppliedDefaultAddr(true);
      selectSavedAddressIntoForm(defaultAddress);
    } else if (savedAddresses.length === 0) {
      setShowAddressForm(true);
    }
  }, [defaultAddress, savedAddresses.length, hasAppliedDefaultAddr]);

  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [branches, setBranches] = useState<any[]>([]);
  const [pincodeResolution, setPincodeResolution] = useState<any>(null);
  const [pincodeLoading, setPincodeLoading] = useState(false);

  // Delivery Scheduling
  const [deliveryDate, setDeliveryDate] = useState(() => {
    if (contextDeliveryDate) return contextDeliveryDate;
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [deliverySlot, setDeliverySlot] = useState(() => {
    if (contextDeliverySlot === 'midnight') return '11:00 PM - 12:00 AM (Midnight Special)';
    if (contextDeliverySlot === 'morning') return '10:00 AM - 01:00 PM (Morning)';
    if (contextDeliverySlot === 'evening') return '06:00 PM - 09:00 PM (Evening)';
    return '02:00 PM - 05:00 PM (Afternoon)';
  });

  useEffect(() => {
    if (contextDeliveryDate) setDeliveryDate(contextDeliveryDate);
  }, [contextDeliveryDate]);
  useEffect(() => {
    if (cart.items.length > 0) {
      trackMetaEvent('InitiateCheckout', {
        num_items: cart.items.reduce((acc, item) => acc + item.quantity, 0),
        value: Math.max(0, cart.subtotal - cart.discount),
        currency: 'INR',
      });
    }
    // Fire once on checkout arrival when cart is loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [orderNotes, setOrderNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch branches with local live admin branches fallback (preserving phone numbers for WhatsApp routing)
  useEffect(() => {
    const preferredBranch = contextBranch || contextBranches[0];
    const fallbackBranches = contextBranches.map((b) => ({
      _id: b._id || b.branchCode,
      branchCode: b.branchCode,
      name: b.name,
      shortName: b.shortName,
      address: b.address,
      phone: b.phone,
      rawPhone: b.rawPhone,
      city: b.city,
    }));
    setBranches(fallbackBranches);

    const fetchBranches = async () => {
      try {
        const res = await api.getBranches();
        if (res.success && res.branches && res.branches.length > 0) {
          const enriched = res.branches.map((b: any) => {
            const localMeta = contextBranches.find(
              (lb) => lb.branchCode === b.branchCode || lb.name === b.name
            );
            return {
              ...b,
              ...localMeta,
              _id: b._id || localMeta?._id || localMeta?.branchCode || b.branchCode,
              phone: localMeta?.phone || b.phone || '+91 98479 60677',
              rawPhone: localMeta?.rawPhone || b.rawPhone || '9847960677',
            };
          });
          setBranches(enriched);
          const matchedFromContext = contextBranch
            ? enriched.find(
                (b: any) =>
                  b.branchCode === contextBranch.branchCode ||
                  b._id === contextBranch._id
              )
            : null;
          setSelectedBranchId((prev) =>
            matchedFromContext?._id ||
            matchedFromContext?.branchCode ||
            prev ||
            enriched[0]._id ||
            enriched[0].branchCode
          );
          return;
        }
      } catch (err) {
        // Fallback already seeded from contextBranches
      }
      if (fallbackBranches.length > 0) {
        setSelectedBranchId((prev) =>
          (contextBranch?._id || contextBranch?.branchCode) ||
          prev ||
          preferredBranch?._id ||
          fallbackBranches[0]._id
        );
      }
    };
    fetchBranches();
  }, [contextBranches, contextBranch]);

  // Check pincode when pincode changes and reaches 6 digits
  useEffect(() => {
    if (address.pincode.length === 6) {
      const checkPin = async () => {
        setPincodeLoading(true);
        setPincodeResolution(null);
        setErrorMessage('');

        const localMatch = findNearestBranchByPincode(address.pincode, contextBranches);
        if (localMatch) {
          setPincodeResolution({
            isServiceable: true,
            deliveryFee: localMatch.deliveryFee,
            branch: {
              id: localMatch.branch._id || localMatch.branch.branchCode,
              branchCode: localMatch.branch.branchCode,
              name: localMatch.branch.name,
              address: localMatch.branch.address,
              phone: localMatch.branch.phone,
              rawPhone: localMatch.branch.rawPhone,
              city: localMatch.branch.city,
            },
          });
          setSelectedBranchId(localMatch.branch._id || localMatch.branch.branchCode);
          if (address.pincode !== savedPincode) {
            applyPincode(address.pincode);
          }
        }

        try {
          const res = await api.checkPincode(address.pincode);
          if (res.isServiceable && res.branch) {
            const cleanBranchName = String(res.branch.name || '').replace(/attingal/gi, 'Alamcode');
            const cleanBranchAddr = String(res.branch.address || '').replace(/attingal/gi, 'Alamcode');
            const cleanBranchCity = String(res.branch.city || '').replace(/attingal/gi, 'Alamcode');
            if (!localMatch) {
              setPincodeResolution({
                ...res,
                branch: {
                  ...res.branch,
                  name: cleanBranchName,
                  address: cleanBranchAddr,
                  city: cleanBranchCity,
                },
              });
              setSelectedBranchId(res.branch.id);
            } else if (res.branch.id) {
              setPincodeResolution((prev: any) =>
                prev ? { ...prev, branch: { ...prev.branch, id: res.branch.id } } : prev
              );
              setSelectedBranchId(res.branch.id);
            }
            if (res.deliverySlots && res.deliverySlots.length > 0 && res.deliverySlots[0]?.label) {
              setDeliverySlot(res.deliverySlots[0].label);
            }
          }
        } catch {
          // Local branch matcher already assigned nearest shop cleanly
        } finally {
          setPincodeLoading(false);
        }
      };
      checkPin();
    }
  }, [address.pincode, contextBranches, savedPincode, applyPincode]);

  useEffect(() => {
    if (savedPincode && !selectedAddressId) {
      setAddress((prev) => ({
        ...prev,
        pincode: prev.pincode || savedPincode,
        city: contextBranch?.city || prev.city,
      }));
    }
  }, [savedPincode, contextBranch, selectedAddressId]);

  useEffect(() => {
    if (contextBranch && branches.length > 0) {
      const matched = branches.find(
        (b) =>
          b.branchCode === contextBranch.branchCode ||
          b.name?.toLowerCase().includes(contextBranch.shortName.toLowerCase())
      );
      if (matched?._id) {
        setSelectedBranchId(matched._id);
      }
    }
  }, [contextBranch, branches]);

  const onlyCustomCakes =
    cart.items.length > 0 && cart.items.every((item) => isCustomCakeItem(item));
  const hasCustomCake = cart.items.some((item) => isCustomCakeItem(item));
  const deliveryFee = 0;

  const finalTotal = onlyCustomCakes ? 0 : Math.max(0, cart.subtotal);

  // Resolve active fulfillment branch & WhatsApp number strictly from matched pincode branch
  const selectedPickupBranch =
    contextBranch ||
    branches.find((b) => b._id === selectedBranchId || b.branchCode === selectedBranchId) ||
    contextBranches[0];

  const resolvedOrderBranch =
    deliveryType === 'PICKUP'
      ? {
          _id:
            (contextBranch &&
              (branches.find((b) => b.branchCode === contextBranch.branchCode)?._id ||
                contextBranch._id ||
                contextBranch.branchCode)) ||
            selectedPickupBranch?._id ||
            selectedPickupBranch?.branchCode ||
            'CCW-KL-07',
          branchCode: contextBranch?.branchCode || selectedPickupBranch?.branchCode || 'CCW-KL-07',
          name: contextBranch?.name || selectedPickupBranch?.name || "Chef's Cake World, Alamcode",
          address: contextBranch?.address || selectedPickupBranch?.address || 'Alamcode Junction, Kerala',
          phone: contextBranch?.phone || selectedPickupBranch?.phone || '+91 98479 60677',
          rawPhone: contextBranch?.rawPhone || selectedPickupBranch?.rawPhone || selectedPickupBranch?.phone || '9847960677',
          city: contextBranch?.city || selectedPickupBranch?.city || 'Alamcode',
          pincode: savedPincode || selectedPickupBranch?.pincode || '695102',
        }
      : {
          _id:
            pincodeResolution?.branch?.id ||
            selectedPickupBranch?._id ||
            selectedPickupBranch?.branchCode ||
            'CCW-KL-07',
          branchCode:
            pincodeResolution?.branch?.branchCode ||
            contextBranch?.branchCode ||
            selectedPickupBranch?.branchCode ||
            'CCW-KL-07',
          name:
            pincodeResolution?.branch?.name ||
            branchResult?.branch?.name ||
            selectedPickupBranch?.name ||
            "Chef's Cake World, Alamcode",
          address:
            pincodeResolution?.branch?.address ||
            branchResult?.branch?.address ||
            selectedPickupBranch?.address ||
            'Alamcode, Kerala',
          phone:
            pincodeResolution?.branch?.phone ||
            branchResult?.branch?.phone ||
            selectedPickupBranch?.phone ||
            '+91 98479 60677',
          rawPhone:
            pincodeResolution?.branch?.rawPhone ||
            pincodeResolution?.branch?.phone ||
            branchResult?.branch?.rawPhone ||
            selectedPickupBranch?.rawPhone ||
            selectedPickupBranch?.phone ||
            '9847960677',
          city:
            pincodeResolution?.branch?.city ||
            contextBranch?.city ||
            selectedPickupBranch?.city ||
            'Alamcode',
          pincode: address.pincode.trim() || savedPincode || selectedPickupBranch?.pincode || '695102',
        };

  const whatsappDigits = formatWhatsAppDigits(resolvedOrderBranch.rawPhone || resolvedOrderBranch.phone);

  const logWhatsAppAttempt = (
    status: LocalOrderAttemptRecord['status'],
    reason = '',
    orderNumber = '',
    whatsappUrl = ''
  ) => {
    const attemptPayload: LocalOrderAttemptRecord = {
      attemptRef: `CCW-TRY-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      status,
      reason,
      source: 'CHECKOUT',
      customer: {
        name: customerDetails.name.trim() || user?.name || 'Guest Customer',
        email: customerDetails.email.trim() || user?.email || '',
        phone: customerDetails.phone.trim() || user?.phone || '',
      },
      branch: {
        branchCode: resolvedOrderBranch.branchCode,
        branchName: resolvedOrderBranch.name,
        phone: resolvedOrderBranch.phone,
      },
      pincode: address.pincode.trim() || resolvedOrderBranch.pincode || '',
      deliveryType,
      items: cart.items.map((item) => {
        const isCustom = isCustomCakeItem(item);
        return {
          productName: item.productName,
          selectedWeight: item.selectedWeight,
          selectedFlavour: item.selectedFlavour,
          isEggless: item.isEggless,
          unitPrice: isCustom ? 0 : item.unitPrice,
          quantity: item.quantity,
          totalPrice: isCustom ? 0 : item.totalPrice,
        };
      }),
      totalAmount: onlyCustomCakes ? 0 : finalTotal,
      orderNumber,
      whatsappUrl,
      createdAt: new Date().toISOString(),
    };
    appendLocalWhatsAppAttempt(attemptPayload);
    return api.recordWhatsAppAttempt(attemptPayload).catch(() => null);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Require authenticated user before sending order to WhatsApp
    if (!user) {
      logWhatsAppAttempt('LOGIN_REQUIRED', 'Clicked Order via WhatsApp before signing in');
      setErrorMessage('Please login or sign up first before placing your order via WhatsApp.');
      setAuthModalTab('login');
      return;
    }

    if (!customerDetails.name.trim() || !customerDetails.email.trim() || !customerDetails.phone.trim()) {
      logWhatsAppAttempt('INCOMPLETE_FORM', 'Missing contact details (name, phone, or email)');
      setErrorMessage('Please fill in complete contact details.');
      return;
    }

    if (deliveryType === 'DELIVERY') {
      if (!address.pincode || address.pincode.length !== 6 || !address.house.trim() || !address.street.trim()) {
        logWhatsAppAttempt('INCOMPLETE_FORM', 'Missing delivery address or 6-digit PIN code');
        setErrorMessage('Please enter complete delivery address and valid 6-digit PIN code.');
        return;
      }
    }

    if (!deliveryDate || !deliverySlot) {
      logWhatsAppAttempt('INCOMPLETE_FORM', 'Missing delivery date or time slot');
      setErrorMessage('Please select a delivery date and time slot.');
      return;
    }

    setSubmitting(true);

    if (
      deliveryType === 'DELIVERY' &&
      saveAddressForFuture &&
      (showAddressForm || savedAddresses.length === 0 || editingAddressId)
    ) {
      void persistSavedAddress({
        ...(editingAddressId ? { id: editingAddressId } : {}),
        label: addressLabel,
        fullName: customerDetails.name.trim(),
        phone: customerDetails.phone.trim(),
        house: address.house.trim(),
        street: address.street.trim(),
        area: address.area.trim(),
        city: address.city.trim() || resolvedOrderBranch.city || 'Alamcode',
        state: address.state || 'Kerala',
        pincode: address.pincode.trim(),
        landmark: address.landmark.trim(),
        isDefault: makeDefaultAddress || savedAddresses.length === 0,
      });
    }

    const generatedOrderNumber = `CCW-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const sanitizedDeliveryAddress = {
      fullName: customerDetails.name.trim(),
      phone: customerDetails.phone.trim(),
      house: deliveryType === 'PICKUP' ? 'Store Pickup' : address.house.trim(),
      street: deliveryType === 'PICKUP' ? resolvedOrderBranch.address : address.street.trim(),
      area: address.area.trim() || address.city.trim() || resolvedOrderBranch.city || 'Kerala',
      city: address.city.trim() || resolvedOrderBranch.city || 'Alamcode',
      state: address.state || 'Kerala',
      pincode: address.pincode.trim() || resolvedOrderBranch.pincode || '695102',
      landmark: address.landmark.trim(),
      deliveryInstructions: address.deliveryInstructions.trim(),
    };

    const guestId = typeof window !== 'undefined' ? localStorage.getItem('ccw_guest_id') || '' : '';

    const siteOrigin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://www.chefscakeworld.com';

    const itemsWithResolvedImages = cart.items.map((item) => {
      const fallbackProd =
        !item.productImage && !isCustomCakeItem(item)
          ? MASTER_PRODUCTS.find(
              (p) =>
                p.slug === item.productSlug ||
                p._id === item.productId ||
                p.name.toLowerCase() === String(item.productName || '').toLowerCase()
            ) || null
          : null;
      return {
        ...item,
        productImage: item.productImage || fallbackProd?.images?.[0] || '',
      };
    });

    const itemBlocks = itemsWithResolvedImages.map((item, idx) => {
      const eggTag = item.isEggless ? 'Eggless' : 'With Egg';
      const rawFlavour = String(item.selectedFlavour || '').trim();
      const showFlavour =
        rawFlavour &&
        rawFlavour.toLowerCase() !== 'original' &&
        rawFlavour.toLowerCase() !== 'signature' &&
        rawFlavour.toLowerCase() !== 'standard' &&
        rawFlavour.toLowerCase() !== String(item.productName || '').trim().toLowerCase();
      const specs = [item.selectedWeight, eggTag, showFlavour ? rawFlavour : '']
        .filter(Boolean)
        .join(', ');
      const qtyPart = item.quantity > 1 ? ` x${item.quantity}` : '';
      const isCustom = isCustomCakeItem(item);
      const resolvedPhotoUrl = resolveWhatsAppImageUrl(
        item.productImage,
        siteOrigin,
        `/api-proxy/orders/${generatedOrderNumber}/item-image/${idx}`
      );
      const lines: Array<string | null> = [
        `${itemsWithResolvedImages.length > 1 ? `Cake ${idx + 1}` : 'Cake'}: ${item.productName} (${specs})${qtyPart}`,
        resolvedPhotoUrl ? `Image: ${resolvedPhotoUrl}` : null,
        item.customMessage ? `Message: ${item.customMessage}` : null,
        !isCustom && itemsWithResolvedImages.length > 1 ? `Price: Rs.${item.totalPrice}` : null,
      ];
      return lines.filter((l): l is string => l !== null).join('\n');
    });

    const addressParts = [
      sanitizedDeliveryAddress.house,
      sanitizedDeliveryAddress.street,
      sanitizedDeliveryAddress.area,
      sanitizedDeliveryAddress.city,
    ]
      .map((s) => String(s || '').trim())
      .filter((part, idx, arr) => Boolean(part) && arr.findIndex((x) => x.toLowerCase() === part.toLowerCase()) === idx);

    const addressSummary =
      deliveryType === 'PICKUP'
        ? `Pickup at ${resolvedOrderBranch.name}`
        : `${addressParts.join(', ')}${sanitizedDeliveryAddress.pincode ? ` - ${sanitizedDeliveryAddress.pincode}` : ''}`;

    const cleanSlot = String(deliverySlot || '').replace(/\s*\([^)]*\)\s*/g, '').trim();

    const waLines: Array<string | null> = [
      ...itemBlocks,
      !onlyCustomCakes
        ? hasCustomCake
          ? `Regular Cake Amount: Rs.${finalTotal}`
          : `Amount: Rs.${finalTotal}`
        : null,
      ``,
      `Name: ${customerDetails.name.trim()}`,
      `Phone: ${customerDetails.phone.trim()}`,
      `Date: ${deliveryDate}${cleanSlot ? `, ${cleanSlot}` : ''}`,
      deliveryType === 'PICKUP' ? addressSummary : `Address: ${addressSummary}`,
      orderNotes.trim() ? `Notes: ${orderNotes.trim()}` : null,
    ];

    const waMessage = waLines.filter((l): l is string => l !== null).join('\n');

    const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(waMessage)}`;

    // Open branch WhatsApp immediately within user submit gesture so popup blockers don't block mobile browsers
    if (typeof window !== 'undefined') {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }

    const saveOrderLocally = (orderNum: string) => {
      const orderRecord = {
        orderNumber: orderNum,
        customer: {
          name: customerDetails.name.trim(),
          email: customerDetails.email.trim(),
          phone: customerDetails.phone.trim(),
        },
        branch: {
          branchId: resolvedOrderBranch._id || resolvedOrderBranch.branchCode,
          branchCode: resolvedOrderBranch.branchCode,
          branchName: resolvedOrderBranch.name,
          phone: resolvedOrderBranch.phone,
          address: resolvedOrderBranch.address,
        },
        items: itemsWithResolvedImages,
        deliveryAddress: sanitizedDeliveryAddress,
        deliveryType,
        deliveryDate,
        deliverySlot,
        subtotal: onlyCustomCakes ? 0 : cart.subtotal,
        discount: 0,
        deliveryFee,
        tax: 0,
        totalAmount: finalTotal,
        paymentMethod: 'WHATSAPP',
        paymentStatus: 'CONFIRMED ON WHATSAPP',
        orderStatus: 'Confirmed',
        orderNotes,
        waMessage,
        whatsappUrl,
        createdAt: new Date().toISOString(),
      };
      appendLocalOrderRecord(orderRecord);
      if (typeof window === 'undefined') return;
      try {
        localStorage.setItem(`ccw_order_${orderNum}`, JSON.stringify(orderRecord));
      } catch {
        // Ignore storage quota errors
      }
    };

    try {
      const payload = {
        orderNumber: generatedOrderNumber,
        customerName: customerDetails.name.trim(),
        customerEmail: customerDetails.email.trim(),
        customerPhone: customerDetails.phone.trim(),
        deliveryType,
        deliveryAddress: sanitizedDeliveryAddress,
        deliveryDate,
        deliverySlot,
        deliveryFee,
        selectedBranchId: resolvedOrderBranch._id || resolvedOrderBranch.branchCode,
        branchInfo: {
          branchCode: resolvedOrderBranch.branchCode,
          name: resolvedOrderBranch.name,
          phone: resolvedOrderBranch.phone,
          address: resolvedOrderBranch.address,
          city: resolvedOrderBranch.city,
        },
        paymentMethod: 'WHATSAPP',
        items: itemsWithResolvedImages,
        couponCode: '',
        discount: 0,
        orderNotes,
        guestId,
      };

      const [res] = await Promise.all([
        api.createOrder(payload).catch(() => null),
        logWhatsAppAttempt(
          'SENT_TO_WHATSAPP',
          'Order saved to admin panel & opened WhatsApp',
          generatedOrderNumber,
          whatsappUrl
        ),
      ]);
      const finalOrderNum = res?.success && res?.order?.orderNumber ? res.order.orderNumber : generatedOrderNumber;
      if (res?.accessToken && typeof window !== 'undefined') {
        try {
          localStorage.setItem(`ccw_order_token_${finalOrderNum}`, String(res.accessToken));
        } catch {
          // Ignore storage quota errors
        }
      }
      if (onlyCustomCakes) {
        trackMetaEvent('Lead', {
          content_name: 'Custom Cake Order',
          content_category: 'Custom Cake',
          order_id: finalOrderNum,
        });
      } else {
        trackMetaEvent('Purchase', {
          value: finalTotal,
          currency: 'INR',
          num_items: cart.items.reduce((acc, item) => acc + item.quantity, 0),
          content_type: 'product',
          order_id: finalOrderNum,
        });
      }
      saveOrderLocally(finalOrderNum);
      clearCart();
      router.push(`/order-confirmation/${finalOrderNum}`);
    } catch {
      saveOrderLocally(generatedOrderNumber);
      clearCart();
      router.push(`/order-confirmation/${generatedOrderNumber}`);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="max-w-md mx-auto py-24 text-center px-4 space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-brand-peach/40 flex items-center justify-center text-brand-caramel">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="font-heading text-2xl text-brand-chocolate">Your Cart is Empty</h2>
        <p className="text-sm text-brand-chocolate/70">
          Please add a fresh cake to your celebration cart before proceeding to checkout.
        </p>
        <Link
          href="/cakes"
          className="inline-block px-6 py-2.5 rounded-full bg-brand-chocolate text-brand-gold font-bold text-sm"
        >
          Browse Cakes
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-5 sm:mb-8">
        <h1 className="font-heading text-[clamp(1.4rem,3.5vw,2.25rem)] leading-tight text-brand-chocolate">
          Complete Your Cake Order
        </h1>
        <p className="text-xs sm:text-sm text-brand-chocolate/70 mt-1">
          Safe &amp; encrypted checkout &bull; Scheduled fresh baking across Kerala
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-3.5 sm:p-4 rounded-2xl bg-brand-peach/80 border border-brand-chocolate/20 text-brand-chocolate text-xs sm:text-sm flex items-center gap-2 font-medium">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-brand-caramel" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* Left: Customer & Delivery Details (7 cols) */}
        <div className="lg:col-span-7 space-y-5 sm:space-y-6">
          {/* 1. Customer Contact */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
            <h2 className="font-heading text-xl text-brand-chocolate pb-2 border-b border-brand-chocolate/10 flex items-center gap-2">
              <span>1. Contact Details</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="checkout-name" className="text-xs font-bold text-brand-chocolate block mb-1">Full Name *</label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={customerDetails.name}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="text-xs font-bold text-brand-chocolate block mb-1">Mobile (WhatsApp) *</label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  placeholder="Enter your mobile number"
                  value={customerDetails.phone}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="text-xs font-bold text-brand-chocolate block mb-1">Email Address *</label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={customerDetails.email}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
                />
              </div>
            </div>
          </div>

          {/* 2. Delivery vs Pickup Toggle */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
            <h2 className="font-heading text-lg sm:text-xl text-brand-chocolate pb-2 border-b border-brand-chocolate/10 flex items-center gap-2">
              <span>2. Delivery Mode</span>
            </h2>

            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setDeliveryType('DELIVERY')}
                className={`p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 transition-all touch-manipulation min-h-[52px] ${
                  deliveryType === 'DELIVERY'
                    ? 'border-brand-chocolate bg-brand-peach/30 font-bold'
                    : 'border-brand-chocolate/15 bg-white text-brand-chocolate/70'
                }`}
              >
                <Truck className="w-5 h-5 text-brand-caramel" />
                <span className="text-xs sm:text-sm text-brand-chocolate">Home / Venue Delivery</span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('PICKUP')}
                className={`p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 transition-all touch-manipulation min-h-[52px] ${
                  deliveryType === 'PICKUP'
                    ? 'border-brand-chocolate bg-brand-peach/30 font-bold'
                    : 'border-brand-chocolate/15 bg-white text-brand-chocolate/70'
                }`}
              >
                <Store className="w-5 h-5 text-brand-caramel" />
                <span className="text-xs sm:text-sm text-brand-chocolate">Self-Pickup at Branch (Free)</span>
              </button>
            </div>

            {deliveryType === 'DELIVERY' ? (
              <div className="space-y-4 pt-2">
                {/* Amazon-Style Saved Delivery Addresses Picker */}
                {savedAddresses.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-brand-chocolate flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand-caramel" />
                        <span>Saved Delivery Addresses ({savedAddresses.length})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (showAddressForm) {
                            const fallback = defaultAddress || savedAddresses[0];
                            if (fallback) selectSavedAddressIntoForm(fallback);
                            setShowAddressForm(false);
                          } else {
                            setEditingAddressId('');
                            setSelectedAddressId('');
                            setAddressLabel('Home');
                            setAddress((prev) => ({
                              ...prev,
                              house: '',
                              street: '',
                              area: '',
                              landmark: '',
                              pincode: savedPincode || '',
                            }));
                            setShowAddressForm(true);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-brand-caramel" />
                        <span>{showAddressForm ? 'Use Saved Address' : 'Add New Address'}</span>
                      </button>
                    </div>

                    {!showAddressForm && (
                      <div className="grid grid-cols-1 gap-2.5">
                        {savedAddresses.map((saved) => {
                          const isSelected = selectedAddressId === saved.id;
                          return (
                            <div
                              key={saved.id}
                              onClick={() => selectSavedAddressIntoForm(saved)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  selectSavedAddressIntoForm(saved);
                                }
                              }}
                              className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer text-xs space-y-2 ${
                                isSelected
                                  ? 'border-brand-chocolate bg-brand-peach/35 shadow-2xs'
                                  : 'border-brand-chocolate/12 bg-brand-cream/25 hover:border-brand-chocolate/35'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                      isSelected ? 'border-brand-chocolate' : 'border-brand-chocolate/35'
                                    }`}
                                  >
                                    {isSelected && (
                                      <span className="w-2 h-2 rounded-full bg-brand-chocolate" />
                                    )}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-white border border-brand-chocolate/15 text-[10px] font-extrabold uppercase text-brand-chocolate">
                                    {saved.label || 'Home'}
                                  </span>
                                  <span className="font-bold text-brand-chocolate truncate">
                                    {saved.fullName || customerDetails.name || 'Saved Address'}
                                  </span>
                                  {saved.isDefault && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold">
                                      Default
                                    </span>
                                  )}
                                </div>

                                <div
                                  className="flex items-center gap-1.5"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {!saved.isDefault && (
                                    <button
                                      type="button"
                                      onClick={() => setDefaultAddress(saved.id)}
                                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer"
                                    >
                                      Set Default
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingAddressId(saved.id);
                                      setAddressLabel(
                                        saved.label === 'Work' || saved.label === 'Other'
                                          ? saved.label
                                          : 'Home'
                                      );
                                      setAddress((prev) => ({
                                        ...prev,
                                        house: saved.house,
                                        street: saved.street,
                                        area: saved.area,
                                        city: saved.city || prev.city,
                                        pincode: saved.pincode,
                                        landmark: saved.landmark || '',
                                      }));
                                      setMakeDefaultAddress(saved.isDefault);
                                      setShowAddressForm(true);
                                    }}
                                    className="p-1.5 rounded-lg bg-white hover:bg-brand-cream text-brand-chocolate border border-brand-chocolate/15 cursor-pointer"
                                    aria-label="Edit saved address"
                                    title="Edit address"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      removeSavedAddress(saved.id);
                                      if (selectedAddressId === saved.id) {
                                        setSelectedAddressId('');
                                      }
                                    }}
                                    className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 cursor-pointer"
                                    aria-label="Delete saved address"
                                    title="Delete address"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              <p className="text-brand-chocolate/80 pl-6 leading-relaxed">
                                {[saved.house, saved.street, saved.area, saved.city]
                                  .filter(Boolean)
                                  .join(', ')}{' '}
                                - <strong className="text-brand-chocolate">PIN {saved.pincode}</strong>
                                {saved.landmark ? ` (Near ${saved.landmark})` : ''}
                                {saved.phone ? ` • ${saved.phone}` : ''}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {addressNotice && (
                  <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                    {addressNotice}
                  </p>
                )}

                {(showAddressForm || savedAddresses.length === 0) && (
                  <div className="space-y-3 p-3.5 rounded-2xl bg-brand-cream/35 border border-brand-chocolate/12">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-brand-chocolate">
                        {editingAddressId ? 'Edit Saved Address' : 'Delivery Address Details'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => setAddressLabel(lbl)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                              addressLabel === lbl
                                ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate'
                                : 'bg-white text-brand-chocolate border-brand-chocolate/20'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="checkout-pincode" className="text-xs font-bold text-brand-chocolate block mb-1">
                          Delivery PIN Code *
                        </label>
                        <input
                          id="checkout-pincode"
                          type="text"
                          inputMode="numeric"
                          required
                          maxLength={6}
                          placeholder="Enter 6-digit PIN code"
                          value={address.pincode}
                          onChange={(e) =>
                            setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-bold text-brand-chocolate bg-white"
                        />
                      </div>

                      <div>
                        <label htmlFor="checkout-house" className="text-xs font-bold text-brand-chocolate block mb-1">
                          House / Flat / Building *
                        </label>
                        <input
                          id="checkout-house"
                          type="text"
                          required
                          placeholder="Enter house, flat, or building"
                          value={address.house}
                          onChange={(e) => setAddress({ ...address, house: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="checkout-street" className="text-xs font-bold text-brand-chocolate block mb-1">
                          Street / Road *
                        </label>
                        <input
                          id="checkout-street"
                          type="text"
                          required
                          placeholder="Enter street or road"
                          value={address.street}
                          onChange={(e) => setAddress({ ...address, street: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white"
                        />
                      </div>

                      <div>
                        <label htmlFor="checkout-area" className="text-xs font-bold text-brand-chocolate block mb-1">
                          Area / Neighborhood
                        </label>
                        <input
                          id="checkout-area"
                          type="text"
                          placeholder="Enter area or neighborhood"
                          value={address.area}
                          onChange={(e) => setAddress({ ...address, area: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="checkout-landmark" className="text-xs font-bold text-brand-chocolate block mb-1">
                        Landmark (Optional)
                      </label>
                      <input
                        id="checkout-landmark"
                        type="text"
                        placeholder="Near temple, school, or junction"
                        value={address.landmark}
                        onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate bg-white"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-4 text-xs text-brand-chocolate">
                        <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={saveAddressForFuture}
                            onChange={(e) => setSaveAddressForFuture(e.target.checked)}
                            className="w-4 h-4 accent-brand-chocolate"
                          />
                          <span>Save address for next orders</span>
                        </label>
                        {saveAddressForFuture && (
                          <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={makeDefaultAddress}
                              onChange={(e) => setMakeDefaultAddress(e.target.checked)}
                              className="w-4 h-4 accent-brand-chocolate"
                            />
                            <span>Set as default</span>
                          </label>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          if (!address.house.trim() || !address.street.trim() || address.pincode.length !== 6) {
                            setErrorMessage('Enter House/Flat, Street/Road, and 6-digit PIN code to save address.');
                            return;
                          }
                          setErrorMessage('');
                          const updated = await persistSavedAddress({
                            ...(editingAddressId ? { id: editingAddressId } : {}),
                            label: addressLabel,
                            fullName: customerDetails.name.trim() || user?.name || 'Customer',
                            phone: customerDetails.phone.trim() || user?.phone || '',
                            house: address.house.trim(),
                            street: address.street.trim(),
                            area: address.area.trim(),
                            city: address.city.trim() || resolvedOrderBranch.city || 'Alamcode',
                            state: address.state || 'Kerala',
                            pincode: address.pincode.trim(),
                            landmark: address.landmark.trim(),
                            isDefault: makeDefaultAddress || savedAddresses.length === 0,
                          });
                          const matched = updated.find(
                            (a) =>
                              a.house.toLowerCase() === address.house.trim().toLowerCase() &&
                              a.pincode === address.pincode.trim()
                          );
                          if (matched) setSelectedAddressId(matched.id);
                          setEditingAddressId('');
                          setShowAddressForm(false);
                          setAddressNotice('Address saved! It will load automatically on your future orders.');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white text-xs font-bold cursor-pointer"
                      >
                        {editingAddressId ? 'Update Saved Address' : 'Save This Address'}
                      </button>
                    </div>
                  </div>
                )}

                {(pincodeResolution || contextBranch) && (
                  <div className="p-3 rounded-xl bg-brand-peach/60 text-brand-chocolate border border-brand-chocolate/15 text-xs flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-semibold min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-brand-caramel shrink-0" />
                      <span className="truncate">
                        Order Assigned Exclusively to: <strong>{resolvedOrderBranch.name}</strong>
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={openPopup}
                      className="text-[11px] font-bold text-brand-caramel hover:underline shrink-0 cursor-pointer"
                    >
                      Change PIN
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                {contextBranch && savedPincode ? (
                  <div className="p-3.5 rounded-xl bg-brand-peach/50 border border-brand-chocolate/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-caramel block">
                        Pickup Locked to Nearest Branch (PIN {savedPincode})
                      </span>
                      <strong className="text-brand-chocolate font-bold block mt-0.5">
                        {resolvedOrderBranch.name}
                      </strong>
                      <span className="text-brand-chocolate/70 text-[11px] block">
                        {resolvedOrderBranch.address}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={openPopup}
                      className="px-3 py-1.5 rounded-lg bg-white border border-brand-chocolate/20 text-brand-chocolate font-bold text-[11px] hover:bg-brand-cream shrink-0 cursor-pointer"
                    >
                      Change PIN
                    </button>
                  </div>
                ) : (
                  <>
                    <label className="text-xs font-bold text-brand-chocolate block">
                      Select Branch for Pickup:
                    </label>
                    <select
                      value={selectedBranchId}
                      onChange={(e) => setSelectedBranchId(e.target.value)}
                      className="w-full p-3 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white font-medium"
                    >
                      {branches.map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.name} ({b.address})
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 3. Date & Slot Selection */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
            <h2 className="font-heading text-lg sm:text-xl text-brand-chocolate pb-2 border-b border-brand-chocolate/10 flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-caramel" />
              <span>3. Scheduled Delivery Time</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Celebration Date *
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-semibold text-brand-chocolate"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Preferred Time Slot *
                </label>
                <select
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-semibold text-brand-chocolate bg-white"
                >
                  <option value="10:00 AM - 01:00 PM (Morning)">10:00 AM - 01:00 PM (Morning Slot)</option>
                  <option value="02:00 PM - 05:00 PM (Afternoon)">02:00 PM - 05:00 PM (Afternoon Slot)</option>
                  <option value="06:00 PM - 09:00 PM (Evening)">06:00 PM - 09:00 PM (Evening Slot)</option>
                  <option value="11:00 PM - 12:00 AM (Midnight Special)">11:00 PM - 12:00 AM (Midnight Surprise)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-brand-chocolate block mb-1">
                Order Notes / Special Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Ring the bell twice; keep refrigerated immediately on delivery"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
              />
            </div>
          </div>

          {/* 4. Direct Branch WhatsApp Ordering */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
            <h2 className="font-heading text-lg sm:text-xl text-brand-chocolate pb-2 border-b border-brand-chocolate/10 flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              <span>4. Direct Branch WhatsApp Order</span>
            </h2>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-800 block">
                    {deliveryType === 'PICKUP'
                      ? 'Selected Pickup Branch WhatsApp'
                      : address.pincode.length === 6
                      ? `Nearest Branch for PIN ${address.pincode}`
                      : 'Default Branch WhatsApp (Enter 6-digit PIN above to auto-match)'}
                  </span>
                  <p className="font-heading text-sm sm:text-base font-bold text-brand-chocolate mt-0.5">
                    {resolvedOrderBranch.name}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-xs">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{resolvedOrderBranch.phone}</span>
                </span>
              </div>

              <p className="text-xs text-brand-chocolate/75 leading-relaxed">
                Your order sends directly to this branch&apos;s official WhatsApp number so their pastry chef confirms baking and coordinates payment &amp; delivery with you directly.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Order Summary Sidebar (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4 sm:space-y-5 lg:sticky lg:top-28">
            <h2 className="font-heading text-lg sm:text-xl text-brand-chocolate pb-2 border-b border-brand-chocolate/10">
              Order Summary ({cart.items.length} Cakes)
            </h2>

            {/* Items list */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cart.items.map((item, idx) => (
                <div key={idx} className="flex gap-3 text-xs pb-3 border-b border-brand-chocolate/5">
                  {item.productImage ? (
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="w-12 h-12 rounded-lg object-cover bg-brand-cream/40 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-[#FAF6F0] border border-brand-chocolate/10 flex items-center justify-center text-brand-caramel flex-shrink-0">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-brand-chocolate truncate">{item.productName}</h4>
                    <p className="text-[11px] text-brand-chocolate/70">
                      {item.selectedWeight} &bull; {item.isEggless ? 'Eggless' : 'With Egg'} &bull; Qty: {item.quantity}
                    </p>
                    {item.customMessage && (
                      <p className="text-[10px] text-brand-caramel truncate">
                        &ldquo;{item.customMessage}&rdquo;
                      </p>
                    )}
                  </div>
                  {isCustomCakeItem(item) ? (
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

            {/* Calculations Breakdown (No coupons/offers; custom cakes priced by branch chef after verification) */}
            {onlyCustomCakes ? (
              <div className="p-3 rounded-2xl bg-brand-peach/45 border border-brand-chocolate/15 text-xs text-brand-chocolate leading-relaxed">
                <strong>Custom Cake Pricing:</strong> No amount is shown right now. After you send the cake details &amp; image to WhatsApp, your branch chef will verify the cake and reveal the final amount.
              </div>
            ) : (
              <div className="space-y-2 text-xs text-brand-chocolate/80 pt-2 border-t border-brand-chocolate/10">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-brand-chocolate">₹{cart.subtotal}</span>
                </div>
                {hasCustomCake && (
                  <p className="text-[11px] text-brand-chocolate/75">
                    + Custom cake amount will be decided &amp; revealed by your branch chef after verification.
                  </p>
                )}
                <div className="flex justify-between items-center text-sm sm:text-base font-bold text-brand-chocolate pt-3 border-t border-brand-chocolate/10">
                  <span>Total Payable</span>
                  <span className="font-heading text-[clamp(1.25rem,3vw,1.5rem)] font-extrabold text-brand-chocolate">
                    ₹{finalTotal}
                  </span>
                </div>
              </div>
            )}

            {/* Login / Sign Up Gate Shown Before Final WhatsApp Order Button When Logged Out */}
            {!authLoading && !user && (
              <div className="p-3.5 rounded-2xl bg-brand-peach/65 border border-brand-chocolate/20 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-brand-chocolate text-brand-gold flex items-center justify-center shrink-0 mt-0.5">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-brand-chocolate">
                      Login or Sign Up to Order
                    </p>
                    <p className="text-[11px] text-brand-chocolate/75 leading-snug mt-0.5">
                      Please sign in to your account before sending your cake order via WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAuthModalTab('login')}
                    className="py-2.5 px-3 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModalTab('signup')}
                    className="py-2.5 px-3 rounded-xl bg-white hover:bg-brand-cream text-brand-chocolate font-bold text-xs border border-brand-chocolate/20 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Sign Up</span>
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button (Always validates authentication before redirecting to WhatsApp) */}
            <button
              type="submit"
              disabled={submitting}
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  logWhatsAppAttempt('LOGIN_REQUIRED', 'Clicked Order via WhatsApp while logged out');
                  setErrorMessage('Please login or sign up first before placing your order via WhatsApp.');
                  setAuthModalTab('login');
                }
              }}
              className="w-full py-4 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 group disabled:opacity-50 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>
                {submitting
                  ? 'Opening WhatsApp...'
                  : onlyCustomCakes
                  ? 'Order via WhatsApp'
                  : `Order via WhatsApp • ₹${finalTotal}`}
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-brand-chocolate/60">
              <ShieldCheck className="w-4 h-4 text-brand-caramel" />
              <span>100% Satisfaction &amp; Freshness Guarantee</span>
            </div>
          </div>
        </div>
      </form>

      {/* Inline Checkout Login / Sign Up Modal */}
      {authModalTab && !user && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Login or Sign Up to Place Order"
          onClick={() => setAuthModalTab(null)}
        >
          <div
            className="relative w-full max-w-[460px] my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAuthModalTab(null)}
              aria-label="Close login modal"
              className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-brand-cream hover:bg-brand-peach text-brand-chocolate flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <AuthCard
              initialTab={authModalTab}
              embedded
              onAuthSuccess={() => {
                setAuthModalTab(null);
                setErrorMessage('');
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

