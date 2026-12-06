const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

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
  const isMutation = options.method && options.method.toUpperCase() !== 'GET';
  const timeoutMs = isMutation ? 8000 : 3000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        ...defaultHeaders,
        ...(options.headers as Record<string, string>),
      },
      credentials: 'omit', // Using explicit Authorization header and localStorage token for cross-origin reliability
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  // Auth
  register: (payload: any) => fetchApi<{ success: boolean; token: string; user: any }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: any) => fetchApi<{ success: boolean; token: string; user: any }>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => fetchApi<{ success: boolean; user: any }>('/auth/me'),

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
  applyCoupon: (code: string) => fetchApi<{ success: boolean; message: string; cart: any }>('/cart/apply-coupon', { method: 'POST', body: JSON.stringify({ code }) }),

  // Orders & Payments
  createOrder: (payload: any) => fetchApi<any>('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  verifyPayment: (payload: any) => fetchApi<any>('/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => fetchApi<{ success: boolean; orders: any[] }>('/orders/my-orders'),
  getOrderById: (id: string) => fetchApi<{ success: boolean; order: any }>(`/orders/${id}`),

  // Custom Cakes
  submitCustomCake: (payload: any) => fetchApi<any>('/custom-cakes', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin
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
};

