// service/users/hook/useOrder.js
import { useState, useEffect, useCallback, useRef } from "react";
import { orderApi, reviewApi } from "../api/orderApi";

export const useOrder = () => {
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Refs to prevent infinite loops
  const hasFetchedOrders = useRef(false);
  const hasFetchedReviews = useRef(false);

  // ================= FETCH ORDERS =================
  const fetchOrders = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.log("No token found");
      return;
    }

    // Prevent duplicate calls
    if (hasFetchedOrders.current) return;
    hasFetchedOrders.current = true;

    setLoading(true);
    try {
      const response = await orderApi.getOrders();
      let data = [];
      if (response.data && response.data.orders) {
        data = response.data.orders;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      }
      setOrders(data);
    } catch (error) {
      console.error("Fetch Orders Error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // ================= CREATE ORDER =================
  const createOrder = useCallback(
    async (orderData) => {
      setLoading(true);
      try {
        console.log("Creating order:", orderData);

        const response = await orderApi.createOrder(orderData);

        console.log("Create order response:", response.data);

        if (response.data.success) {
          // Reset fetch flag so new orders are fetched
          hasFetchedOrders.current = false;
          await fetchOrders();
          return {
            success: true,
            data: response.data,
            orderId: response.data.order_id,
          };
        } else {
          return {
            success: false,
            error: response.data.message || "Order failed",
          };
        }
      } catch (err) {
        console.error("Create Order Error:", err);
        const msg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Order failed";
        setError(msg);
        return {
          success: false,
          error: msg,
        };
      } finally {
        setLoading(false);
      }
    },
    [fetchOrders],
  );

  // ================= DELETE ORDER =================
  const deleteOrder = useCallback(
    async (orderId) => {
      setLoading(true);
      try {
        await orderApi.deleteOrder(orderId);
        // Reset fetch flag to get updated orders
        hasFetchedOrders.current = false;
        await fetchOrders();
        return { success: true };
      } catch (err) {
        console.error("Delete Order Error:", err);
        return { success: false, error: err.response?.data?.error };
      } finally {
        setLoading(false);
      }
    },
    [fetchOrders],
  );

  // ================= GET USER ORDERS =================
  const getUserOrders = useCallback(
    (userId) => {
      if (!userId) return [];
      const targetUserId = String(userId);
      return orders.filter((order) => {
        const orderUserId =
          order.user_id !== undefined
            ? String(order.user_id)
            : order.user?.id !== undefined
              ? String(order.user?.id)
              : null;
        return orderUserId === targetUserId;
      });
    },
    [orders],
  );

  // ================= FETCH REVIEWS =================
  const fetchReviews = useCallback(async () => {
    // Prevent duplicate calls
    if (hasFetchedReviews.current) return;
    hasFetchedReviews.current = true;

    try {
      const response = await reviewApi.getReviews();
      const data = Array.isArray(response.data) ? response.data : [];
      setReviews(data);
    } catch (err) {
      console.error("Fetch Reviews Error:", err);
    }
  }, []);

  // ================= ADD REVIEW =================
  const addReview = useCallback(
    async (orderId, userId, rating, reviewText) => {
      try {
        const response = await reviewApi.addReview({
          order_id: orderId,
          user_id: userId,
          rating: rating,
          review: reviewText,
        });
        // Reset review flag to fetch new reviews
        hasFetchedReviews.current = false;
        await fetchReviews();
        return { success: true, data: response.data };
      } catch (err) {
        console.error("Add Review Error:", err);
        return { success: false, error: err.response?.data?.message };
      }
    },
    [fetchReviews],
  );

  // ================= GET REVIEWS FOR CATEGORY/ITEM =================
  const getReviewsByCategory = useCallback(
    (categoryId) => {
      if (!categoryId) return [];
      return reviews.filter(
        (review) => Number(review.category_id) === Number(categoryId),
      );
    },
    [reviews],
  );

  // Only fetch once on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchOrders();
    }
    fetchReviews();
  }, [fetchOrders, fetchReviews]);

  return {
    orders,
    reviews,
    loading,
    error,
    fetchOrders,
    createOrder,
    deleteOrder,
    getUserOrders,
    addReview,
    fetchReviews,
    getReviewsByCategory,
  };
};

export default useOrder;
