// service/delivery/hooks/useDelivery.js
import { useState, useEffect, useCallback, useRef } from "react";
import { deliveryApi } from "../api/deliveryApi";

export const useDelivery = () => {
  const [deliveryBoy, setDeliveryBoy] = useState(null);
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState(null);
  const [earnings, setEarnings] = useState({
    today: { earnings: 0, deliveries: 0 },
    week: { earnings: 0, deliveries: 0 },
    month: { earnings: 0, deliveries: 0 },
    total_earnings: 0,
    total_deliveries: 0,
  });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Refs to prevent infinite loops
  const hasInitialized = useRef(false);
  const earningsErrorRef = useRef(false);
  const historyErrorRef = useRef(false);

  // ==============================================
  // HELPER FUNCTIONS
  // ==============================================

  const getUser = useCallback(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch (e) {
      console.error("Error parsing user:", e);
      return null;
    }
  }, []);

  const checkAndSetDeliveryBoy = useCallback(() => {
    const userData = getUser();
    if (userData && userData.user_type === "delivery") {
      setDeliveryBoy(userData);
      setIsAuthenticated(true);
      return true;
    }
    setDeliveryBoy(null);
    setIsAuthenticated(false);
    return false;
  }, [getUser]);

  // ==============================================
  // LOGIN & LOGOUT
  // ==============================================

  const login = useCallback(async (phone, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await deliveryApi.login(phone, password);
      const { access, refresh, user } = response.data;

      if (user.user_type !== "delivery") {
        return {
          success: false,
          error:
            "You are not registered as a delivery partner. Please contact admin.",
        };
      }

      localStorage.setItem("token", access);
      localStorage.setItem("refresh", refresh);
      localStorage.setItem("user", JSON.stringify(user));

      setDeliveryBoy(user);
      setIsAuthenticated(true);

      // Reset initialization flag
      hasInitialized.current = false;

      return { success: true, user };
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Login failed";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    setDeliveryBoy(null);
    setOrders([]);
    setProfile(null);
    setEarnings({
      today: { earnings: 0, deliveries: 0 },
      week: { earnings: 0, deliveries: 0 },
      month: { earnings: 0, deliveries: 0 },
      total_earnings: 0,
      total_deliveries: 0,
    });
    setHistory([]);
    setIsAuthenticated(false);
    hasInitialized.current = false;
    window.location.href = "/login";
  }, []);

  // ==============================================
  // DASHBOARD & ORDERS
  // ==============================================

  const fetchDashboard = useCallback(async () => {
    if (!checkAndSetDeliveryBoy()) return { success: false };

    try {
      const response = await deliveryApi.getDashboard();
      if (response.data && response.data.orders) {
        setOrders(response.data.orders);
      }
      if (response.data && response.data.profile) {
        setProfile(response.data.profile);
      }
      if (response.data && response.data.earnings) {
        setEarnings(response.data.earnings);
      }
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Fetch dashboard error:", err);
      return { success: false };
    }
  }, [checkAndSetDeliveryBoy]);

  // service/delivery/hooks/useDelivery.js - FIXED fetchOrders function

  const fetchOrders = useCallback(async () => {
    if (!checkAndSetDeliveryBoy()) return { success: false };

    try {
      const response = await deliveryApi.getOrders();
      console.log("=== FULL API RESPONSE ===", response.data);

      // CRITICAL FIX: Handle the exact response structure from your backend
      let ordersData = [];

      // Your backend returns: { success: true, orders: [...] }
      if (
        response.data &&
        response.data.success &&
        Array.isArray(response.data.orders)
      ) {
        ordersData = response.data.orders;
        console.log(
          "✅ Orders found in response.data.orders:",
          ordersData.length,
        );
      }
      // Alternative structure
      else if (response.data && Array.isArray(response.data)) {
        ordersData = response.data;
        console.log(
          "✅ Orders found in response.data array:",
          ordersData.length,
        );
      }
      // Another alternative
      else if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        ordersData = response.data.data;
        console.log(
          "✅ Orders found in response.data.data:",
          ordersData.length,
        );
      }

      // Log first order to verify structure
      if (ordersData.length > 0) {
        console.log("📦 First Order Structure:", ordersData[0]);
        console.log("Order ID:", ordersData[0].order_id);
        console.log("Customer Name:", ordersData[0].customer_name);
        console.log("Total Price:", ordersData[0].total_price);
      }

      // Format orders with safe defaults
      const formattedOrders = ordersData.map((order) => ({
        order_id: order.order_id || order.id || "N/A",
        customer_name: order.customer_name || order.user_name || "N/A",
        customer_phone: order.customer_phone || order.phone || "N/A",
        address: order.address || "Not specified",
        status: order.status || "pending",
        total_price: order.total_price || order.final_price || 0,
        delivery_charge: order.delivery_charge || 0,
        restaurant_name: order.restaurant_name || "N/A",
        delivery_otp: order.delivery_otp || "N/A",
        created_at: order.created_at || new Date().toISOString(),
        items: order.items || [],
      }));

      console.log("📋 Formatted Orders:", formattedOrders);
      setOrders(formattedOrders);
      return { success: true, orders: formattedOrders };
    } catch (err) {
      console.error("❌ Fetch orders error:", err);
      setError(err.response?.data?.error || "Failed to fetch orders");
      return { success: false };
    }
  }, [checkAndSetDeliveryBoy]);

  // ==============================================
  // PROFILE MANAGEMENT
  // ==============================================

  const fetchProfile = useCallback(async () => {
    if (!checkAndSetDeliveryBoy()) return { success: false };

    try {
      const response = await deliveryApi.getProfile();
      if (response.data && response.data.profile) {
        setProfile(response.data.profile);
      }
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Fetch profile error:", err);
      return { success: false };
    }
  }, [checkAndSetDeliveryBoy]);

  const updateProfile = useCallback(
    async (profileData) => {
      setLoading(true);
      try {
        const response = await deliveryApi.updateProfile(profileData);
        await fetchProfile();
        return { success: true, message: response.data.message };
      } catch (err) {
        const errorMsg =
          err.response?.data?.error || "Failed to update profile";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchProfile],
  );

  const updateLiveLocation = useCallback(async (latitude, longitude) => {
    try {
      await deliveryApi.updateLocation(latitude, longitude);
      return { success: true };
    } catch (err) {
      console.error("Location update error:", err);
      return { success: false };
    }
  }, []);

  const toggleOnline = useCallback(async () => {
    setLoading(true);
    try {
      const response = await deliveryApi.toggleOnline();
      if (profile) {
        setProfile({ ...profile, is_online: response.data.is_online });
      }
      return { success: true, is_online: response.data.is_online };
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Failed to toggle status";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [profile]);

  // ==============================================
  // EARNINGS & HISTORY
  // ==============================================

  const fetchEarnings = useCallback(async () => {
    if (!checkAndSetDeliveryBoy()) return { success: false };
    if (earningsErrorRef.current) return { success: false };

    try {
      const response = await deliveryApi.getEarnings();
      if (response.data) {
        setEarnings({
          today: response.data.today || { earnings: 0, deliveries: 0 },
          week: response.data.week || { earnings: 0, deliveries: 0 },
          month: response.data.month || { earnings: 0, deliveries: 0 },
          total_earnings: response.data.total_earnings || 0,
          total_deliveries: response.data.total_deliveries || 0,
        });
      }
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Fetch earnings error:", err);
      if (err.response?.status === 404) {
        earningsErrorRef.current = true;
      }
      return { success: false };
    }
  }, [checkAndSetDeliveryBoy]);

  const fetchHistory = useCallback(async () => {
    if (!checkAndSetDeliveryBoy()) return { success: false };
    if (historyErrorRef.current) return { success: false };

    try {
      const response = await deliveryApi.getHistory();
      if (response.data && response.data.orders) {
        // Format history orders
        const formattedHistory = response.data.orders.map((order) => ({
          order_id: order.order_id || order.id,
          customer_name: order.customer_name || "N/A",
          customer_phone: order.customer_phone || "N/A",
          address: order.address || "Not specified",
          total_price: order.total_price || order.final_price || 0,
          delivery_charge: order.delivery_charge || 0,
          restaurant_name: order.restaurant_name || "N/A",
          delivered_at:
            order.delivered_at || order.updated_at || order.created_at,
          delivered_date:
            order.delivered_date ||
            (order.updated_at
              ? new Date(order.updated_at).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "N/A"),
          delivered_time:
            order.delivered_time ||
            (order.updated_at
              ? new Date(order.updated_at).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })
              : "N/A"),
        }));
        setHistory(formattedHistory);
      }
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Fetch history error:", err);
      if (err.response?.status === 404) {
        historyErrorRef.current = true;
      }
      return { success: false };
    }
  }, [checkAndSetDeliveryBoy]);

  // ==============================================
  // ORDER ACTIONS
  // ==============================================

  const acceptOrder = useCallback(
    async (orderId) => {
      setLoading(true);
      try {
        const response = await deliveryApi.acceptOrder(orderId);
        await fetchOrders();
        return { success: true, message: response.data.message };
      } catch (err) {
        const errorMsg = err.response?.data?.error || "Failed to accept order";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchOrders],
  );

  const outForDelivery = useCallback(
    async (orderId) => {
      setLoading(true);
      try {
        const response = await deliveryApi.outForDelivery(orderId);
        await fetchOrders();
        return { success: true, message: response.data.message };
      } catch (err) {
        const errorMsg = err.response?.data?.error || "Failed to update status";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchOrders],
  );

  const verifyAndDeliver = useCallback(
    async (orderId, otp) => {
      setLoading(true);
      try {
        const response = await deliveryApi.verifyOtp(orderId, otp);
        await fetchOrders();
        await fetchEarnings();
        return {
          success: true,
          message: response.data.message,
          earnings: response.data.earnings,
        };
      } catch (err) {
        const errorMsg = err.response?.data?.error || "Invalid OTP";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchOrders, fetchEarnings],
  );

  const rejectOrder = useCallback(
    async (orderId, reason) => {
      setLoading(true);
      try {
        const response = await deliveryApi.rejectOrder(orderId, reason);
        await fetchOrders();
        return { success: true, message: response.data.message };
      } catch (err) {
        const errorMsg = err.response?.data?.error || "Failed to reject order";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchOrders],
  );

  // ==============================================
  // INITIAL FETCH - ONLY ONCE
  // ==============================================

  useEffect(() => {
    const isDelivery = checkAndSetDeliveryBoy();
    if (isDelivery && !hasInitialized.current) {
      hasInitialized.current = true;

      // Fetch all data in parallel
      fetchOrders();
      fetchProfile();
      fetchEarnings();
      fetchHistory();
      fetchDashboard();
    }
  }, [checkAndSetDeliveryBoy]);

  // ==============================================
  // RETURN
  // ==============================================

  return {
    // State
    deliveryBoy,
    orders,
    profile,
    earnings,
    history,
    loading,
    error,
    isAuthenticated,

    // Auth
    login,
    logout,

    // Data Fetching
    fetchDashboard,
    fetchOrders,
    fetchProfile,
    fetchEarnings,
    fetchHistory,

    // Order Actions
    acceptOrder,
    outForDelivery,
    verifyAndDeliver,
    rejectOrder,

    // Profile Actions
    updateLiveLocation,
    updateProfile,
    toggleOnline,
  };
};

export default useDelivery;
