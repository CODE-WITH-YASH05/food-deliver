import baseApi from "./baseApi";

export const adminRestaurantApi = {

  // GET ALL RESTAURANTS
  getAll: () =>
    baseApi.get("/restaurant/list/"),

  // ADD RESTAURANT
  create: (data) =>
    baseApi.post("/restaurant/add/", data),

  // UPDATE RESTAURANT
  update: (id, data) =>
    baseApi.put(`/restaurant/update/${id}/`, data),

  // DELETE RESTAURANT
  delete: (id) =>
    baseApi.delete(`/restaurant/delete/${id}/`),

  // TOGGLE ACTIVE / INACTIVE
  toggle: (id, isActive) =>
    baseApi.patch(`/restaurant/toggle/${id}/`, {
      is_active: isActive,
    }),
};

export default adminRestaurantApi;

