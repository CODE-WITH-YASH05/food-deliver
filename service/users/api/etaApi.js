// service/users/api/etaApi.js
import baseApi from "./baseApi";

export const etaApi = {
  // Get Order ETA
  getOrderETA: (orderId) => baseApi.get(`/order-eta/${orderId}/`),

  // Get Delivery Slots
  getDeliverySlots: () => baseApi.get("/delivery-slots/"),

  // Calculate Delivery Fee
  calculateDeliveryFee: (orderId) =>
    baseApi.post("/calculate-delivery-fee/", { order_id: orderId }),
};

export default etaApi;
