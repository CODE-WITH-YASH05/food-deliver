// pages/OrdersPage.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useOrder } from "../../service/users/hook/useOrder";
import { useETA } from "../../service/users/hook/useETA";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const OrdersPage = () => {
  const navigate = useNavigate();
  const {
    orders,
    reviews,
    loading,
    deleteOrder,
    getUserOrders,
    addReview,
    fetchReviews,
    fetchOrders,
  } = useOrder();
  const { fetchOrderETA, eta, loading: etaLoading, clearCache } = useETA();

  const [selectedStatus, setSelectedStatus] = useState("all");
  const [userId, setUserId] = useState(null);
  const [displayOrders, setDisplayOrders] = useState([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [trackingData, setTrackingData] = useState(null);
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showMapModal, setShowMapModal] = useState(false);
  const [mapLocation, setMapLocation] = useState({ lat: null, lng: null });

  // Refs to prevent infinite loops
  const ordersFetched = useRef(false);
  const reviewsFetched = useRef(false);
  const trackingInterval = useRef(null);

  const SUPPORT_PHONE = "7489883965";

  // Get user ID from localStorage
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      try {
        const userData = JSON.parse(user);
        const id = userData.id || userData.user_id;
        setUserId(id);
      } catch (e) {
        console.error("Error parsing user:", e);
      }
    }
  }, []);

  // Fetch orders on mount - ONLY ONCE
  useEffect(() => {
    if (!ordersFetched.current) {
      ordersFetched.current = true;
      fetchOrders();
    }
  }, [fetchOrders]);

  // Fetch reviews on mount - ONLY ONCE
  useEffect(() => {
    if (!reviewsFetched.current) {
      reviewsFetched.current = true;
      fetchReviews();
    }
  }, [fetchReviews]);

  // Update display orders when orders or userId changes
  useEffect(() => {
    if (orders.length > 0 && userId) {
      const filtered = getUserOrders(userId);
      setDisplayOrders(filtered);
      if (filtered.length > 0 && !trackingOrder) {
        setTrackingOrder(filtered[0]);
      }
    } else if (orders.length > 0) {
      setDisplayOrders(orders);
      if (orders.length > 0 && !trackingOrder) {
        setTrackingOrder(orders[0]);
      }
    }
  }, [orders, userId, getUserOrders, trackingOrder]);

  // Auto-refresh tracking data
  useEffect(() => {
    if (autoRefresh && trackingOrder && showTrackingModal) {
      if (trackingInterval.current) clearInterval(trackingInterval.current);

      trackingInterval.current = setInterval(async () => {
        const result = await fetchOrderETA(trackingOrder.id);
        if (result.success) {
          setTrackingData(result.data);
        }
      }, 30000);

      return () => {
        if (trackingInterval.current) {
          clearInterval(trackingInterval.current);
        }
      };
    }
  }, [autoRefresh, trackingOrder, showTrackingModal, fetchOrderETA]);

  // Check if order has review
  const hasReview = (orderId) => {
    return reviews.some(
      (review) => review.order_id === orderId || review.order === orderId,
    );
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      placed: {
        label: "Order Placed",
        icon: "list_alt",
        color: "text-yellow-400",
        bg: "bg-yellow-500/20",
        progress: 20,
        step: 1,
      },
      pending: {
        label: "Pending",
        icon: "pending",
        color: "text-yellow-400",
        bg: "bg-yellow-500/20",
        progress: 20,
        step: 1,
      },
      confirmed: {
        label: "Confirmed",
        icon: "check_circle",
        color: "text-blue-400",
        bg: "bg-blue-500/20",
        progress: 40,
        step: 2,
      },
      preparing: {
        label: "Preparing",
        icon: "restaurant",
        color: "text-purple-400",
        bg: "bg-purple-500/20",
        progress: 60,
        step: 3,
      },
      out_for_delivery: {
        label: "Out for Delivery",
        icon: "moped",
        color: "text-orange-400",
        bg: "bg-orange-500/20",
        progress: 80,
        step: 4,
      },
      delivered: {
        label: "Delivered",
        icon: "check_circle",
        color: "text-green-400",
        bg: "bg-green-500/20",
        progress: 100,
        step: 5,
      },
      cancelled: {
        label: "Cancelled",
        icon: "cancel",
        color: "text-red-400",
        bg: "bg-red-500/20",
        progress: 0,
        step: 0,
      },
    };
    return statusMap[status] || statusMap.pending;
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/food-placeholder.png";
    if (imagePath.startsWith("http")) return imagePath;
    const cleanPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
    return `http://127.0.0.1:8000${cleanPath}`;
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) return "0";
    return parseFloat(price).toFixed(2);
  };

  const downloadInvoice = async (order) => {
    const invoiceElement = document.createElement("div");
    invoiceElement.innerHTML = `
      <div style="padding: 30px; font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; background: white; color: black;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #f97316; margin: 0;">Food Delivery</h1>
          <p style="color: #666; margin: 5px 0;">Tax Invoice</p>
        </div>
        <div style="border-top: 1px solid #ddd; padding: 15px 0;">
          <p><strong>Order ID:</strong> #${order.order_id || order.id}</p>
          <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString()}</p>
          <p><strong>Status:</strong> ${getStatusInfo(order.status).label}</p>
        </div>
        <div style="border-top: 1px solid #ddd; padding: 15px 0;">
          <h3>Delivery Charge</h3>
          <p>Delivery Fee: ₹${formatPrice(order.delivery_charge)}</p>
        </div>
        <div style="border-top: 1px solid #ddd; padding: 15px 0;">
          <h3>Order Items</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr style="border-bottom: 1px solid #ddd;">
              <th style="text-align: left; padding: 8px;">Item</th>
              <th style="text-align: center; padding: 8px;">Qty</th>
              <th style="text-align: right; padding: 8px;">Price</th>
              <th style="text-align: right; padding: 8px;">Total</th>
            </tr>
            ${order.items
              ?.map(
                (item) => `
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 8px;">${item.food_name || item.name}</td>
                <td style="text-align: center; padding: 8px;">${item.quantity}</td>
                <td style="text-align: right; padding: 8px;">₹${formatPrice(item.selling_price)}</td>
                <td style="text-align: right; padding: 8px;">₹${formatPrice(item.total_selling)}</td>
              </tr>
            `,
              )
              .join("")}
          </table>
        </div>
        <div style="border-top: 1px solid #ddd; padding: 15px 0;">
          <div style="display: flex; justify-content: space-between; margin: 5px 0;">
            <span>Subtotal:</span>
            <span>₹${formatPrice(order.total_price)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin: 5px 0;">
            <span>Delivery Fee:</span>
            <span>₹${formatPrice(order.delivery_charge)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; margin-top: 10px; padding-top: 10px; border-top: 2px solid #ddd;">
            <span>Total:</span>
            <span>₹${formatPrice(order.final_price || order.total_price)}</span>
          </div>
        </div>
        <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
          Thank you for ordering with us!
        </div>
      </div>
    `;
    document.body.appendChild(invoiceElement);

    try {
      const canvas = await html2canvas(invoiceElement, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`invoice_${order.order_id || order.id}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to download invoice");
    }
    document.body.removeChild(invoiceElement);
  };

  const handleSubmitReview = async () => {
    if (!selectedOrder) return;

    const result = await addReview(
      selectedOrder.id,
      userId,
      rating,
      reviewText,
    );

    if (result.success) {
      setReviewSubmitted(true);
      setTimeout(() => {
        setShowReviewModal(false);
        setReviewSubmitted(false);
        setRating(5);
        setReviewText("");
        setSelectedOrder(null);
      }, 2000);
    } else {
      alert(result.error || "Failed to submit review");
    }
  };

  const handleViewTracking = async (order) => {
    setSelectedOrder(order);
    setShowTrackingModal(true);
    // Clear cache to get fresh data
    clearCache();
    const result = await fetchOrderETA(order.id);
    if (result.success) {
      setTrackingData(result.data);
    }
  };

  const handleOpenMap = (lat, lng) => {
    if (lat && lng) {
      // Open Google Maps with the location
      window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
    } else {
      alert("Location not available");
    }
  };

  const handleCallSupport = () => {
    window.location.href = `tel:${SUPPORT_PHONE}`;
  };

  const getEstimatedArrival = (order) => {
    if (!order.created_at) return "12:45 PM";
    const date = new Date(order.created_at);
    date.setMinutes(date.getMinutes() + 30);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredOrders =
    selectedStatus === "all"
      ? displayOrders
      : displayOrders.filter((order) => order.status === selectedStatus);

  const statusCounts = {
    all: displayOrders.length,
    placed: displayOrders.filter((o) => o.status === "placed").length,
    pending: displayOrders.filter((o) => o.status === "pending").length,
    confirmed: displayOrders.filter((o) => o.status === "confirmed").length,
    preparing: displayOrders.filter((o) => o.status === "preparing").length,
    out_for_delivery: displayOrders.filter(
      (o) => o.status === "out_for_delivery",
    ).length,
    delivered: displayOrders.filter((o) => o.status === "delivered").length,
    cancelled: displayOrders.filter((o) => o.status === "cancelled").length,
  };

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <div className="text-white/80 text-lg">Loading orders...</div>
        </div>
      </div>
    );
  }

  const activeOrder =
    trackingOrder || (displayOrders.length > 0 ? displayOrders[0] : null);
  const activeStatusInfo = activeOrder
    ? getStatusInfo(activeOrder.status)
    : null;

  return (
    <main className="pt-20 pb-32 min-h-screen bg-[#10131a] relative overflow-hidden">
      {/* Background Effect */}
      <div className="absolute inset-0 z-0">
        <div className="w-full h-full bg-[#10131a] relative">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-blue-500/5" />
        </div>
      </div>

      <div className="relative z-10 px-4 md:px-6 max-w-7xl mx-auto space-y-6 pt-4">
        {/* Active Order Tracking Card */}
        {activeOrder && (
          <div className="w-full bg-[#1d2026]/60 backdrop-blur-3xl rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between shadow-2xl border border-white/5">
            <div className="flex items-center gap-4 mb-4 md:mb-0">
              <div className="relative">
                <div
                  className={`w-4 h-4 rounded-full animate-pulse ${
                    activeOrder.status === "out_for_delivery"
                      ? "bg-[#00ff9d] shadow-[0_0_15px_rgba(0,255,157,0.8)]"
                      : activeOrder.status === "delivered"
                        ? "bg-green-500"
                        : "bg-yellow-500"
                  }`}
                />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-white">
                  Estimated Arrival: {getEstimatedArrival(activeOrder)}
                </h2>
                <p className="text-gray-400 font-medium">
                  Order #{activeOrder.order_id || activeOrder.id} •{" "}
                  {activeStatusInfo?.label}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleCallSupport}
                className="bg-blue-500/20 hover:bg-blue-500/40 text-blue-400 border border-blue-500/20 px-6 py-3 rounded-full font-bold transition-all backdrop-blur-md"
              >
                Help
              </button>
              <button
                onClick={() => handleViewTracking(activeOrder)}
                className="bg-orange-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-orange-500/20 hover:scale-105 transition-all"
              >
                Live Tracking
              </button>
            </div>
          </div>
        )}

        {/* Bento Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Order Journey Timeline */}
            {activeOrder && (
              <div className="bg-[#1d2026]/40 backdrop-blur-3xl rounded-3xl p-6 md:p-8 border border-white/5 shadow-xl">
                <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-2">
                  <span className="material-symbols-outlined text-orange-500">
                    route
                  </span>
                  Order Journey
                </h3>
                <div className="relative flex justify-between items-start">
                  <div className="absolute top-5 left-0 w-full h-1 bg-gray-700 rounded-full">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-blue-500 rounded-full transition-all duration-500"
                      style={{ width: `${activeStatusInfo?.progress || 0}%` }}
                    />
                  </div>

                  {[
                    { step: 1, label: "Placed", icon: "list_alt" },
                    { step: 2, label: "Preparing", icon: "restaurant" },
                    { step: 3, label: "Out for Delivery", icon: "moped" },
                    { step: 4, label: "Arrived", icon: "check_circle" },
                  ].map((step) => {
                    const isActive = step.step <= (activeStatusInfo?.step || 0);
                    const isCurrent =
                      step.step === (activeStatusInfo?.step || 0);
                    return (
                      <div
                        key={step.step}
                        className="relative z-10 flex flex-col items-center gap-2"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                            isActive
                              ? "bg-orange-500 text-white shadow-lg shadow-orange-500/40"
                              : "bg-gray-700 text-gray-400"
                          } ${isCurrent ? "scale-110 ring-2 ring-orange-500/50" : ""}`}
                        >
                          <span className="material-symbols-outlined text-lg">
                            {step.icon}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-bold uppercase tracking-wider ${isActive ? "text-orange-400" : "text-gray-500"}`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-4">
            {activeOrder && (
              <div className="bg-[#1d2026]/80 backdrop-blur-3xl rounded-3xl p-6 border border-white/5 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">
                    Order Summary
                  </h3>
                  <span className="text-xs text-gray-500">
                    Delivery: ₹{formatPrice(activeOrder.delivery_charge)}
                  </span>
                </div>

                <div className="space-y-4">
                  {activeOrder.items?.slice(0, 3).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 border border-white/5 hover:bg-gray-800 transition-colors"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-gray-700">
                        <img
                          src={getImageUrl(item.image)}
                          alt={item.food_name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/food-placeholder.png";
                          }}
                        />
                      </div>
                      <div className="flex-grow">
                        <p className="font-semibold text-white text-sm">
                          {item.food_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="text-orange-400 font-bold">
                        ₹{formatPrice(item.selling_price)}
                      </p>
                    </div>
                  ))}
                  {activeOrder.items?.length > 3 && (
                    <p className="text-center text-xs text-gray-500">
                      +{activeOrder.items.length - 3} more items
                    </p>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Subtotal</span>
                    <span className="text-white">
                      ₹{formatPrice(activeOrder.total_price)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Delivery Fee</span>
                    <span className="text-green-400">
                      ₹{formatPrice(activeOrder.delivery_charge)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Tax (GST 5%)</span>
                    <span className="text-white">
                      ₹{formatPrice(activeOrder.gst_amount || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-white/10">
                    <span className="text-lg font-bold text-white">Total</span>
                    <span className="text-2xl font-bold text-orange-500">
                      ₹
                      {formatPrice(
                        activeOrder.final_price || activeOrder.total_price,
                      )}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => downloadInvoice(activeOrder)}
                  className="w-full mt-6 py-3 rounded-xl bg-gray-800 text-white font-bold border border-white/10 hover:bg-white hover:text-gray-900 transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">receipt</span>
                  Download Invoice
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Orders History Section */}
        <div className="mt-8">
          <h3 className="text-xl font-bold text-white mb-4">Order History</h3>

          {/* Status Filters */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6">
            {[
              { id: "all", label: "All", icon: "📦", count: statusCounts.all },
              {
                id: "pending",
                label: "Placed",
                icon: "⏳",
                count: statusCounts.pending + statusCounts.placed,
              },
              {
                id: "confirmed",
                label: "Confirmed",
                icon: "✓",
                count: statusCounts.confirmed,
              },
              {
                id: "preparing",
                label: "Preparing",
                icon: "🍳",
                count: statusCounts.preparing,
              },
              {
                id: "out_for_delivery",
                label: "On Way",
                icon: "🚚",
                count: statusCounts.out_for_delivery,
              },
              {
                id: "delivered",
                label: "Delivered",
                icon: "✅",
                count: statusCounts.delivered,
              },
            ].map((status) => (
              <button
                key={status.id}
                onClick={() => setSelectedStatus(status.id)}
                className={`p-2 rounded-xl text-center transition-all ${
                  selectedStatus === status.id
                    ? "bg-gradient-to-r from-orange-500 to-red-500 shadow-lg shadow-orange-500/30"
                    : "bg-white/5 hover:bg-white/10 border border-white/10"
                }`}
              >
                <div className="text-lg mb-0.5">{status.icon}</div>
                <div
                  className={`text-[10px] font-bold ${selectedStatus === status.id ? "text-white" : "text-gray-400"}`}
                >
                  {status.label}
                </div>
                <div
                  className={`text-[9px] ${selectedStatus === status.id ? "text-white/80" : "text-gray-500"}`}
                >
                  {status.count}
                </div>
              </button>
            ))}
          </div>

          {/* Orders List */}
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
              <div className="text-5xl mb-3">🛒</div>
              <p className="text-gray-400">No orders found</p>
              <Link to="/">
                <button className="mt-4 px-5 py-2 bg-orange-500 text-white rounded-full text-sm font-bold">
                  Start Shopping
                </button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => {
                const statusInfo = getStatusInfo(order.status);
                const orderDate = new Date(order.created_at).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  },
                );
                const alreadyReviewed = hasReview(order.id);

                return (
                  <div
                    key={order.id}
                    onClick={() => setTrackingOrder(order)}
                    className={`p-4 rounded-xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-all cursor-pointer ${
                      trackingOrder?.id === order.id
                        ? "ring-1 ring-orange-500"
                        : ""
                    }`}
                  >
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-2 rounded-full ${statusInfo.color.replace("text-", "bg-")}`}
                        />
                        <div>
                          <p className="text-white font-semibold text-sm">
                            #{order.order_id || order.id}
                          </p>
                          <p className="text-gray-500 text-xs">{orderDate}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusInfo.bg} ${statusInfo.color}`}
                        >
                          {statusInfo.label}
                        </span>
                        <p className="text-orange-400 font-bold text-sm">
                          ₹{formatPrice(order.final_price || order.total_price)}
                        </p>
                        <span className="text-xs text-gray-500">
                          Delivery: ₹{formatPrice(order.delivery_charge)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewTracking(order);
                          }}
                          className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs flex items-center gap-1 hover:bg-blue-500/30 transition"
                        >
                          <span className="material-symbols-outlined text-sm">
                            location_on
                          </span>
                          Track
                        </button>
                        {order.status === "delivered" && !alreadyReviewed && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(order);
                              setShowReviewModal(true);
                            }}
                            className="px-2 py-1 bg-orange-500/20 text-orange-400 rounded-lg text-xs flex items-center gap-1 hover:bg-orange-500/30 transition"
                          >
                            <span className="material-symbols-outlined text-sm">
                              star
                            </span>
                            Review
                          </button>
                        )}
                        {order.status === "delivered" && alreadyReviewed && (
                          <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">
                              check_circle
                            </span>
                            Reviewed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Live Tracking Modal */}
      <AnimatePresence>
        {showTrackingModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-3xl max-w-2xl w-full p-6 border border-orange-500/30 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-orange-500">
                    delivery_tracking
                  </span>
                  Live Tracking
                </h3>
                <button
                  onClick={() => {
                    setShowTrackingModal(false);
                    setTrackingData(null);
                    if (trackingInterval.current)
                      clearInterval(trackingInterval.current);
                  }}
                  className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600 transition"
                >
                  <span className="material-symbols-outlined text-white text-sm">
                    close
                  </span>
                </button>
              </div>

              {/* Order Info */}
              <div className="bg-gray-700/50 rounded-xl p-4 mb-4">
                <p className="text-white font-semibold">
                  Order #{selectedOrder.order_id || selectedOrder.id}
                </p>
                <p className="text-gray-400 text-sm">
                  Status: {getStatusInfo(selectedOrder.status).label}
                </p>
              </div>

              {/* ETA Card */}
              <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-2xl p-5 border border-orange-500/30 mb-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-orange-500/30 flex items-center justify-center">
                    <span className="material-symbols-outlined text-orange-400">
                      schedule
                    </span>
                  </div>
                  <h4 className="text-white font-semibold">
                    Estimated Arrival
                  </h4>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-white">
                    {trackingData?.eta_formatted ||
                      (trackingData?.eta_minutes
                        ? `${trackingData.eta_minutes} min`
                        : "Calculating...")}
                  </p>
                  <p className="text-gray-400 mt-1">
                    {trackingData?.arrival_time || "Loading..."} •{" "}
                    {trackingData?.arrival_date || ""}
                  </p>
                  {trackingData?.distance_km && (
                    <p className="text-gray-500 text-sm mt-2">
                      📍 {trackingData.distance_km} km away
                    </p>
                  )}
                </div>
              </div>

              {/* Delivery Partner Info */}
              {trackingData?.delivery_boy_name && (
                <div className="bg-gray-700/30 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                      <span className="text-xl text-white font-bold">
                        {trackingData.delivery_boy_name?.charAt(0) || "D"}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-semibold">
                        {trackingData.delivery_boy_name}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {trackingData.delivery_boy_phone}
                      </p>
                    </div>
                    <button className="px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium">
                      Contact
                    </button>
                  </div>
                </div>
              )}

              {/* Map Location Button */}
              {trackingData?.distance_km && (
                <div className="bg-gray-700/30 rounded-xl p-4 mb-4">
                  <button
                    onClick={() => {
                      if (
                        trackingData?.delivery_boy_lat &&
                        trackingData?.delivery_boy_lng
                      ) {
                        handleOpenMap(
                          trackingData.delivery_boy_lat,
                          trackingData.delivery_boy_lng,
                        );
                      } else {
                        alert("Live location not available yet");
                      }
                    }}
                    className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined">map</span>
                    View on Map
                  </button>
                </div>
              )}

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Order Placed</span>
                  <span>Preparing</span>
                  <span>Out for Delivery</span>
                  <span>Delivered</span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${getStatusInfo(selectedOrder.status).progress}%`,
                    }}
                  />
                </div>
              </div>

              {/* Auto Refresh Toggle */}
              <div className="flex justify-between items-center pt-3 border-t border-gray-700">
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className="text-sm text-gray-400 hover:text-orange-400 transition flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">
                    refresh
                  </span>
                  Auto-refresh {autoRefresh ? "ON" : "OFF"}
                </button>
                <button
                  onClick={async () => {
                    clearCache();
                    const result = await fetchOrderETA(selectedOrder.id);
                    if (result.success) setTrackingData(result.data);
                  }}
                  className="text-sm text-orange-400 hover:underline"
                >
                  Refresh Now
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-3xl max-w-md w-full p-6 border border-orange-500/30 shadow-2xl"
            >
              {reviewSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 mx-auto bg-green-500 rounded-full flex items-center justify-center mb-5 shadow-lg shadow-green-500/30">
                    <span className="material-symbols-outlined text-4xl text-white">
                      check
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    Thank You!
                  </h3>
                  <p className="text-gray-400">
                    Your review has been submitted successfully!
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-orange-500">
                        rate_review
                      </span>
                      Rate Your Order
                    </h3>
                    <button
                      onClick={() => setShowReviewModal(false)}
                      className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600 transition"
                    >
                      <span className="material-symbols-outlined text-white text-sm">
                        close
                      </span>
                    </button>
                  </div>

                  <div className="bg-gray-700/50 rounded-xl p-3 mb-4">
                    <p className="text-gray-300 text-sm">
                      Order #{selectedOrder.order_id || selectedOrder.id}
                    </p>
                    <p className="text-gray-400 text-xs">
                      {selectedOrder.items?.length || 0} items • ₹
                      {formatPrice(
                        selectedOrder.final_price || selectedOrder.total_price,
                      )}
                    </p>
                  </div>

                  <div className="text-center mb-6">
                    <p className="text-gray-400 text-sm mb-3">
                      How was your experience?
                    </p>
                    <div className="flex gap-2 justify-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoveredRating(star)}
                          onMouseLeave={() => setHoveredRating(0)}
                          className="text-5xl transition-all duration-200 hover:scale-110"
                        >
                          <span
                            className={
                              (hoveredRating || rating) >= star
                                ? "text-yellow-500"
                                : "text-gray-600"
                            }
                          >
                            ★
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Share your experience with this order (optional)..."
                    className="w-full p-3 rounded-xl bg-gray-700 text-white placeholder-gray-400 border border-gray-600 focus:border-orange-500 outline-none resize-none"
                    rows="4"
                  />

                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={() => setShowReviewModal(false)}
                      className="flex-1 py-3 rounded-full bg-gray-700 text-white font-medium hover:bg-gray-600 transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitReview}
                      className="flex-1 py-3 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium hover:shadow-lg transition"
                    >
                      Submit Review
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default OrdersPage;
