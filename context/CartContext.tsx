'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { normalizeLocalAssetPath } from '@/lib/imageUtils';
import { isCustomCakeItem } from '@/lib/customCakeConfig';
import { trackMetaEvent } from '@/components/analytics/MetaPixel';

export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  productSlug: string;
  selectedWeight: string;
  selectedFlavour: string;
  isEggless: boolean;
  customMessage?: string;
  candlesCount?: number;
  accessories?: string[];
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  _id?: string;
}

interface CartContextType {
  cart: {
    items: CartItem[];
    subtotal: number;
    discount: number;
    deliveryFee: number;
    tax: number;
    couponCode?: string;
    totalAmount: number;
  };
  itemCount: number;
  loading: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  deliveryDate: string;
  setDeliveryDate: (date: string) => void;
  deliverySlot: string;
  setDeliverySlot: (slot: string) => void;
  addToCart: (itemData: any, openDrawer?: boolean) => Promise<void>;
  updateQuantity: (itemId: string, qty: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  refreshCart: () => Promise<void>;
  clearCart: () => void;
}

const LOCAL_CART_KEY = 'ccw_local_cart';

const COUPON_RULES: Record<string, { type: 'percent' | 'flat'; value: number; minSubtotal: number; label: string }> = {
  WELCOME10: { type: 'percent', value: 10, minSubtotal: 0, label: '10% welcome discount applied!' },
  CHEF15: { type: 'percent', value: 15, minSubtotal: 500, label: '15% festive discount applied!' },
  CAKE15: { type: 'percent', value: 15, minSubtotal: 500, label: '15% cake discount applied!' },
  SWEET100: { type: 'flat', value: 100, minSubtotal: 500, label: 'Rs. 100 discount applied!' },
};

const calculateCouponDiscount = (subtotal: number, couponCode?: string, fallbackDiscount = 0): number => {
  if (!couponCode) return Math.min(subtotal, fallbackDiscount);
  const rule = COUPON_RULES[couponCode.toUpperCase()];
  if (!rule) return Math.min(subtotal, fallbackDiscount);
  if (subtotal < rule.minSubtotal) return 0;
  const raw = rule.type === 'percent' ? Math.round((subtotal * rule.value) / 100) : rule.value;
  return Math.min(subtotal, raw);
};

const buildCartState = (items: CartItem[], couponCode?: string, fallbackDiscount = 0) => {
  const normalizedItems = items.map((item) => {
    const isCustom = isCustomCakeItem(item);
    return {
      ...item,
      productImage: normalizeLocalAssetPath(item.productImage),
      unitPrice: isCustom ? 0 : item.unitPrice,
      totalPrice: isCustom ? 0 : item.unitPrice * item.quantity,
    };
  });
  const onlyCustom = normalizedItems.length > 0 && normalizedItems.every(isCustomCakeItem);
  const subtotal = onlyCustom
    ? 0
    : normalizedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const tax = 0;
  const deliveryFee = 0;
  const activeCoupon = onlyCustom ? '' : couponCode;
  const discount = onlyCustom ? 0 : calculateCouponDiscount(subtotal, activeCoupon, fallbackDiscount);
  const totalAmount = Math.max(0, subtotal - discount);
  return {
    items: normalizedItems,
    subtotal,
    discount,
    deliveryFee,
    tax,
    couponCode: activeCoupon,
    totalAmount,
  };
};

const readLocalCart = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.items)) {
      return buildCartState(parsed.items, parsed.couponCode, parsed.discount || 0);
    }
  } catch {
    // Ignore corrupted storage
  }
  return null;
};

