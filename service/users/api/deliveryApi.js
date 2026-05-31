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

// Helper for API calls with error handling
const safeApiCall = async (apiCall, fallbackData = null) => {
  try {
    const response = await apiCall();
    return response;
  } catch (error) {
    if (error.response?.status === 404 && fallbackData !== null) {
      return { data: fallbackData };
    }
    throw error;
  }
};

export const deliveryApi = {
  // ==============================================
  // AUTH & DASHBOARD
  // ==============================================

  // Login (same as user)
  login: (phone, password) => API.post("/login/", { phone, password }),

  // Get Delivery Dashboard
  getDashboard: () => API.get("/delivery-dashboard/"),

  // Get Assigned Orders
  getOrders: () => API.get("/delivery-orders/"),

  // ==============================================
  // ORDER ACTIONS
  // ==============================================

  // Accept Order
  acceptOrder: (orderId) => API.post("/accept-order/", { order_id: orderId }),

  // Out for Delivery
  outForDelivery: (orderId) =>
    API.post("/out-for-delivery/", { order_id: orderId }),

  // Verify Delivery OTP
  verifyOtp: (orderId, otp) =>
    API.post("/verify-delivery-otp/", { order_id: orderId, otp }),

  // Reject Order (New)
  rejectOrder: (orderId, reason) =>
    API.post("/delivery/reject-order/", { order_id: orderId, reason }),

  // ==============================================
  // PROFILE MANAGEMENT
  // ==============================================

  // Get Delivery Profile
  getProfile: () => API.get("/delivery/profile/"),

  // Update Delivery Profile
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

  // Update Live Location
  updateLocation: (latitude, longitude) =>
    API.patch("/delivery/profile/location/", { latitude, longitude }),

  // Toggle Online Status
  toggleOnline: () => API.patch("/delivery/profile/toggle-status/"),

  // Delete Profile
  deleteProfile: () => API.delete("/delivery/profile/delete/"),

  // ==============================================
  // EARNINGS & HISTORY (With fallback)
  // ==============================================

  // Get Earnings
  getEarnings: async () => {
    return safeApiCall(() => API.get("/delivery/earnings/"), {
      today: { earnings: 0, deliveries: 0 },
      week: { earnings: 0, deliveries: 0 },
      month: { earnings: 0, deliveries: 0 },
      total_earnings: 0,
      total_deliveries: 0,
      history: [],
    });
  },

  // Get Delivery History
  getHistory: async () => {
    return safeApiCall(() => API.get("/delivery/history/"), { orders: [] });
  },

  // ==============================================
  // ADMIN ENDPOINTS (For Admin Panel)
  // ==============================================

  // Get All Delivery Boys (Admin)
  getDeliveryBoys: () => API.get("/delivery-boys/"),

  // Create Delivery Boy (Admin)
  createDeliveryBoy: (data) => API.post("/create-delivery-boy/", data),

  // Assign Delivery Boy to Order (Admin)
  assignDeliveryBoy: (orderId, deliveryBoyId) =>
    API.post("/assign-delivery-boy/", {
      order_id: orderId,
      delivery_boy_id: deliveryBoyId,
    }),

  // Admin Delivery Boys Details
  adminDeliveryBoys: () => API.get("/admin/delivery-boys/"),

  // ==============================================
  // DELIVERY CHARGES (Admin)
  // ==============================================

  // Get Delivery Charges
  getDeliveryCharges: () => API.get("/delivery-charges/"),

  // Create Delivery Charge
  createDeliveryCharge: (data) => API.post("/create-delivery-charge/", data),

  // Update Delivery Charge
  updateDeliveryCharge: (id, data) =>
    API.put(`/update-delivery-charge/${id}/`, data),

  // Delete Delivery Charge
  deleteDeliveryCharge: (id) => API.delete(`/delete-delivery-charge/${id}/`),

  // ==============================================
  // CUSTOMER TRACKING
  // ==============================================

  // Get Delivery Location for Customer
  getDeliveryLocation: (orderId) => API.get(`/delivery/location/${orderId}/`),

  // Update Customer Live Location
  updateCustomerLocation: (latitude, longitude) =>
    API.post("/update-customer-live-location/,", { latitude, longitude }),
};

export default deliveryApi;
