'use client';

export const LOCAL_ORDERS_LEDGER_KEY = 'ccw_orders_list_v1';
export const LOCAL_WHATSAPP_ATTEMPTS_KEY = 'ccw_whatsapp_attempts_v1';

export interface LocalOrderAttemptRecord {
  attemptRef: string;
  status: 'SENT_TO_WHATSAPP' | 'LOGIN_REQUIRED' | 'INCOMPLETE_FORM';
  reason?: string;
  source: 'CHECKOUT' | 'CUSTOM_CAKE';
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  branch: {
    branchCode: string;
    branchName: string;
    phone: string;
  };
  pincode: string;
  deliveryType: 'DELIVERY' | 'PICKUP';
  items: any[];
  totalAmount: number;
  orderNumber?: string;
  whatsappUrl?: string;
  createdAt: string;
}

/**
 * Append or merge a placed order into the local admin ledger without removing or
 * overwriting existing orders.
 */
export function appendLocalOrderRecord(order: any): void {
  if (typeof window === 'undefined' || !order?.orderNumber) return;
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_LEDGER_KEY);
    const existing: any[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(existing) ? existing : [];

    const normalized = {
      ...order,
      _id: order._id || order.id || `local_${order.orderNumber}`,
      createdAt: order.createdAt || new Date().toISOString(),
    };

    const filtered = list.filter((item) => item?.orderNumber !== normalized.orderNumber);
    const next = [normalized, ...filtered].slice(0, 200);
    localStorage.setItem(LOCAL_ORDERS_LEDGER_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('ccw:orders-updated'));
  } catch {
    // Ignore storage quota issues
  }
}

/**
 * Read all locally recorded orders across both `ccw_orders_list_v1` and any
 * legacy `ccw_order_*` confirmation keys without modifying existing storage.
 */
export function readLocalOrderRecords(): any[] {
  if (typeof window === 'undefined') return [];
  const byNumber = new Map<string, any>();

  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_LEDGER_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list)) {
      for (const item of list) {
        if (item?.orderNumber) {
          byNumber.set(item.orderNumber, {
            ...item,
            _id: item._id || item.id || `local_${item.orderNumber}`,
          });
        }
      }
    }
  } catch {
    // Ignore corrupt JSON
  }

  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith('ccw_order_')) {
        const rawSingle = localStorage.getItem(k);
        if (!rawSingle) continue;
        const parsed = JSON.parse(rawSingle);
        if (parsed?.orderNumber && !byNumber.has(parsed.orderNumber)) {
          byNumber.set(parsed.orderNumber, {
            ...parsed,
            _id: parsed._id || `local_${parsed.orderNumber}`,
            createdAt: parsed.createdAt || new Date().toISOString(),
          });
        }
      }
    }
  } catch {
    // Ignore individual storage errors
  }

  return Array.from(byNumber.values()).sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

/** Merge backend orders and local ledger orders without duplicates, keeping backend authoritative when present. */
export function mergeOrdersByOrderNumber(apiOrders: any[], localOrders: any[]): any[] {
  const byNumber = new Map<string, any>();
  for (const loc of localOrders || []) {
    if (loc?.orderNumber) byNumber.set(loc.orderNumber, loc);
  }
  for (const remote of apiOrders || []) {
    if (remote?.orderNumber) {
      const prevLocal = byNumber.get(remote.orderNumber);
      byNumber.set(remote.orderNumber, {
        ...(prevLocal || {}),
        ...remote,
        whatsappUrl: remote.whatsappUrl || prevLocal?.whatsappUrl,
      });
    }
  }
  return Array.from(byNumber.values()).sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

export function appendLocalWhatsAppAttempt(attempt: LocalOrderAttemptRecord): void {
  if (typeof window === 'undefined' || !attempt?.attemptRef) return;
  try {
    const raw = localStorage.getItem(LOCAL_WHATSAPP_ATTEMPTS_KEY);
    const existing: LocalOrderAttemptRecord[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(existing) ? existing : [];
    const filtered = list.filter((a) => a?.attemptRef !== attempt.attemptRef);
    const next = [attempt, ...filtered].slice(0, 120);
    localStorage.setItem(LOCAL_WHATSAPP_ATTEMPTS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('ccw:orders-updated'));
  } catch {
    // Ignore storage quota issues
  }
}

export function readLocalWhatsAppAttempts(): LocalOrderAttemptRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_WHATSAPP_ATTEMPTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function mergeAttemptsByRef(apiAttempts: any[], localAttempts: any[]): any[] {
  const byRef = new Map<string, any>();
  for (const loc of localAttempts || []) {
    if (loc?.attemptRef) byRef.set(loc.attemptRef, loc);
  }
  for (const remote of apiAttempts || []) {
    if (remote?.attemptRef) byRef.set(remote.attemptRef, remote);
  }
  return Array.from(byRef.values()).sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

/** Update an order inside the local order ledger and individual confirmation key. */
export function updateLocalOrderRecord(orderNumber: string, patch: Record<string, any>): void {
  if (typeof window === 'undefined' || !orderNumber) return;
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_LEDGER_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list)
      ? list.map((item) => (item?.orderNumber === orderNumber ? { ...item, ...patch } : item))
      : [];
    localStorage.setItem(LOCAL_ORDERS_LEDGER_KEY, JSON.stringify(next));

    const singleKey = `ccw_order_${orderNumber}`;
    const singleRaw = localStorage.getItem(singleKey);
    if (singleRaw) {
      const parsed = JSON.parse(singleRaw);
      localStorage.setItem(singleKey, JSON.stringify({ ...parsed, ...patch }));
    }
    window.dispatchEvent(new Event('ccw:orders-updated'));
  } catch {
    // Ignore storage issues
  }
}

/** Delete an order from the local order ledger and individual confirmation key. */
export function deleteLocalOrderRecord(orderNumber: string, id?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_LEDGER_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list)) {
      const next = list.filter(
        (item) => item?.orderNumber !== orderNumber && (!id || item?._id !== id)
      );
      localStorage.setItem(LOCAL_ORDERS_LEDGER_KEY, JSON.stringify(next));
    }
    if (orderNumber) {
      localStorage.removeItem(`ccw_order_${orderNumber}`);
    }
    window.dispatchEvent(new Event('ccw:orders-updated'));
  } catch {
    // Ignore storage issues
  }
}

/** Delete a WhatsApp attempt record from local storage. */
export function deleteLocalWhatsAppAttempt(attemptRef?: string, id?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(LOCAL_WHATSAPP_ATTEMPTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list)) {
      const next = list.filter(
        (item) =>
          (!attemptRef || item?.attemptRef !== attemptRef) && (!id || item?._id !== id)
      );
      localStorage.setItem(LOCAL_WHATSAPP_ATTEMPTS_KEY, JSON.stringify(next));
    }
    window.dispatchEvent(new Event('ccw:orders-updated'));
  } catch {
    // Ignore storage issues
  }
}
