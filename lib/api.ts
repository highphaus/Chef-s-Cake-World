const RAW_ENV_API_URL = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
const RENDER_BACKEND_API_URL = 'https://chef-s-cake-world-backend.onrender.com/api';

const isLocalOrPrivateHost = (hostname: string): boolean => {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host === '0.0.0.0' ||
    host.endsWith('.local')
  ) {
    return true;
  }
  if (/^10\./.test(host) || /^192\.168\./.test(host)) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) {
    return true;
  }
  return false;
};

/**
 * Resolves a browser-safe API base URL without ever making direct cross-origin
 * requests to localhost/private network ports (which trigger Chrome's
 * "Access other apps and devices" Local Network Access permission prompt).
 */
const resolveApiBaseUrl = (): string => {
  if (!RAW_ENV_API_URL) {
    return '/api-proxy';
  }

  if (RAW_ENV_API_URL.startsWith('/')) {
    return RAW_ENV_API_URL;
  }

  try {
    const parsed = new URL(RAW_ENV_API_URL);
    if (isLocalOrPrivateHost(parsed.hostname)) {
      return '/api-proxy';
    }
    return RAW_ENV_API_URL;
  } catch {
    return '/api-proxy';
  }
};

const shouldBlockNetworkRequest = (url: string): boolean => {
  if (!url) return true;
  if (typeof window === 'undefined') return false;
  try {
    const parsed = new URL(url, window.location.origin);
    if (isLocalOrPrivateHost(parsed.hostname) && parsed.origin !== window.location.origin) {
      return true;
    }
    if (window.location.protocol === 'https:' && parsed.protocol === 'http:') {
      return true;
    }
    return false;
  } catch {
    return true;
  }
};

