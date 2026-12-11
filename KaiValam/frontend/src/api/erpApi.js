import { apiClient } from './client';

export const erpApi = {
  // Public & Catalog
  getPublicOverview: () => apiClient.get('/public/overview'),
  getCategories: () => apiClient.get('/categories'),
  getProducts: (params) => apiClient.get('/products', { params }),
  getMyProducts: () => apiClient.get('/products/mine'),
  createProduct: (payload) => apiClient.post('/products', payload),
  updateProduct: (id, payload) => apiClient.put(`/products/${id}`, payload),

  // Profiles & Directory
  getPublicArtisans: () => apiClient.get('/artisans/public'),
  getArtisanBySlug: (slug) => apiClient.get(`/artisans/public/${slug}`),
  getMyArtisanProfile: () => apiClient.get('/artisans/me'),
  updateMyArtisanProfile: (payload) => apiClient.put('/artisans/me', payload),
  getAllArtisans: () => apiClient.get('/artisans'),
  createArtisan: (payload) => apiClient.post('/artisans', payload),
  updateArtisan: (id, payload) => apiClient.put(`/artisans/${id}`, payload),

  getSuppliers: () => apiClient.get('/suppliers'),
  getMySupplierProfile: () => apiClient.get('/suppliers/me'),
  updateMySupplierProfile: (payload) => apiClient.put('/suppliers/me', payload),

  getCustomers: () => apiClient.get('/customers'),
  createCustomer: (payload) => apiClient.post('/customers', payload),
  getMyCustomerProfile: () => apiClient.get('/customers/me'),
  updateMyCustomerProfile: (payload) => apiClient.put('/customers/me', payload),

  // Admin & Analytics
  getAdminDashboard: () => apiClient.get('/admin/dashboard'),
  getReports: () => apiClient.get('/analytics/reports'),
  getAiInsights: () => apiClient.get('/analytics/ai-insights'),
  askAiAssistant: (query) => apiClient.post('/analytics/ai-chat', { query }),

  // Orders & Reviews & Custom Requests
  getOrders: (params) => apiClient.get('/orders', { params }),
  createOrder: (payload) => apiClient.post('/orders', payload),
  updateOrderStatus: (id, status, note) => apiClient.patch(`/orders/${id}/status`, { status, note }),
  cancelOrder: (id, reason) => apiClient.post(`/orders/${id}/cancel`, { reason }),

  getProductReviews: (productId) => apiClient.get(`/reviews/product/${productId}`),
  getArtisanReviews: (artisanId) => apiClient.get(`/reviews/artisan/${artisanId}`),
  createReview: (payload) => apiClient.post('/reviews', payload),

  getCustomRequests: () => apiClient.get('/custom-requests'),
  createCustomRequest: (payload) => apiClient.post('/custom-requests', payload),
  respondCustomRequest: (id, payload) => apiClient.patch(`/custom-requests/${id}/respond`, payload),

  // Materials & Inventory
  getMaterials: () => apiClient.get('/materials'),
  saveMaterial: (payload) => apiClient.post('/materials', payload),
  deleteMaterial: (id) => apiClient.delete(`/materials/${id}`),
  getInventory: () => apiClient.get('/inventory'),
  adjustInventory: (payload) => apiClient.post('/inventory/adjust', payload),
  getInventoryTransactions: (params) => apiClient.get('/inventory-transactions', { params }),

  // Procurement & Suppliers
  getMySupplierListings: () => apiClient.get('/supplier-listings/mine'),
  upsertSupplierListing: (payload) => apiClient.post('/supplier-listings', payload),
  getExternalQuotes: () => apiClient.get('/external-supplier-quotes'),
  createExternalQuote: (payload) => apiClient.post('/external-supplier-quotes', payload),
  updateExternalQuote: (id, payload) => apiClient.put(`/external-supplier-quotes/${id}`, payload),
  deleteExternalQuote: (id) => apiClient.delete(`/external-supplier-quotes/${id}`),
  compareQuotes: (materialId, quantity) =>
    apiClient.get('/procurement/compare', { params: { materialId, quantity } }),
  getPurchaseRequests: () => apiClient.get('/purchase-requests'),
  createPurchaseRequest: (payload) => apiClient.post('/purchase-requests', payload),
  updatePurchaseRequestLine: (id, materialId, requiredQty) =>
    apiClient.patch(`/purchase-requests/${id}/lines/${materialId}`, { requiredQty }),
  deletePurchaseRequest: (id) => apiClient.delete(`/purchase-requests/${id}`),
  getPurchaseOrders: () => apiClient.get('/purchase-orders'),
  createPurchaseOrder: (payload) => apiClient.post('/purchase-orders', payload),
  updatePurchaseOrder: (id, payload) => apiClient.put(`/purchase-orders/${id}`, payload),
  deletePurchaseOrder: (id) => apiClient.delete(`/purchase-orders/${id}`),
  updatePoStatus: (id, status) => apiClient.patch(`/purchase-orders/${id}/status`, { status }),
  getGoodsReceipts: () => apiClient.get('/goods-receipts'),
  confirmGoodsReceipt: (payload) => apiClient.post('/goods-receipts', payload),
  getBulkGroups: () => apiClient.get('/procurement/bulk-groups'),
  createBulkGroup: (payload) => apiClient.post('/procurement/bulk-groups', payload),

  // Production, Quality & Rework
  getProductionPlans: () => apiClient.get('/production'),
  createProductionPlan: (payload) => apiClient.post('/production', payload),
  reserveAndStartBatch: (id) => apiClient.post(`/production/${id}/reserve-start`),
  advanceBatchLifecycle: (id, status) => apiClient.patch(`/production/${id}/lifecycle`, { status }),
  getProductionTasks: () => apiClient.get('/production-tasks'),
  updateProductionTask: (id, payload) => apiClient.patch(`/production-tasks/${id}`, payload),

  getQualityInspections: () => apiClient.get('/quality-inspections'),
  recordQualityInspection: (id, payload) => apiClient.post(`/quality-inspections/${id}/record`, payload),
  getReworkTasks: () => apiClient.get('/rework-tasks'),

  // Attendance & Payments
  getAttendance: (date) => apiClient.get('/attendance', { params: date ? { date } : {} }),
  markAttendance: (payload) => apiClient.post('/attendance', payload),
  getPayments: () => apiClient.get('/payments'),
  createPayment: (payload) => apiClient.post('/payments', payload),
  approvePayment: (id) => apiClient.post(`/payments/${id}/approve`),
  recordPayout: (id, payload) => apiClient.post(`/payments/${id}/payout`, payload),

  // Notifications & File Upload
  getNotifications: () => apiClient.get('/notifications'),
  markNotificationsRead: () => apiClient.post('/notifications/read-all'),
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiClient.post('/files/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

