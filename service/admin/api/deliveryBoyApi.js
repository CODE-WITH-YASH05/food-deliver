// service/admin/api/deliveryBoyApi.js
import baseApi from "./baseApi";

export const adminDeliveryApi = {
  // Delivery Charge Management
  createDeliveryCharge: (data) =>
    baseApi.post("/create-delivery-charge/", data),
  getDeliveryCharges: () => baseApi.get("/delivery-charges/"),
  getDeliveryChargeDetails: (id) =>
    baseApi.get(`/delivery-charge-details/${id}/`),
  updateDeliveryCharge: (id, data) =>
    baseApi.put(`/update-delivery-charge/${id}/`, data),
  deleteDeliveryCharge: (id) =>
    baseApi.delete(`/delete-delivery-charge/${id}/`),

  // Delivery Boy Management
  createDeliveryBoy: (data) => baseApi.post("/create-delivery-boy/", data),
  getDeliveryBoys: () => baseApi.get("/delivery-boys/"),

  // NEW: Update Delivery Boy
  updateDeliveryBoy: (id, data) => baseApi.put(`/delivery-boys/${id}/`, data),

  // NEW: Toggle Delivery Boy Status
  toggleDeliveryBoyStatus: (id, isActive) =>
    baseApi.patch(`/delivery-boys/${id}/toggle-status/`, {
      is_active: isActive,
    }),

  // NEW: Delete Delivery Boy
  deleteDeliveryBoy: (id) => baseApi.delete(`/delivery-boys/${id}/`),

  // Delivery Profile
  getDeliveryProfile: () => baseApi.get("/delivery/profile/"),
  updateDeliveryProfile: (data) =>
    baseApi.patch("/delivery/profile/update/", data),
  updateDeliveryLocation: (data) =>
    baseApi.patch("/delivery/profile/location/", data),
  toggleDeliveryOnline: () => baseApi.patch("/delivery/profile/toggle-status/"),
  deleteDeliveryProfile: () => baseApi.delete("/delivery/profile/delete/"),

  // Order Management
  getDeliveryOrders: (deliveryId) =>
    baseApi.get(`/delivery-orders/?delivery_id=${deliveryId}`),
  acceptOrder: (orderId) =>
    baseApi.post("/accept-order/", { order_id: orderId }),
  verifyOtp: (orderId, otp) =>
    baseApi.post("/verify-delivery-otp/", { order_id: orderId, otp }),
  assignDeliveryBoy: (orderId, deliveryBoyId) =>
    baseApi.post("/assign-delivery-boy/", {
      order_id: orderId,
      delivery_boy_id: deliveryBoyId,
    }),
  outForDelivery: (orderId) =>
    baseApi.post("/out-for-delivery/", { order_id: orderId }),
  getDeliveryDashboard: () => baseApi.get("/delivery-dashboard/"),

  // Earnings & History
  getEarnings: () => baseApi.get("/delivery/earnings/"),
  getHistory: () => baseApi.get("/delivery/history/"),
};

export default adminDeliveryApi;