const saveLocalCart = (nextCart: CartContextType['cart']) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(nextCart));
  } catch {
    // Ignore storage quota errors
  }
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartContextType['cart']>({
    items: [],
    subtotal: 0,
    discount: 0,
    deliveryFee: 0,
    tax: 0,
    totalAmount: 0,
  });

  const [loading, setLoading] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [deliveryDate, setDeliveryDateState] = useState<string>('');
  const [deliverySlot, setDeliverySlotState] = useState<string>('evening');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDate = localStorage.getItem('ccw_delivery_date');
      const savedSlot = localStorage.getItem('ccw_delivery_slot');
      if (savedDate) setDeliveryDateState(savedDate);
      if (savedSlot) setDeliverySlotState(savedSlot);
    }
  }, []);

  const setDeliveryDate = (date: string) => {
    setDeliveryDateState(date);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ccw_delivery_date', date);
    }
  };

  const setDeliverySlot = (slot: string) => {
    setDeliverySlotState(slot);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ccw_delivery_slot', slot);
    }
  };

  const applyCartState = (nextCart: CartContextType['cart']) => {
    setCart(nextCart);
    saveLocalCart(nextCart);
  };

  const clearCart = () => {
    const empty = {
      items: [],
      subtotal: 0,
      discount: 0,
      deliveryFee: 0,
      tax: 0,
      totalAmount: 0,
    };
    setCart(empty);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_CART_KEY);
    }
  };

  const refreshCart = async () => {
    const cached = readLocalCart();
    if (cached) {
      setCart(cached);
    }
    try {
      setLoading(true);
      const res = await api.getCart();
      if (res.success && res.cart) {
        const hasRemoteItems = Array.isArray(res.cart.items) && res.cart.items.length > 0;
        if (hasRemoteItems) {
          applyCartState(buildCartState(res.cart.items, res.cart.couponCode, res.cart.discount || 0));
        }
      }
    } catch {
      // Keep local cart when backend is unavailable
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, []);

  const addItemLocally = (itemData: any, openDrawer = true) => {
    const unitPrice = Number(itemData.unitPrice) || 0;
    const quantity = Math.max(1, Number(itemData.quantity) || 1);
    const selectedWeight = itemData.selectedWeight || '0.5 kg';
    const selectedFlavour = itemData.selectedFlavour || 'Signature';
    const isEggless = itemData.isEggless !== undefined ? Boolean(itemData.isEggless) : true;
    const customMessage = (itemData.customMessage || '').trim();

    setCart((prev) => {
      const existingIdx = prev.items.findIndex(
        (item) =>
          item.productId === itemData.productId &&
          item.selectedWeight === selectedWeight &&
          item.selectedFlavour === selectedFlavour &&
          item.isEggless === isEggless &&
          (item.customMessage || '') === customMessage
      );

      let nextItems: CartItem[];
      if (existingIdx > -1) {
        nextItems = prev.items.map((item, idx) => {
          if (idx !== existingIdx) return item;
          const nextQty = item.quantity + quantity;
          return {
            ...item,
            quantity: nextQty,
            totalPrice: item.unitPrice * nextQty,
          };
        });
      } else {
        const newItem: CartItem = {
          _id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          productId: String(itemData.productId),
          productName: itemData.productName || 'Fresh Celebration Cake',
          productImage: itemData.productImage || '',
          productSlug: itemData.productSlug || 'custom-cake',
          selectedWeight,
          selectedFlavour,
          isEggless,
          customMessage,
          candlesCount: itemData.candlesCount || 0,
          accessories: itemData.accessories || [],
          unitPrice,
          quantity,
          totalPrice: unitPrice * quantity,
        };
        nextItems = [...prev.items, newItem];
      }

      const nextCart = buildCartState(nextItems, prev.couponCode, prev.discount);
      saveLocalCart(nextCart);
      return nextCart;
    });
    if (openDrawer) setIsCartOpen(true);
  };

  const addToCart = async (itemData: any, openDrawer = true) => {
    const hasLocalOnlyItems = cart.items.some((i) => String(i._id || '').startsWith('local_'));
    addItemLocally(itemData, openDrawer);
    trackMetaEvent('AddToCart', {
      content_name: itemData.productName || 'Cake',
      content_ids: [String(itemData.productId || itemData.productSlug || 'cake')],
      content_type: 'product',
      value: Number(itemData.unitPrice || 0) * Math.max(1, Number(itemData.quantity || 1)),
      currency: 'INR',
    });
    if (!hasLocalOnlyItems) {
      void api
        .addToCart(itemData)
        .then((res) => {
          if (res?.success && res.cart) {
            applyCartState(res.cart);
          }
        })
        .catch(() => {
          // Local cart already updated instantaneously
        });
    }
  };

  const updateQuantityLocally = (itemId: string, qty: number) => {
    setCart((prev) => {
      const nextItems =
        qty <= 0
          ? prev.items.filter((item) => item._id !== itemId)
          : prev.items.map((item) =>
              item._id === itemId
                ? { ...item, quantity: qty, totalPrice: item.unitPrice * qty }
                : item
            );
      const nextCart = buildCartState(nextItems, prev.couponCode, prev.discount);
      saveLocalCart(nextCart);
      return nextCart;
    });
  };

  const updateQuantity = async (itemId: string, qty: number) => {
    if (!itemId) return;
    updateQuantityLocally(itemId, qty);
    if (!itemId.startsWith('local_')) {
      void api
        .updateCartItem(itemId, qty)
        .then((res) => {
          if (res?.success && res.cart) applyCartState(res.cart);
        })
        .catch(() => {
          // Already updated locally
        });
    }
  };

  const removeItem = async (itemId: string) => {
    if (!itemId) return;
    updateQuantityLocally(itemId, 0);
    if (!itemId.startsWith('local_')) {
      void api
        .removeCartItem(itemId)
        .then((res) => {
          if (res?.success && res.cart) applyCartState(res.cart);
        })
        .catch(() => {
          // Already removed locally
        });
    }
  };

  const applyCoupon = async (code: string) => {
    if (cart.items.length > 0 && cart.items.every(isCustomCakeItem)) {
      return { success: false, message: 'Coupons are not applicable on custom cake orders.' };
    }
    const cleanCode = code.trim().toUpperCase();
    const hasLocalOnlyItems = cart.items.some((i) => String(i._id || '').startsWith('local_'));

    if (!hasLocalOnlyItems) {
      try {
        const res = await api.applyCoupon(cleanCode);
        if (res.success && res.cart) {
          applyCartState(res.cart);
          return { success: true, message: res.message };
        }
      } catch {
        // Fall through to local coupon validation when backend is unreachable
      }
    }

    const rule = COUPON_RULES[cleanCode];
    if (!rule) {
      return { success: false, message: 'Invalid coupon code. Try WELCOME10 or CHEF15.' };
    }
    if (cart.subtotal < rule.minSubtotal) {
      return { success: false, message: `Minimum order of Rs. ${rule.minSubtotal} needed for ${cleanCode}.` };
    }
    const nextCart = buildCartState(cart.items, cleanCode);
    applyCartState(nextCart);
    return { success: true, message: rule.label };
  };

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        loading,
        isCartOpen,
        setIsCartOpen,
        deliveryDate,
        setDeliveryDate,
        deliverySlot,
        setDeliverySlot,
        addToCart,
        updateQuantity,
        removeItem,
        applyCoupon,
        refreshCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

