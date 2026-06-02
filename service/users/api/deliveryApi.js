// service/delivery/api/deliveryApi.js
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const API = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

// Add token interceptor
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for 401
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
      localStorage.removeItem("user");
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export const deliveryApi = {
  // AUTH & DASHBOARD
  login: (phone, password) => API.post("/login/", { phone, password }),
  getDashboard: () => API.get("/delivery-dashboard/"),

  // ORDERS - FIXED to get correct data
  getOrders: () => API.get("/delivery-orders/"),

  // ORDER ACTIONS
  acceptOrder: (orderId) => API.post("/accept-order/", { order_id: orderId }),
  outForDelivery: (orderId) =>
    API.post("/out-for-delivery/", { order_id: orderId }),
  verifyOtp: (orderId, otp) =>
    API.post("/verify-delivery-otp/", { order_id: orderId, otp }),
  rejectOrder: (orderId, reason) =>
    API.post("/delivery/reject-order/", { order_id: orderId, reason }),

  // PROFILE
  getProfile: () => API.get("/delivery/profile/"),
  updateProfile: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (data[key] !== null && data[key] !== undefined && data[key] !== "") {
        formData.append(key, data[key]);
      }
    });
    return API.patch("/delivery/profile/update/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  updateLocation: (latitude, longitude) =>
    API.patch("/delivery/profile/location/", { latitude, longitude }),
  toggleOnline: () => API.patch("/delivery/profile/toggle-status/"),

  // EARNINGS & HISTORY
  getEarnings: () => API.get("/delivery/earnings/"),
  getHistory: () => API.get("/delivery/history/"),
};

export default deliveryApi;
