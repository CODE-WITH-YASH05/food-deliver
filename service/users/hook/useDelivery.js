// service/delivery/hooks/useDelivery.js
import { useState, useEffect, useCallback, useRef } from "react";
import { deliveryApi } from "../api/deliveryApi";

export const useDelivery = () => {
  // State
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

      // Reset initialization flag so data fetches on next render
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
  // DATA FETCHING FUNCTIONS (Memoized with empty deps)
  // ==============================================

  const fetchOrders = useCallback(async () => {
    if (!checkAndSetDeliveryBoy()) return { success: false };

    try {
      const response = await deliveryApi.getOrders();
      let ordersData = [];
      if (response.data && response.data.orders) {
        ordersData = response.data.orders;
      } else if (Array.isArray(response.data)) {
        ordersData = response.data;
      }
      setOrders(ordersData);
      return { success: true, orders: ordersData };
    } catch (err) {
      console.error("Fetch orders error:", err);
      return { success: false };
    }
  }, [checkAndSetDeliveryBoy]);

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

  const fetchEarnings = useCallback(async () => {
    if (!checkAndSetDeliveryBoy()) return { success: false };
    if (earningsErrorRef.current) return { success: false };

    try {
      const response = await deliveryApi.getEarnings();
      if (response.data) {
        setEarnings(response.data);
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
        setHistory(response.data.orders);
      } else if (response.data && Array.isArray(response.data)) {
        setHistory(response.data);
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
  // INITIAL FETCH - ONLY ONCE
  // ==============================================

  useEffect(() => {
    const isDelivery = checkAndSetDeliveryBoy();
    if (isDelivery && !hasInitialized.current) {
      hasInitialized.current = true;

      // Fetch all data in parallel but don't wait
      fetchOrders();
      fetchProfile();
      fetchEarnings();
      fetchHistory();
      fetchDashboard();
    }
  }, [checkAndSetDeliveryBoy]); // Only depends on checkAndSetDeliveryBoy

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

    // Data Fetching (expose if needed for manual refresh)
    fetchOrders,
    fetchProfile,
    fetchEarnings,
    fetchHistory,
    fetchDashboard,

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
