import baseApi from "./baseApi";

export const adminFlashSaleApi = {
  // Get all flash sales (for admin - shows both active and inactive)
  getAll: () => baseApi.get("/flash/all/"),  // Changed to use new admin endpoint
  
  // Create flash sale
  create: (data) => baseApi.post("/flash/create/", data),
  
  // Update flash sale
  update: (id, data) => baseApi.put(`/flash/update/${id}/`, data),
  
  // Delete flash sale
  delete: (id) => baseApi.delete(`/flash/delete/${id}/`),
  
  // Toggle flash sale status
  toggle: (id, isActive) => baseApi.patch(`/flash/toggle/${id}/`, { is_active: isActive }),
};

export default adminFlashSaleApi;