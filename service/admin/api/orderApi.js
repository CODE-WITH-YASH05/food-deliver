import baseApi from "./baseApi";

export const adminOrderApi = {
  // Get all orders - MATCHES BACKEND
  getAll: (params = {}) => baseApi.get("/admin/orders/", { params }),

  // Get single order
  getById: (id) => baseApi.get(`/admin/orders/${id}/`),

  // Update order status - FIXED: matches backend URL pattern
  updateStatus: (id, status) =>
    baseApi.patch(`/admin/orders/${id}/status/`, { status }),

  // Delete order - MATCHES BACKEND
  delete: (id) => baseApi.delete(`/admin/orders/${id}/delete/`),

  // Get order statistics
  getStats: () => baseApi.get("/admin/orders/stats/"),
};

export default adminOrderApi;
