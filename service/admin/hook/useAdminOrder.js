import { useState, useEffect } from "react";
import { adminOrderApi } from "../api/orderApi";

export const useAdminOrder = () => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    preparing: 0,
    out_for_delivery: 0,
    delivered: 0,
    cancelled: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOrders = async (filters = {}) => {
    setLoading(true);
    try {
      const response = await adminOrderApi.getAll(filters);
      console.log("Admin Orders API Response:", response.data);

      // Handle different response formats
      let ordersData = [];
      if (
        response.data &&
        response.data.success &&
        Array.isArray(response.data.orders)
      ) {
        ordersData = response.data.orders;
      } else if (response.data && Array.isArray(response.data)) {
        ordersData = response.data;
      } else if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        ordersData = response.data.data;
      }

      console.log("Processed Orders:", ordersData);
      setOrders(ordersData);

      // Calculate stats
      const total = ordersData.length;
      const pending = ordersData.filter(
        (o) => o.status === "pending" || o.status === "placed",
      ).length;
      const confirmed = ordersData.filter(
        (o) => o.status === "confirmed",
      ).length;
      const preparing = ordersData.filter(
        (o) => o.status === "preparing",
      ).length;
      const out_for_delivery = ordersData.filter(
        (o) => o.status === "out_for_delivery",
      ).length;
      const delivered = ordersData.filter(
        (o) => o.status === "delivered",
      ).length;
      const cancelled = ordersData.filter(
        (o) => o.status === "cancelled",
      ).length;
      const revenue = ordersData.reduce(
        (sum, o) => sum + (o.final_price || o.total_price || 0),
        0,
      );

      setStats({
        total,
        pending,
        confirmed,
        preparing,
        out_for_delivery,
        delivered,
        cancelled,
        revenue,
      });
      setError(null);
    } catch (err) {
      console.error("Fetch orders error:", err);
      setError(err.response?.data?.error || "Failed to fetch orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (id, status) => {
    setLoading(true);
    try {
      const response = await adminOrderApi.updateStatus(id, status);
      console.log("Update status response:", response.data);
      await fetchOrders();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update status error:", err);
      setError(err.response?.data?.error || "Failed to update order status");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  const deleteOrder = async (id) => {
    setLoading(true);
    try {
      await adminOrderApi.delete(id);
      await fetchOrders();
      return { success: true };
    } catch (err) {
      console.error("Delete order error:", err);
      setError(err.response?.data?.error || "Failed to delete order");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return {
    orders,
    stats,
    loading,
    error,
    fetchOrders,
    updateOrderStatus,
    deleteOrder,
  };
};

export default useAdminOrder;
