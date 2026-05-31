import baseApi from "./baseApi";

export const adminBannerApi = {
  // Get all banners
  getAll: () => baseApi.get("/banner/all/"),
  
  // Create banner
  create: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined && data[key] !== "") {
        formData.append(key, data[key]);
      }
    });
    return baseApi.post("/banner/create/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  
  // Update banner
  update: (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined && data[key] !== "") {
        formData.append(key, data[key]);
      }
    });
    return baseApi.put(`/banner/update/${id}/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  
  // Delete banner
  delete: (id) => baseApi.delete(`/banner/delete/${id}/`),
  
  // Toggle banner status
  toggle: (id, isActive) => baseApi.patch(`/banner/toggle/${id}/`, { is_active: isActive }),
};

export default adminBannerApi;