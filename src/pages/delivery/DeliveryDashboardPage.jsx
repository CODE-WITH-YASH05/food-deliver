// pages/delivery/DeliveryDashboardPage.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useDelivery } from "../../../service/users/hook/useDelivery";
import { useUser } from "../../../service/users/hook/useUser";
import { useAdminOrder } from "../../../service/admin/hook/useAdminOrder";
import { useAdminRestaurant } from "../../../service/admin/hook/useAdminRestaurant";
import { useAdminFood } from "../../../service/admin/hook/useAdminFood";

const DeliveryDashboardPage = () => {
  const navigate = useNavigate();
  const { user, logout: userLogout } = useUser();
  const {
    deliveryBoy,
    orders,
    profile,
    earnings,
    history,
    loading,
    fetchOrders,
    fetchProfile,
    fetchEarnings,
    fetchHistory,
    acceptOrder,
    outForDelivery,
    verifyAndDeliver,
    rejectOrder,
    updateLiveLocation,
    updateProfile,
    toggleOnline,
    logout: deliveryLogout,
  } = useDelivery();

  const { stats: orderStats, fetchOrders: fetchAdminOrders } = useAdminOrder();
  const { restaurants, fetchRestaurants } = useAdminRestaurant();
  const { foods, fetchFoods } = useAdminFood();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showOrderDetailModal, setShowOrderDetailModal] = useState(false);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [otp, setOtp] = useState("");
  const [tracking, setTracking] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [greeting, setGreeting] = useState("");
  const [activeTab, setActiveTab] = useState("orders");
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({
    vehicle_name: "",
    vehicle_number: "",
    license_number: "",
    aadhaar_number: "",
  });

  // Refs to prevent infinite loops
  const hasInitialized = useRef(false);
  const locationInterval = useRef(null);

  // Update time and greeting
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");

    return () => clearInterval(timer);
  }, []);

  // Initialize data ONCE
  useEffect(() => {
    if (user && user.user_type === "delivery" && !hasInitialized.current) {
      hasInitialized.current = true;
      fetchOrders();
      fetchProfile();
      fetchEarnings();
      fetchHistory();
      fetchAdminOrders();
      fetchRestaurants();
      fetchFoods();
    }
  }, [
    user,
    fetchOrders,
    fetchProfile,
    fetchEarnings,
    fetchHistory,
    fetchAdminOrders,
    fetchRestaurants,
    fetchFoods,
  ]);

  // Set profile form when profile loads
  useEffect(() => {
    if (profile) {
      setProfileForm({
        vehicle_name: profile.vehicle_name || "",
        vehicle_number: profile.vehicle_number || "",
        license_number: profile.license_number || "",
        aadhaar_number: profile.aadhaar_number || "",
      });
    }
  }, [profile]);

  // Live location tracking
  useEffect(() => {
    if (tracking) {
      locationInterval.current = setInterval(() => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const { latitude, longitude } = position.coords;
              updateLiveLocation(latitude, longitude);
            },
            (error) => console.error("Geolocation error:", error),
            { enableHighAccuracy: true },
          );
        }
      }, 5000);
      return () => {
        if (locationInterval.current) {
          clearInterval(locationInterval.current);
        }
      };
    } else {
      if (locationInterval.current) {
        clearInterval(locationInterval.current);
      }
    }
  }, [tracking, updateLiveLocation]);

  // Check if user is delivery boy, otherwise redirect
  useEffect(() => {
    if (user && user.user_type !== "delivery") {
      alert("You are not registered as a delivery partner");
      navigate("/");
    }
  }, [user, navigate]);

  const handleAcceptOrder = async (orderId) => {
    const result = await acceptOrder(orderId);
    if (!result.success) {
      alert(result.error || "Failed to accept order");
    }
  };

  const handleRejectOrder = async () => {
    if (!selectedOrder) return;
    if (!rejectReason) {
      alert("Please provide a reason for rejection");
      return;
    }
    const result = await rejectOrder(selectedOrder.order_id, rejectReason);
    if (result.success) {
      setShowRejectModal(false);
      setRejectReason("");
      setSelectedOrder(null);
      alert("Order rejected successfully");
    } else {
      alert(result.error || "Failed to reject order");
    }
  };

  const handleOutForDelivery = async (orderId) => {
    const result = await outForDelivery(orderId);
    if (result.success) {
      setTracking(true);
    } else {
      alert(result.error || "Failed to start delivery");
    }
  };

  const handleVerifyOtp = async () => {
    if (selectedOrder && otp.length === 4) {
      const result = await verifyAndDeliver(selectedOrder.order_id, otp);
      if (result.success) {
        setShowOtpModal(false);
        setOtp("");
        setSelectedOrder(null);
        setTracking(false);
        alert(
          `Order delivered! Earned ₹${result.earnings?.delivery_charge || 0}`,
        );
      } else {
        alert(result.error || "Invalid OTP");
      }
    }
  };

  const handleUpdateProfile = async () => {
    const result = await updateProfile(profileForm);
    if (result.success) {
      alert("Profile updated successfully!");
      setShowProfileModal(false);
    } else {
      alert(result.error || "Failed to update profile");
    }
  };

  const handleToggleOnline = async () => {
    const result = await toggleOnline();
    if (result.success) {
      alert(`You are now ${result.is_online ? "Online" : "Offline"}`);
    }
  };

  const handleViewOrderDetails = (order) => {
    setSelectedOrderDetail(order);
    setShowOrderDetailModal(true);
  };

  const handleLogout = () => {
    deliveryLogout();
    userLogout();
    navigate("/login");
  };

  const formatDateTime = (date) => {
    if (!date) return { date: "N/A", time: "N/A" };
    const d = new Date(date);
    return {
      date: d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }),
      time: d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      }),
    };
  };

  const formatPrice = (price) => {
    if (!price && price !== 0) return "0";
    return parseFloat(price).toFixed(2);
  };

  const pendingOrders = orders?.filter((o) => o.status === "confirmed") || [];
  const activeOrders =
    orders?.filter(
      (o) => o.status === "accepted" || o.status === "out_for_delivery",
    ) || [];
  const completedOrders = orders?.filter((o) => o.status === "delivered") || [];

  // Get status badge color
  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-yellow-500/20 text-yellow-400",
      placed: "bg-yellow-500/20 text-yellow-400",
      confirmed: "bg-blue-500/20 text-blue-400",
      preparing: "bg-purple-500/20 text-purple-400",
      out_for_delivery: "bg-orange-500/20 text-orange-400",
      delivered: "bg-green-500/20 text-green-400",
      cancelled: "bg-red-500/20 text-red-400",
    };
    return badges[status] || "bg-gray-500/20 text-gray-400";
  };

  // Get status label
  const getStatusLabel = (status) => {
    const labels = {
      pending: "Pending",
      placed: "Placed",
      confirmed: "Confirmed",
      preparing: "Preparing",
      out_for_delivery: "Out for Delivery",
      delivered: "Delivered",
      cancelled: "Cancelled",
    };
    return labels[status] || status;
  };

  // Get image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http")) return imagePath;
    const cleanPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
    return `http://127.0.0.1:8000${cleanPath}`;
  };

  // Loading state - only show if no data and loading
  if (!user || user.user_type !== "delivery") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-xl border-b border-gray-700 sticky top-0 z-40">
        <div className="flex justify-between items-center px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-xl">
                delivery_dining
              </span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                Delivery Dashboard
              </h1>
              <p className="text-gray-400 text-xs">
                {greeting}, {deliveryBoy?.name || user?.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-white text-sm font-medium">
                {currentTime.toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <p className="text-gray-500 text-xs">
                {currentTime.toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </p>
            </div>
            <button
              onClick={handleToggleOnline}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                profile?.is_online
                  ? "bg-green-500/20 text-green-400"
                  : "bg-red-500/20 text-red-400"
              }`}
            >
              {profile?.is_online ? "Online" : "Offline"}
            </button>
            <button
              onClick={() => setShowProfileModal(true)}
              className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center hover:scale-105 transition"
            >
              <span className="text-white text-sm font-bold">
                {deliveryBoy?.name?.charAt(0) || user?.name?.charAt(0) || "D"}
              </span>
            </button>
            <button
              onClick={handleLogout}
              className="text-red-400 text-sm hover:text-red-300 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-gray-700">
        <div className="container mx-auto px-4">
          <div className="flex gap-6">
            {["orders", "earnings", "history", "profile"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 px-1 font-medium transition relative capitalize ${
                  activeTab === tab
                    ? "text-blue-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Orders Tab */}
        {activeTab === "orders" && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-4 shadow-lg">
                <p className="text-white/80 text-sm">Pending Orders</p>
                <p className="text-white text-3xl font-bold">
                  {pendingOrders.length}
                </p>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-4 shadow-lg">
                <p className="text-white/80 text-sm">Active Deliveries</p>
                <p className="text-white text-3xl font-bold">
                  {activeOrders.length}
                </p>
              </div>
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-4 shadow-lg">
                <p className="text-white/80 text-sm">Completed</p>
                <p className="text-white text-3xl font-bold">
                  {completedOrders.length}
                </p>
              </div>
            </div>

            {/* Tracking Status */}
            {tracking && (
              <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                  <p className="text-green-400 font-medium">
                    Live Tracking Active - Location sharing enabled
                  </p>
                </div>
              </div>
            )}

            {/* Pending Orders */}
            {pendingOrders.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-yellow-400">
                    schedule
                  </span>
                  Pending Orders
                </h2>
                <div className="space-y-3">
                  {pendingOrders.map((order) => (
                    <div
                      key={order.order_id}
                      className="bg-gray-800/50 rounded-xl p-4 border border-gray-700 hover:border-blue-500/30 transition cursor-pointer"
                      onClick={() => handleViewOrderDetails(order)}
                    >
                      <div className="flex flex-wrap justify-between items-start gap-3">
                        <div>
                          <p className="text-blue-400 font-mono text-sm">
                            #{order.order_id}
                          </p>
                          <p className="text-white font-medium">
                            {order.customer_name}
                          </p>
                          <p className="text-gray-400 text-sm">
                            {order.customer_phone}
                          </p>
                          <p className="text-gray-500 text-xs mt-1">
                            📍 {order.address || "Not specified"}
                          </p>
                          <p className="text-gray-500 text-xs">
                            🏪 Restaurant: {order.restaurant_name}
                          </p>
                          <p className="text-gray-500 text-xs">
                            💰 Amount: ₹{order.total_price}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAcceptOrder(order.order_id);
                              }}
                              className="px-4 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition"
                            >
                              Accept
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOrder(order);
                                setShowRejectModal(true);
                              }}
                              className="px-4 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/30 transition"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Orders */}
            {activeOrders.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-400">
                    moped
                  </span>
                  Active Deliveries
                </h2>
                <div className="space-y-3">
                  {activeOrders.map((order) => (
                    <div
                      key={order.order_id}
                      className="bg-gray-800/50 rounded-xl p-4 border border-blue-500/30 hover:shadow-lg transition cursor-pointer"
                      onClick={() => handleViewOrderDetails(order)}
                    >
                      <div className="flex flex-wrap justify-between items-start gap-3">
                        <div>
                          <p className="text-blue-400 font-mono text-sm">
                            #{order.order_id}
                          </p>
                          <p className="text-white font-medium">
                            {order.customer_name}
                          </p>
                          <p className="text-gray-400 text-sm">
                            {order.customer_phone}
                          </p>
                          <p className="text-gray-500 text-xs mt-1">
                            📍 {order.address || "Not specified"}
                          </p>
                          <p className="text-gray-500 text-xs">
                            🏪 Restaurant: {order.restaurant_name}
                          </p>
                          <p className="text-gray-500 text-xs">
                            💰 Amount: ₹{order.total_price}
                          </p>
                        </div>
                        <div className="text-right">
                          {order.status === "accepted" ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOutForDelivery(order.order_id);
                              }}
                              className="mt-2 px-4 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition"
                            >
                              Start Delivery
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOrder(order);
                                setShowOtpModal(true);
                              }}
                              className="mt-2 px-4 py-1.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition"
                            >
                              Complete Delivery
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Completed Orders */}
            {completedOrders.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-green-400">
                    check_circle
                  </span>
                  Completed
                </h2>
                <div className="space-y-3">
                  {completedOrders.map((order) => (
                    <div
                      key={order.order_id}
                      className="bg-gray-800/30 rounded-xl p-4 border border-gray-700 opacity-80 cursor-pointer"
                      onClick={() => handleViewOrderDetails(order)}
                    >
                      <div className="flex flex-wrap justify-between items-start gap-3">
                        <div>
                          <p className="text-gray-400 font-mono text-sm">
                            #{order.order_id}
                          </p>
                          <p className="text-white font-medium">
                            {order.customer_name}
                          </p>
                          <p className="text-gray-400 text-sm">
                            {order.customer_phone}
                          </p>
                          <p className="text-gray-500 text-xs mt-1">
                            🏪 Restaurant: {order.restaurant_name}
                          </p>
                          <p className="text-gray-500 text-xs">
                            💰 Amount: ₹{order.total_price}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-green-400 text-sm">
                            Earned: ₹{order.delivery_charge}
                          </p>
                          <span className="inline-block mt-2 px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs">
                            Delivered
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {pendingOrders.length === 0 &&
              activeOrders.length === 0 &&
              completedOrders.length === 0 && (
                <div className="text-center py-20">
                  <span className="material-symbols-outlined text-6xl text-gray-600 mb-4">
                    delivery_dining
                  </span>
                  <p className="text-gray-400">No orders assigned yet</p>
                </div>
              )}
          </>
        )}

        {/* Earnings Tab */}
        {activeTab === "earnings" && earnings && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-4 shadow-lg">
                <p className="text-white/80 text-sm">Today's Earnings</p>
                <p className="text-white text-3xl font-bold">
                  ₹{earnings.today?.earnings?.toFixed(2) || 0}
                </p>
                <p className="text-white/60 text-xs">
                  {earnings.today?.deliveries || 0} deliveries
                </p>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-4 shadow-lg">
                <p className="text-white/80 text-sm">This Week</p>
                <p className="text-white text-3xl font-bold">
                  ₹{earnings.week?.earnings?.toFixed(2) || 0}
                </p>
                <p className="text-white/60 text-xs">
                  {earnings.week?.deliveries || 0} deliveries
                </p>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-4 shadow-lg">
                <p className="text-white/80 text-sm">This Month</p>
                <p className="text-white text-3xl font-bold">
                  ₹{earnings.month?.earnings?.toFixed(2) || 0}
                </p>
                <p className="text-white/60 text-xs">
                  {earnings.month?.deliveries || 0} deliveries
                </p>
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700">
              <h3 className="text-white font-semibold mb-4">
                Total Lifetime Earnings
              </h3>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Total Deliveries</p>
                  <p className="text-white text-2xl font-bold">
                    {earnings.total_deliveries || 0}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-sm">Total Earnings</p>
                  <p className="text-green-400 text-2xl font-bold">
                    ₹{earnings.total_earnings?.toFixed(2) || 0}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-xl font-bold text-white mb-4">
              Delivery History
            </h2>
            {history.length === 0 ? (
              <div className="text-center py-20 bg-gray-800/30 rounded-2xl">
                <span className="material-symbols-outlined text-5xl text-gray-600 mb-3">
                  history
                </span>
                <p className="text-gray-400">No delivery history yet</p>
              </div>
            ) : (
              history.map((order) => (
                <div
                  key={order.order_id}
                  className="bg-gray-800/50 rounded-xl p-4 border border-gray-700 cursor-pointer hover:bg-gray-700/50 transition"
                  onClick={() => handleViewOrderDetails(order)}
                >
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div>
                      <p className="text-blue-400 font-mono text-sm">
                        #{order.order_id}
                      </p>
                      <p className="text-white font-medium">
                        {order.customer_name}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {order.customer_phone}
                      </p>
                      <p className="text-gray-500 text-xs mt-1">
                        🏪 {order.restaurant_name}
                      </p>
                      <p className="text-gray-500 text-xs">
                        💰 Amount: ₹{order.total_price}
                      </p>
                      <p className="text-gray-500 text-xs">
                        📅 {order.delivered_date} at {order.delivered_time}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold">
                        Earned: ₹{order.delivery_charge}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}

        {/* Profile Tab */}
        {activeTab === "profile" && profile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto"
          >
            <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                  <span className="text-3xl text-white font-bold">
                    {profile.name?.charAt(0) || "D"}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {profile.name}
                  </h2>
                  <p className="text-gray-400">{profile.phone}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs ${profile.is_online ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
                    >
                      {profile.is_online ? "Online" : "Offline"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs ${profile.is_verified ? "bg-blue-500/20 text-blue-400" : "bg-yellow-500/20 text-yellow-400"}`}
                    >
                      {profile.is_verified
                        ? "Verified"
                        : "Pending Verification"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-700/30 rounded-xl p-3 text-center">
                  <p className="text-gray-400 text-xs">Total Deliveries</p>
                  <p className="text-white text-2xl font-bold">
                    {profile.total_deliveries || 0}
                  </p>
                </div>
                <div className="bg-gray-700/30 rounded-xl p-3 text-center">
                  <p className="text-gray-400 text-xs">Rating</p>
                  <p className="text-yellow-400 text-2xl font-bold">
                    {profile.rating || 5.0} ★
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Vehicle Name</span>
                  <span className="text-white">
                    {profile.vehicle_name || "Not Added"}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Vehicle Number</span>
                  <span className="text-white">
                    {profile.vehicle_number || "Not Added"}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">License Number</span>
                  <span className="text-white">
                    {profile.license_number || "Not Added"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowProfileModal(true)}
                className="w-full mt-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition"
              >
                Edit Profile
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {showOrderDetailModal && selectedOrderDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-800 pb-2">
                <h3 className="text-2xl font-bold text-white">
                  Order Details #{selectedOrderDetail.order_id}
                </h3>
                <button
                  onClick={() => setShowOrderDetailModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {/* Customer Info */}
                <div className="bg-gray-700/30 rounded-xl p-4">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-500">
                      person
                    </span>
                    Customer Information
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-400">Name:</span>{" "}
                      <span className="text-white">
                        {selectedOrderDetail.customer_name}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Phone:</span>{" "}
                      <span className="text-white">
                        {selectedOrderDetail.customer_phone}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-400">Address:</span>{" "}
                      <span className="text-white">
                        {selectedOrderDetail.address || "Not specified"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Restaurant Info */}
                <div className="bg-gray-700/30 rounded-xl p-4">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-500">
                      store
                    </span>
                    Restaurant Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Restaurant:</span>{" "}
                      <span className="text-white">
                        {selectedOrderDetail.restaurant_name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Order Amount:</span>{" "}
                      <span className="text-orange-400 font-bold">
                        ₹{selectedOrderDetail.total_price}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Delivery Charge:</span>{" "}
                      <span className="text-green-400">
                        ₹{selectedOrderDetail.delivery_charge}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Status */}
                <div className="bg-gray-700/30 rounded-xl p-4">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-500">
                      info
                    </span>
                    Order Status
                  </h4>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedOrderDetail.status)}`}
                    >
                      {getStatusLabel(selectedOrderDetail.status)}
                    </span>
                    <span className="text-gray-400 text-xs">
                      {selectedOrderDetail.created_at &&
                        formatDateTime(selectedOrderDetail.created_at)
                          .date}{" "}
                      at {formatDateTime(selectedOrderDetail.created_at).time}
                    </span>
                  </div>
                  {selectedOrderDetail.delivery_otp && (
                    <div className="mt-2">
                      <span className="text-gray-400 text-xs">
                        Delivery OTP:
                      </span>
                      <span className="text-orange-400 font-mono ml-2">
                        {selectedOrderDetail.delivery_otp}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* OTP Modal */}
      <AnimatePresence>
        {showOtpModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-md w-full p-6 border border-orange-500/30"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">
                  Enter Delivery OTP
                </h3>
                <button
                  onClick={() => setShowOtpModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>
              <div className="text-center mb-4">
                <p className="text-gray-400">
                  Order #{selectedOrder?.order_id}
                </p>
                <p className="text-white text-3xl font-mono tracking-widest mt-2">
                  {otp || "____"}
                </p>
              </div>
              <div className="grid grid-cols-5 gap-2 mb-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
                  <button
                    key={num}
                    onClick={() => setOtp(otp.length < 4 ? otp + num : otp)}
                    className="py-3 bg-gray-700 rounded-xl text-white text-xl font-bold hover:bg-gray-600 transition"
                  >
                    {num}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setOtp(otp.slice(0, -1))}
                  className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium"
                >
                  Delete
                </button>
                <button
                  onClick={() => setOtp("")}
                  className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium"
                >
                  Clear
                </button>
                <button
                  onClick={handleVerifyOtp}
                  disabled={otp.length !== 4}
                  className="flex-1 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium disabled:opacity-50"
                >
                  Verify
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reject Order Modal */}
      <AnimatePresence>
        {showRejectModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-md w-full p-6 border border-red-500/30"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">Reject Order</h3>
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>
              <p className="text-gray-400 mb-2">
                Order #{selectedOrder?.order_id}
              </p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Reason for rejection..."
                rows="3"
                className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-red-500 outline-none resize-none"
              />
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleRejectOrder}
                  className="flex-1 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition"
                >
                  Confirm Reject
                </button>
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Profile Edit Modal */}
      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">Edit Profile</h3>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Vehicle Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.vehicle_name}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        vehicle_name: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-blue-500 outline-none"
                    placeholder="e.g., Honda Activa"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Vehicle Number
                  </label>
                  <input
                    type="text"
                    value={profileForm.vehicle_number}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        vehicle_number: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-blue-500 outline-none"
                    placeholder="e.g., KA-01-AB-1234"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    License Number
                  </label>
                  <input
                    type="text"
                    value={profileForm.license_number}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        license_number: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Aadhaar Number
                  </label>
                  <input
                    type="text"
                    value={profileForm.aadhaar_number}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        aadhaar_number: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-blue-500 outline-none"
                  />
                </div>
                <button
                  onClick={handleUpdateProfile}
                  className="w-full py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition"
                >
                  Update Profile
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DeliveryDashboardPage;
