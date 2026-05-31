// service/admin/api/foodApi.js
import baseApi from "./baseApi";

export const adminFoodApi = {
  // Get all food items
 getAll: (params = {}) =>
  baseApi.get("/food/list/", {
    params: {
      admin: true,
      ...params
    }
  }),
  
  // Get single food item
  getById: (id) => baseApi.get(`/food/${id}/`),
  
  // Create food item
  create: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined && data[key] !== "") {
        formData.append(key, data[key]);
      }
    });
    return baseApi.post("/food/add/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  
  // Update food item
  update: (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined && data[key] !== "") {
        formData.append(key, data[key]);
      }
    });
    return baseApi.put(`/food/update/${id}/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  
  // Delete food item
  delete: (id) => baseApi.delete(`/food/delete/${id}/`),
  
  // Toggle food availability - FIXED
  toggle: (id, isAvailable) => baseApi.post("/food/toggle/", { 
    food_id: id, 
    is_available: isAvailable 
  }),
};

export default adminFoodApi;