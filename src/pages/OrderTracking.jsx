// pages/OrderTracking.jsx
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useETA } from "../../service/users/hook/useETA";

const OrderTracking = () => {
  const { orderId } = useParams();
  const { eta, loading, fetchOrderETA } = useETA();
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    if (orderId) {
      fetchOrderETA(orderId);
    }
  }, [orderId]);

  useEffect(() => {
    if (autoRefresh && orderId) {
      const interval = setInterval(() => {
        fetchOrderETA(orderId);
      }, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh, orderId]);

  if (loading && !eta) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/80">Loading tracking info...</p>
        </div>
      </div>
    );
  }

  if (!eta) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <span className="material-symbols-outlined text-5xl text-gray-600 mb-3">
            delivery_tracking
          </span>
          <p className="text-gray-400">No tracking information available</p>
        </div>
      </div>
    );
  }

  const status = eta.status || {};
  const progress = status.progress_percentage || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Track Your Order
          </h1>
          <p className="text-gray-400 mt-2">Real-time delivery tracking</p>
        </div>

        {/* Order Status Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-gray-400 text-sm">Order ID</p>
              <p className="text-white text-xl font-bold">#{orderId}</p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Status</p>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  eta.order_status === "delivered"
                    ? "bg-green-500/20 text-green-400"
                    : eta.order_status === "out_for_delivery"
                      ? "bg-orange-500/20 text-orange-400"
                      : "bg-blue-500/20 text-blue-400"
                }`}
              >
                {eta.order_status?.replace(/_/g, " ").toUpperCase() ||
                  "PENDING"}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
                className={`h-full rounded-full ${
                  eta.order_status === "delivered"
                    ? "bg-green-500"
                    : "bg-gradient-to-r from-orange-500 to-red-500"
                }`}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>Order Placed</span>
              <span>Preparing</span>
              <span>Out for Delivery</span>
              <span>Delivered</span>
            </div>
          </div>

          {/* Status Message */}
          <div
            className={`p-4 rounded-xl mb-4 bg-${status.color || "blue"}-500/10 border border-${status.color || "blue"}-500/30`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`material-symbols-outlined text-${status.color || "blue"}-400`}
              >
                {status.icon || "schedule"}
              </span>
              <div>
                <p className={`text-${status.color || "blue"}-400 font-medium`}>
                  {status.message || "Your order is being processed"}
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  Delivery Partner: {eta.delivery_boy_name || "Assigning..."}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ETA Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-2xl p-6 border border-orange-500/30 mb-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-orange-500/30 flex items-center justify-center">
              <span className="material-symbols-outlined text-orange-400">
                schedule
              </span>
            </div>
            <h3 className="text-white font-semibold">Estimated Arrival</h3>
          </div>

          <div className="text-center">
            <p className="text-4xl font-bold text-white">
              {eta.eta_formatted || `${eta.eta_minutes} min`}
            </p>
            <p className="text-gray-400 mt-2">
              Arriving around {eta.arrival_time} • {eta.arrival_date}
            </p>
            {eta.distance_km && (
              <p className="text-gray-500 text-sm mt-2">
                📍 {eta.distance_km} km away
              </p>
            )}
          </div>
        </motion.div>

        {/* Delivery Partner Card */}
        {eta.delivery_boy_name && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-2xl text-white font-bold">
                  {eta.delivery_boy_name?.charAt(0) || "D"}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold">
                  {eta.delivery_boy_name}
                </p>
                <p className="text-gray-400 text-sm">
                  {eta.delivery_boy_phone}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-yellow-400 text-sm">★</span>
                  <span className="text-gray-400 text-sm">
                    {eta.delivery_boy_rating || 5.0}
                  </span>
                </div>
              </div>
              <button className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-500/30 transition">
                Contact
              </button>
            </div>
          </motion.div>
        )}

        {/* Auto Refresh Toggle */}
        <div className="flex justify-center mt-6">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className="text-sm text-gray-400 hover:text-orange-400 transition flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">refresh</span>
            Auto-refresh {autoRefresh ? "ON" : "OFF"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