let clientOfflineUntil = 0;

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = resolveApiBaseUrl();
  if (!endpoint.startsWith('http') && !baseUrl) {
    throw new Error('Backend API URL is not configured');
  }

  const isMutation = Boolean(options.method && options.method.toUpperCase() !== 'GET');
  const isOtpCall = endpoint.toLowerCase().includes('otp');
  const isAdminOrOrderCall =
    endpoint.startsWith('/admin') ||
    endpoint.startsWith('/orders') ||
    endpoint.startsWith('/auth/login');
  if (
    typeof window !== 'undefined' &&
    !isOtpCall &&
    !isMutation &&
    !isAdminOrOrderCall &&
    Date.now() < clientOfflineUntil
  ) {
    throw new Error('Backend service unavailable');
  }

  const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint}`;
  const proxyFallbackUrl =
    !endpoint.startsWith('http') && !url.startsWith('/api-proxy') ? `/api-proxy${endpoint}` : '';

  if (shouldBlockNetworkRequest(url)) {
    throw new Error('Skipping local network request from external origin');
  }

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Attach guest ID or token if available in browser
  if (typeof window !== 'undefined') {
    let guestId = localStorage.getItem('ccw_guest_id');
    if (!guestId) {
      guestId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem('ccw_guest_id', guestId);
    }
    defaultHeaders['x-guest-id'] = guestId;

    const token = localStorage.getItem('ccw_auth_token');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  const timeoutMs = isOtpCall || isAdminOrOrderCall ? 45000 : isMutation ? 25000 : 12000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const performFetch = async (targetUrl: string) =>
    fetch(targetUrl, {
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        ...defaultHeaders,
        ...(options.headers as Record<string, string>),
      },
      credentials: 'omit',
    });

  try {
    let response: Response;
    const directRenderFallback =
      !endpoint.startsWith('http') &&
      typeof window !== 'undefined' &&
      !isLocalOrPrivateHost(window.location.hostname)
        ? `${RENDER_BACKEND_API_URL}${endpoint}`
        : '';

    try {
      response = await performFetch(url);
      // If Vercel /api-proxy returned a 502+ (e.g., cold-start timeout or 4.5MB serverless limit), retry once directly against Render HTTPS
      if (response.status >= 502 && (isAdminOrOrderCall || isOtpCall || !isMutation)) {
        if (directRenderFallback && url !== directRenderFallback) {
          response = await performFetch(directRenderFallback);
        }
        if (response.status >= 502) {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          response = await performFetch(directRenderFallback || url);
        }
      }
    } catch (networkErr: any) {
      // If cross-origin request failed (e.g. Render cold-start 502 without CORS headers), retry via /api-proxy or direct Render
      const altUrl = proxyFallbackUrl || directRenderFallback;
      if (altUrl && altUrl !== url && networkErr?.name !== 'AbortError') {
        response = await performFetch(altUrl);
      } else if (networkErr?.name === 'AbortError') {
        throw new Error('Request timed out while waking up the server. Please try again.');
      } else {
        throw new Error('Unable to reach server. Please check your connection or ensure the backend is deployed.');
      }
    }

    const data = await response.json().catch(() => ({}));

    if (data && data.offline) {
      if (!isOtpCall && !isMutation) {
        clientOfflineUntil = Date.now() + 30000;
      }
      throw new Error(data.message || 'Backend service unavailable');
    }

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    clientOfflineUntil = 0;
    return data as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  // Auth
  sendOtp: (payload: { email?: string; emailOrPhone?: string; name?: string; purpose: 'signup' | 'login' | 'reset' }) =>
    fetchApi<{ success: boolean; message: string; email?: string; maskedEmail?: string; expiresInSeconds?: number }>(
      '/auth/send-otp',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  verifyOtp: (payload: { email?: string; emailOrPhone?: string; otp: string; purpose: 'signup' | 'login' | 'reset' }) =>
    fetchApi<{ success: boolean; message: string; verificationToken?: string; token?: string; user?: any }>(
      '/auth/verify-otp',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  resetPassword: (payload: { emailOrPhone: string; otp: string; newPassword: string }) =>
    fetchApi<{ success: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: any) => fetchApi<{ success: boolean; token: string; user: any }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: any) => fetchApi<{ success: boolean; token: string; user: any }>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => fetchApi<{ success: boolean; user: any }>('/auth/me'),
  getSavedAddresses: () => fetchApi<{ success: boolean; addresses: any[] }>('/auth/addresses'),
  saveUserAddress: (payload: any) =>
    fetchApi<{ success: boolean; addresses: any[]; message?: string }>('/auth/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  setDefaultUserAddress: (addressId: string) =>
    fetchApi<{ success: boolean; addresses: any[]; message?: string }>(
      `/auth/addresses/${encodeURIComponent(addressId)}/default`,
      { method: 'PATCH' }
    ),
  deleteUserAddress: (addressId: string) =>
    fetchApi<{ success: boolean; addresses: any[]; message?: string }>(
      `/auth/addresses/${encodeURIComponent(addressId)}`,
      { method: 'DELETE' }
    ),

  // Products & Categories
  getProducts: (queryString: string = '') => fetchApi<{ success: boolean; products: any[]; pagination: any }>(`/products${queryString ? `?${queryString}` : ''}`),
  getProductBySlug: (slug: string) => fetchApi<{ success: boolean; product: any; relatedProducts: any[] }>(`/products/${slug}`),
  getProductReviews: (slug: string) => fetchApi<{ success: boolean; reviews: any[] }>(`/products/${slug}/reviews`),
  createProductReview: (slug: string, payload: { userName: string; rating: number; title: string; comment: string; location?: string }) =>
    fetchApi<{ success: boolean; review: any }>(`/products/${slug}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),
  getCategories: () => fetchApi<{ success: boolean; categories: any[] }>('/categories'),

  // Branches & Pincode Locator
  getBranches: (includeInactive = false) =>
    fetchApi<{ success: boolean; branches: any[] }>(`/branches${includeInactive ? '?includeInactive=true' : ''}`),
  checkPincode: (pincode: string) =>
    fetchApi<any>('/branches/check-pincode', { method: 'POST', body: JSON.stringify({ pincode }) }),
  createBranch: (payload: any) =>
    fetchApi<{ success: boolean; branch: any; message?: string }>('/branches', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateBranch: (id: string, payload: any) =>
    fetchApi<{ success: boolean; branch: any; message?: string }>(`/branches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteBranch: (id: string) =>
    fetchApi<{ success: boolean; message?: string }>(`/branches/${id}`, { method: 'DELETE' }),
  getBranchInventory: (branchCode: string) =>
    fetchApi<{ success: boolean; branchCode: string; inventory: any[] }>(`/branches/${branchCode}/inventory`),
  updateBranchInventory: (branchCode: string, payload: { items: any[] } | any) =>
    fetchApi<{ success: boolean; message?: string; inventory: any[] }>(`/branches/${branchCode}/inventory`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getBranchOrders: (branchCode: string) =>
    fetchApi<{ success: boolean; orders: any[] }>(`/orders/branch/${branchCode}`),

  // Admin Product Management
  createProduct: (payload: any) =>
    fetchApi<{ success: boolean; product: any; message?: string }>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProduct: (id: string, payload: any) =>
    fetchApi<{ success: boolean; product: any; message?: string }>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id: string) =>
    fetchApi<{ success: boolean; message?: string }>(`/products/${id}?hard=true`, { method: 'DELETE' }),

  // Cart
  getCart: () => fetchApi<{ success: boolean; cart: any }>('/cart'),
  addToCart: (item: any) => fetchApi<{ success: boolean; message: string; cart: any }>('/cart/items', { method: 'POST', body: JSON.stringify(item) }),
  updateCartItem: (itemId: string, quantity: number) => fetchApi<{ success: boolean; cart: any }>(`/cart/items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
  removeCartItem: (itemId: string) => fetchApi<{ success: boolean; cart: any }>(`/cart/items/${itemId}`, { method: 'DELETE' }),

  // Orders & Payments
  createOrder: (payload: any) => fetchApi<any>('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  recordWhatsAppAttempt: (payload: any) =>
    fetchApi<any>('/orders/whatsapp-attempt', { method: 'POST', body: JSON.stringify(payload) }),
  getAllAdminOrders: () => fetchApi<{ success: boolean; orders: any[] }>('/orders/admin/all'),
  getWhatsAppAttempts: () => fetchApi<{ success: boolean; attempts: any[] }>('/orders/whatsapp-attempts'),
  verifyPayment: (payload: any) => fetchApi<any>('/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => fetchApi<{ success: boolean; orders: any[] }>('/orders/my-orders'),
  getOrderById: (id: string) => {
    let tokenSuffix = '';
    if (typeof window !== 'undefined') {
      try {
        const orderToken = localStorage.getItem(`ccw_order_token_${id}`);
        if (orderToken) {
          tokenSuffix = `?token=${encodeURIComponent(orderToken)}`;
        }
      } catch {
        // Ignore storage errors
      }
    }
    return fetchApi<{ success: boolean; order: any }>(`/orders/${encodeURIComponent(id)}${tokenSuffix}`);
  },

  // Custom Cakes
  submitCustomCake: (payload: any) => fetchApi<any>('/custom-cakes', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin
  getPublicSettings: () =>
    fetchApi<{
      success: boolean;
      customCakeEnabled: boolean;
      customCakeSchedule?: {
        enabled: boolean;
        seasonName: string;
        hiddenFrom: string;
        hiddenUntil: string;
      };
      effectiveCustomCakeVisible?: boolean;
    }>('/admin/public-settings'),
  updateStoreSettings: (payload: {
    customCakeEnabled?: boolean;
    customCakeSchedule?: {
      enabled: boolean;
      seasonName: string;
      hiddenFrom: string;
      hiddenUntil: string;
    };
  }) =>
    fetchApi<{ success: boolean; settings: any; message?: string }>('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getDashboardStats: () => fetchApi<any>('/admin/overview'),
  getCustomers: () => fetchApi<any>('/admin/customers'),
  getStoreAdmins: () => fetchApi<{ success: boolean; storeAdmins: any[] }>('/admin/store-admins'),
  createStoreAdmin: (payload: any) =>
    fetchApi<{ success: boolean; storeAdmin: any; message?: string }>('/admin/store-admins', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStoreAdmin: (id: string, payload: any) =>
    fetchApi<{ success: boolean; storeAdmin: any; message?: string }>(`/admin/store-admins/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteStoreAdmin: (id: string) =>
    fetchApi<{ success: boolean; message?: string }>(`/admin/store-admins/${id}`, {
      method: 'DELETE',
    }),
  updateOrderStatus: (orderId: string, status: string, note?: string) => fetchApi<any>(`/orders/${orderId}/status`, { method: 'PATCH', body: JSON.stringify({ status, note }) }),
  updateOrder: (orderIdOrNumber: string, payload: any) =>
    fetchApi<any>(`/orders/${encodeURIComponent(orderIdOrNumber)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteOrder: (orderIdOrNumber: string) =>
    fetchApi<any>(`/orders/${encodeURIComponent(orderIdOrNumber)}`, {
      method: 'DELETE',
    }),
  deleteWhatsAppAttempt: (idOrRef: string) =>
    fetchApi<any>(`/orders/whatsapp-attempt/${encodeURIComponent(idOrRef)}`, {
      method: 'DELETE',
    }),
};

