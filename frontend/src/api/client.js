const RAW_BACKEND_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = RAW_BACKEND_URL ? `${RAW_BACKEND_URL}/api` : '/api';

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (RAW_BACKEND_URL && url.startsWith('/')) {
    return `${RAW_BACKEND_URL}${url}`;
  }
  return url;
}

export function getToken() {
  return localStorage.getItem('robomart_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('robomart_token', token);
  } else {
    localStorage.removeItem('robomart_token');
  }
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `Request failed with status ${response.status}`;
    const err = new Error(typeof message === 'string' ? message : JSON.stringify(message));
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => apiRequest('/auth/me'),
  updateProfile: (payload) => apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Categories
  getCategories: (params = '') => apiRequest(`/categories${params ? `?${params}` : ''}`),

  // Products
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const str = qs.toString();
    return apiRequest(`/products${str ? `?${str}` : ''}`);
  },
  getProduct: (id) => apiRequest(`/products/${id}`),
  getRelatedProducts: (id) => apiRequest(`/products/${id}/related`),
  compareProducts: (ids) => apiRequest(`/products/compare?ids=${ids.join(',')}`),

  // Projects
  getProjects: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const str = qs.toString();
    return apiRequest(`/projects${str ? `?${str}` : ''}`);
  },
  getProject: (id) => apiRequest(`/projects/${id}`),
  getRelatedProjects: (id, limit = 3) => apiRequest(`/projects/${id}/related?limit=${limit}`),
  toggleProjectFavorite: (id, favorited) =>
    apiRequest(`/projects/${id}/favorite`, { method: 'POST', body: JSON.stringify({ favorited }) }),
  submitProject: (payload) => apiRequest('/projects', { method: 'POST', body: JSON.stringify(payload) }),

  // AI Robot Finder
  getRecommendations: (payload) => apiRequest('/recommendations', { method: 'POST', body: JSON.stringify(payload) }),
  getRecommendationHistory: () => apiRequest('/recommendations/history'),

  // Google Gemini AI Chat
  getGeminiStatus: () => apiRequest('/chat/status'),
  sendGeminiChat: (payload) => apiRequest('/chat', { method: 'POST', body: JSON.stringify(payload) }),

  // Newsletter
  subscribeNewsletter: (email) =>
    apiRequest('/newsletter/subscribe', { method: 'POST', body: JSON.stringify({ email }) }),

  // Cart (authenticated)
  getCart: () => apiRequest('/cart'),
  addToCart: (product_id, quantity = 1) => apiRequest('/cart', { method: 'POST', body: JSON.stringify({ product_id, quantity }) }),
  updateCartItem: (itemId, quantity) => apiRequest(`/cart/${itemId}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  removeCartItem: (itemId) => apiRequest(`/cart/${itemId}`, { method: 'DELETE' }),
  clearCart: () => apiRequest('/cart', { method: 'DELETE' }),

  // Inquiries
  submitInquiry: (payload) => apiRequest('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  getMyInquiries: () => apiRequest('/inquiries/mine'),

  // Admin
  adminStats: () => apiRequest('/admin/stats'),
  adminCreateProduct: (payload) => apiRequest('/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateProduct: (id, payload) => apiRequest(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteProduct: (id) => apiRequest(`/admin/products/${id}`, { method: 'DELETE' }),
  adminCreateCategory: (payload) => apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateCategory: (id, payload) => apiRequest(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteCategory: (id) => apiRequest(`/admin/categories/${id}`, { method: 'DELETE' }),
  adminGetProjects: () => apiRequest('/admin/projects'),
  adminCreateProject: (payload) => apiRequest('/admin/projects', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateProject: (id, payload) => apiRequest(`/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminUploadProjectImage: (filename, data_url) =>
    apiRequest('/admin/projects/upload-image', { method: 'POST', body: JSON.stringify({ filename, data_url }) }),
  adminReviewProject: (id, status) => apiRequest(`/admin/projects/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  adminDeleteProject: (id) => apiRequest(`/admin/projects/${id}`, { method: 'DELETE' }),
  adminGetInquiries: () => apiRequest('/admin/inquiries'),
  adminUpdateInquiryStatus: (id, status) => apiRequest(`/admin/inquiries/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  adminGetUsers: () => apiRequest('/admin/users'),
  adminUpdateUserRole: (id, role) => apiRequest(`/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
  adminDeleteUser: (id) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
};
