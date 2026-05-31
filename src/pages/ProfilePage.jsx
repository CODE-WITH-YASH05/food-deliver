import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useUser } from "../../service/users/hook/useUser";
import { useOrder } from "../../service/users/hook/useOrder";
import { useLocation } from "../../service/users/hook/useLocation";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useUser();
  const { orders, fetchOrders } = useOrder();
  const {
    locations,
    addLocation,
    updateLocation,
    deleteLocation,
    setAsDefault,
    fetchLocations,
    getCurrentLocation,
  } = useLocation();

  const [userOrders, setUserOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    email: "",
  });
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [setShowPaymentModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  // Refs to prevent infinite loops
  const hasInitialized = useRef(false);
  const hasProcessedOrders = useRef(false);
  const hasFetchedAddresses = useRef(false);
  const prevOrdersLength = useRef(0);
  const prevUserId = useRef(null);

  const [addressForm, setAddressForm] = useState({
    title: "",
    full_name: "",
    phone: "",
    location_type: "home",
    address: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    latitude: 0,
    longitude: 0,
    delivery_note: "",
    is_default: false,
  });

  const [paymentMethods, setPaymentMethods] = useState([
    {
      id: 1,
      type: "card",
      last4: "8829",
      brand: "Mastercard",
      expiry: "12/26",
      isDefault: true,
    },
    { id: 2, type: "upi", upiId: "user@okhdfcbank", isDefault: false },
  ]);

  // Update date/time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Set edit form when user changes
  useEffect(() => {
    if (user) {
      setEditForm({
        name: user.name || "",
        phone: user.phone || "",
        email: user.email || "",
      });
    }
  }, [user]);

  // Fetch initial data only once
  useEffect(() => {
    if (!hasInitialized.current && user) {
      hasInitialized.current = true;
      fetchOrders();
    }
  }, [user, fetchOrders]);

  // Fetch addresses only once
  useEffect(() => {
    if (user && !hasFetchedAddresses.current) {
      hasFetchedAddresses.current = true;
      fetchLocations();
    }
  }, [user, fetchLocations]);

  // Process user orders - FIXED: No dependency on getUserOrders
  useEffect(() => {
    const currentUserId = user?.id;
    const currentOrdersLength = orders.length;

    // Only process if orders changed or user changed
    if (
      currentOrdersLength !== prevOrdersLength.current ||
      currentUserId !== prevUserId.current
    ) {
      prevOrdersLength.current = currentOrdersLength;
      prevUserId.current = currentUserId;

      if (orders.length > 0 && user?.id && !hasProcessedOrders.current) {
        hasProcessedOrders.current = true;
        // Filter orders manually instead of using getUserOrders to avoid dependency
        const filtered = orders.filter((order) => {
          const orderUserId =
            order.user_id !== undefined
              ? String(order.user_id)
              : order.user?.id !== undefined
                ? String(order.user?.id)
                : null;
          return String(orderUserId) === String(user.id);
        });
        setUserOrders(filtered);
      } else if (orders.length === 0 && user?.id) {
        // Reset if orders become empty
        setUserOrders([]);
        hasProcessedOrders.current = false;
      }
    }
  }, [orders, user?.id]);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const result = await updateProfile(editForm);
    if (result.success) {
      setIsEditing(false);
      alert("Profile updated successfully!");
    } else {
      alert(result.error || "Failed to update profile");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!addressForm.address) {
      alert("Please enter address");
      return;
    }

    let result;
    if (editingAddress) {
      result = await updateLocation(editingAddress.id, addressForm);
    } else {
      result = await addLocation(addressForm);
    }

    if (result.success) {
      setShowAddressModal(false);
      setEditingAddress(null);
      setAddressForm({
        title: "",
        full_name: "",
        phone: "",
        location_type: "home",
        address: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
        latitude: 0,
        longitude: 0,
        delivery_note: "",
        is_default: false,
      });
      alert(editingAddress ? "Address updated!" : "Address added!");
    } else {
      alert(result.error || "Operation failed");
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setAddressForm({
      title: address.title || "",
      full_name: address.full_name || "",
      phone: address.phone || "",
      location_type: address.location_type || "home",
      address: address.address || "",
      landmark: address.landmark || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      latitude: address.latitude || 0,
      longitude: address.longitude || 0,
      delivery_note: address.delivery_note || "",
      is_default: address.is_default || false,
    });
    setShowAddressModal(true);
  };

  const handleDeleteAddress = async (id, title) => {
    if (window.confirm(`Delete "${title}" address?`)) {
      const result = await deleteLocation(id);
      if (result.success) {
        alert("Address deleted!");
      } else {
        alert(result.error || "Failed to delete");
      }
    }
  };

  const handleSetDefaultAddress = async (id) => {
    const result = await setAsDefault(id);
    if (result.success) {
      alert("Default address updated!");
    } else {
      alert(result.error || "Failed to set default");
    }
  };

  const handleUseCurrentLocation = async () => {
    try {
      const location = await getCurrentLocation();
      setAddressForm({
        ...addressForm,
        latitude: location.latitude,
        longitude: location.longitude,
        address: "Current Location",
        title: "My Location",
      });
      setShowAddressModal(true);
    } catch (err) {
      console.error("Location Error:", err);
      alert("Unable to get your location. Please enable location services.");
    }
  };

  const handleSetDefaultPayment = (id) => {
    setPaymentMethods((methods) =>
      methods.map((method) => ({
        ...method,
        isDefault: method.id === id,
      })),
    );
  };

  const handleDeletePayment = (id) => {
    if (window.confirm("Remove this payment method?")) {
      setPaymentMethods((methods) => methods.filter((m) => m.id !== id));
    }
  };

  const formatDateTime = (date) => {
    return {
      date: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      weekday: date.toLocaleDateString("en-IN", { weekday: "long" }),
    };
  };

  const dateTime = formatDateTime(currentDateTime);

  // Calculate stats
  const totalOrders = userOrders.length;
  const deliveredOrders = userOrders.filter(
    (o) => o.status === "delivered",
  ).length;
  const totalSpent = userOrders.reduce(
    (sum, o) =>
      sum + parseFloat(o.final_price || o.total_price || o.total || 0),
    0,
  );
  const loyaltyPoints = Math.floor(totalSpent / 10);
  const pendingOrders = userOrders.filter(
    (o) =>
      o.status === "pending" ||
      o.status === "placed" ||
      o.status === "confirmed",
  ).length;

  const getStatusColor = (status) => {
    const colors = {
      delivered: "bg-green-500/20 text-green-400",
      pending: "bg-yellow-500/20 text-yellow-400",
      placed: "bg-blue-500/20 text-blue-400",
      confirmed: "bg-purple-500/20 text-purple-400",
      preparing: "bg-orange-500/20 text-orange-400",
      out_for_delivery: "bg-red-500/20 text-red-400",
      cancelled: "bg-gray-500/20 text-gray-400",
    };
    return colors[status] || "bg-gray-500/20 text-gray-400";
  };

  const getLocationIcon = (type) => {
    switch (type) {
      case "home":
        return "home";
      case "office":
        return "business";
      case "college":
        return "school";
      default:
        return "place";
    }
  };

  const locationTypes = [
    { value: "home", label: "🏠 Home", icon: "home" },
    { value: "office", label: "💼 Office", icon: "business" },
    { value: "college", label: "🎓 College", icon: "school" },
    { value: "other", label: "📍 Other", icon: "place" },
  ];

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center">
          <div className="text-7xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-2">Please Login</h2>
          <p className="text-gray-400 mb-6">
            You need to be logged in to view your profile
          </p>
          <Link to="/login">
            <button className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full font-bold shadow-lg hover:shadow-xl transition">
              Go to Login
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="pt-24 pb-20 min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        {/* Today's Date & Time Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/10"
        >
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-orange-500">
                  calendar_today
                </span>
              </div>
              <div>
                <p className="text-white font-semibold">{dateTime.date}</p>
                <p className="text-gray-400 text-sm">{dateTime.weekday}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-blue-400">
                  schedule
                </span>
              </div>
              <div>
                <p className="text-white font-semibold">{dateTime.time}</p>
                <p className="text-gray-400 text-sm">IST</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-green-400">
                  wifi
                </span>
              </div>
              <div>
                <p className="text-white font-semibold">Online</p>
                <p className="text-gray-400 text-sm">Last active now</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          {/* Left Column - Profile & Navigation */}
          <div className="lg:col-span-4 space-y-6">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
            >
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <div className="w-28 h-28 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center shadow-lg">
                    <span className="text-5xl text-white font-bold">
                      {user.name?.charAt(0)?.toUpperCase() ||
                        user.phone?.charAt(0) ||
                        "U"}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gray-700 border-2 border-gray-900 flex items-center justify-center hover:bg-orange-500 transition"
                  >
                    <span className="material-symbols-outlined text-sm text-white">
                      edit
                    </span>
                  </button>
                </div>
                <h2 className="text-xl font-bold text-white mt-4">
                  {user.name || "User"}
                </h2>
                <p className="text-orange-400 text-sm">
                  {user.phone || "No phone"}
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  {user.email || "No email"}
                </p>

                <div className="flex gap-3 mt-4">
                  <span className="px-3 py-1 bg-orange-500/20 rounded-full text-xs text-orange-400">
                    {user.user_type || "Customer"}
                  </span>
                  <span className="px-3 py-1 bg-green-500/20 rounded-full text-xs text-green-400">
                    Verified
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/10">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{totalOrders}</p>
                  <p className="text-xs text-gray-400">Total Orders</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-400">
                    {loyaltyPoints}
                  </p>
                  <p className="text-xs text-gray-400">Points</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-400">
                    ₹{totalSpent.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">Spent</p>
                </div>
              </div>
            </motion.div>

            {/* Navigation */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10"
            >
              <nav className="space-y-1">
                {[
                  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
                  {
                    id: "orders",
                    label: "My Orders",
                    icon: "receipt_long",
                    badge: pendingOrders,
                  },
                  {
                    id: "addresses",
                    label: "Saved Addresses",
                    icon: "location_on",
                    badge: locations?.length,
                  },
                  {
                    id: "payments",
                    label: "Payment Methods",
                    icon: "payments",
                    badge: paymentMethods.length,
                  },
                  { id: "settings", label: "Settings", icon: "settings" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                      activeTab === item.id
                        ? "bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-500 border-l-2 border-orange-500"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-lg">
                        {item.icon}
                      </span>
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    {item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs ${
                          activeTab === item.id
                            ? "bg-orange-500/30 text-orange-400"
                            : "bg-gray-700 text-gray-400"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </motion.div>

            {/* Support & Logout */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10"
            >
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-all mb-2">
                <span className="material-symbols-outlined text-lg">
                  help_outline
                </span>
                <span className="text-sm font-medium">Support Center</span>
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
              >
                <span className="material-symbols-outlined text-lg">
                  logout
                </span>
                <span className="text-sm font-medium">Logout</span>
              </button>
            </motion.div>
          </div>

          {/* Right Column - Content */}
          <div className="lg:col-span-8">
            {/* Dashboard Tab */}
            {activeTab === "dashboard" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Welcome Banner */}
                <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-2xl p-6 border border-orange-500/20">
                  <h3 className="text-xl font-bold text-white mb-2">
                    Welcome back, {user.name?.split(" ")[0] || "User"}! 👋
                  </h3>
                  <p className="text-gray-300 text-sm">
                    You've ordered {totalOrders} times and saved ₹
                    {totalSpent.toLocaleString()} with us. You're{" "}
                    {5000 - loyaltyPoints} points away from Titanium tier!
                  </p>
                  <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-1/2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"></div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center mx-auto mb-2">
                      <span className="material-symbols-outlined text-orange-500">
                        shopping_bag
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {deliveredOrders}
                    </p>
                    <p className="text-xs text-gray-400">Orders Delivered</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-2">
                      <span className="material-symbols-outlined text-green-400">
                        star
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {Math.floor(loyaltyPoints / 100)}
                    </p>
                    <p className="text-xs text-gray-400">Reviews Written</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center mx-auto mb-2">
                      <span className="material-symbols-outlined text-purple-400">
                        local_offer
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {Math.floor(totalOrders / 5)}
                    </p>
                    <p className="text-xs text-gray-400">Coupons Used</p>
                  </div>
                </div>

                {/* Recent Orders Preview */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-white font-semibold">Recent Orders</h4>
                    <button
                      onClick={() => setActiveTab("orders")}
                      className="text-xs text-orange-400 hover:underline flex items-center gap-1"
                    >
                      View All{" "}
                      <span className="material-symbols-outlined text-xs">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {userOrders.slice(0, 3).map((order) => (
                      <div
                        key={order.id}
                        onClick={() => navigate(`/order/${order.id}`)}
                        className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl cursor-pointer hover:bg-gray-700/50 transition"
                      >
                        <div>
                          <p className="text-white text-sm font-medium">
                            #{order.order_id || `ORD${order.id}`}
                          </p>
                          <p className="text-gray-400 text-xs">
                            {order.created_at
                              ? new Date(order.created_at).toLocaleDateString()
                              : "N/A"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-orange-400 font-bold">
                            ₹
                            {parseFloat(
                              order.final_price || order.total_price || 0,
                            ).toFixed(2)}
                          </p>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(order.status)}`}
                          >
                            {order.status?.toUpperCase() || "PENDING"}
                          </span>
                        </div>
                      </div>
                    ))}
                    {userOrders.length === 0 && (
                      <div className="text-center py-6">
                        <p className="text-gray-400">No orders yet</p>
                        <Link to="/">
                          <button className="mt-2 text-sm text-orange-400">
                            Start Shopping →
                          </button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Orders Tab */}
            {activeTab === "orders" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10"
              >
                <h3 className="text-lg font-bold text-white mb-4">My Orders</h3>
                {userOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <span className="material-symbols-outlined text-6xl text-gray-600 mb-3">
                      receipt_long
                    </span>
                    <p className="text-gray-400">No orders yet</p>
                    <Link to="/">
                      <button className="mt-3 px-5 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full text-sm font-medium shadow-lg">
                        Start Shopping
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userOrders.map((order) => (
                      <div
                        key={order.id}
                        onClick={() => navigate(`/order/${order.id}`)}
                        className="p-4 bg-gray-800/50 rounded-xl cursor-pointer hover:bg-gray-700/50 transition-all hover:scale-[1.02]"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-white font-medium">
                              #{order.order_id || `ORD${order.id}`}
                            </p>
                            <p className="text-gray-400 text-xs">
                              {order.created_at
                                ? new Date(
                                    order.created_at,
                                  ).toLocaleDateString()
                                : "N/A"}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
                          >
                            {order.status?.toUpperCase() || "PENDING"}
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-700">
                          <p className="text-orange-400 font-bold">
                            ₹
                            {parseFloat(
                              order.final_price || order.total_price || 0,
                            ).toFixed(2)}
                          </p>
                          <button className="text-xs text-orange-400 hover:underline flex items-center gap-1">
                            View Details{" "}
                            <span className="material-symbols-outlined text-xs">
                              arrow_forward
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Addresses Tab */}
            {activeTab === "addresses" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-white">
                    Saved Addresses
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={handleUseCurrentLocation}
                      className="px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-500/30 transition"
                    >
                      <span className="material-symbols-outlined text-sm align-middle">
                        my_location
                      </span>
                      Current Location
                    </button>
                    <button
                      onClick={() => {
                        setEditingAddress(null);
                        setAddressForm({
                          title: "",
                          full_name: "",
                          phone: "",
                          location_type: "home",
                          address: "",
                          landmark: "",
                          city: "",
                          state: "",
                          pincode: "",
                          latitude: 0,
                          longitude: 0,
                          delivery_note: "",
                          is_default: locations?.length === 0,
                        });
                        setShowAddressModal(true);
                      }}
                      className="px-3 py-1.5 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition"
                    >
                      + Add New
                    </button>
                  </div>
                </div>

                {locations?.length === 0 ? (
                  <div className="text-center py-12">
                    <span className="material-symbols-outlined text-5xl text-gray-600 mb-3">
                      location_off
                    </span>
                    <p className="text-gray-400">No addresses saved</p>
                    <p className="text-gray-500 text-sm mt-1">
                      Click "Add New" to save your first address
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {locations.map((address) => (
                      <div
                        key={address.id}
                        className={`p-4 rounded-xl transition ${
                          address.is_default
                            ? "bg-orange-500/10 border border-orange-500/30"
                            : "bg-gray-800/50"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-3">
                            <span className="material-symbols-outlined text-orange-400">
                              {getLocationIcon(address.location_type)}
                            </span>
                            <div>
                              <p className="text-white font-medium">
                                {address.title || address.location_type}
                                {address.is_default && (
                                  <span className="ml-2 text-[10px] bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full">
                                    Default
                                  </span>
                                )}
                              </p>
                              {address.full_name && (
                                <p className="text-gray-300 text-sm">
                                  {address.full_name}
                                </p>
                              )}
                              <p className="text-gray-400 text-sm mt-1">
                                {address.address}
                              </p>
                              {address.landmark && (
                                <p className="text-gray-500 text-xs mt-1">
                                  Landmark: {address.landmark}
                                </p>
                              )}
                              {(address.city || address.pincode) && (
                                <p className="text-gray-500 text-xs">
                                  {address.city} {address.pincode}
                                </p>
                              )}
                              {address.phone && (
                                <p className="text-gray-500 text-xs mt-1">
                                  📞 {address.phone}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditAddress(address)}
                              className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition"
                            >
                              <span className="material-symbols-outlined text-sm">
                                edit
                              </span>
                            </button>
                            <button
                              onClick={() =>
                                handleDeleteAddress(address.id, address.title)
                              }
                              className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition"
                            >
                              <span className="material-symbols-outlined text-sm">
                                delete
                              </span>
                            </button>
                          </div>
                        </div>
                        {!address.is_default && (
                          <button
                            onClick={() => handleSetDefaultAddress(address.id)}
                            className="mt-3 text-xs text-orange-400 hover:underline flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-xs">
                              star
                            </span>
                            Set as Default
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Payments Tab */}
            {activeTab === "payments" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-white">
                    Payment Methods
                  </h3>
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="px-3 py-1.5 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition"
                  >
                    + Add New
                  </button>
                </div>
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`p-4 rounded-xl ${
                        method.isDefault
                          ? "bg-orange-500/10 border border-orange-500/30"
                          : "bg-gray-800/50"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                            <span className="material-symbols-outlined text-white">
                              {method.type === "card"
                                ? "credit_card"
                                : "qr_code"}
                            </span>
                          </div>
                          <div>
                            {method.type === "card" ? (
                              <p className="text-white font-medium">
                                {method.brand} •••• {method.last4}
                              </p>
                            ) : (
                              <p className="text-white font-medium">
                                UPI ID: {method.upiId}
                              </p>
                            )}
                            {method.expiry && (
                              <p className="text-gray-400 text-xs">
                                Expires {method.expiry}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {!method.isDefault && (
                            <button
                              onClick={() => handleSetDefaultPayment(method.id)}
                              className="text-xs text-blue-400 hover:underline"
                            >
                              Set Default
                            </button>
                          )}
                          <button
                            onClick={() => handleDeletePayment(method.id)}
                            className="text-xs text-red-400 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      {method.isDefault && (
                        <span className="inline-block mt-2 text-[10px] bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full">
                          Default Payment
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10"
              >
                <h3 className="text-lg font-bold text-white mb-4">Settings</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <div>
                      <p className="text-white font-medium">
                        Email Notifications
                      </p>
                      <p className="text-gray-400 text-xs">
                        Receive order updates and offers
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        defaultChecked
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <div>
                      <p className="text-white font-medium">SMS Alerts</p>
                      <p className="text-gray-400 text-xs">
                        Get delivery updates via SMS
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        defaultChecked
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl cursor-pointer hover:bg-gray-700/50 transition">
                    <div>
                      <p className="text-white font-medium">Language</p>
                      <p className="text-gray-400 text-xs">English (US)</p>
                    </div>
                    <span className="material-symbols-outlined text-gray-400">
                      chevron_right
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl max-w-md w-full p-6 border border-orange-500/30"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">Edit Profile</h3>
              <button
                onClick={() => setIsEditing(false)}
                className="text-gray-400 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-2 rounded-full bg-gray-700 text-white font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add/Edit Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-800 pb-2">
              <h3 className="text-xl font-bold text-white">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </h3>
              <button
                onClick={() => setShowAddressModal(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAddress} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={addressForm.title}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, title: e.target.value })
                    }
                    placeholder="e.g., Home, Office"
                    className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Location Type
                  </label>
                  <select
                    value={addressForm.location_type}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        location_type: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  >
                    {locationTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={addressForm.full_name}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        full_name: e.target.value,
                      })
                    }
                    placeholder="Receiver's name"
                    className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, phone: e.target.value })
                    }
                    placeholder="Contact number"
                    className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Address *
                </label>
                <textarea
                  value={addressForm.address}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, address: e.target.value })
                  }
                  placeholder="Street, area, colony"
                  className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  rows="2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Landmark
                </label>
                <input
                  type="text"
                  value={addressForm.landmark}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, landmark: e.target.value })
                  }
                  placeholder="Nearby landmark"
                  className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, city: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={addressForm.pincode}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        pincode: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Delivery Note (Optional)
                </label>
                <textarea
                  value={addressForm.delivery_note}
                  onChange={(e) =>
                    setAddressForm({
                      ...addressForm,
                      delivery_note: e.target.value,
                    })
                  }
                  placeholder="Gate code, floor number, etc."
                  className="w-full px-3 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  rows="1"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={addressForm.is_default}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        is_default: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-orange-500 rounded"
                  />
                  <span className="text-sm text-gray-400">
                    Set as default address
                  </span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
                >
                  {editingAddress ? "Update Address" : "Save Address"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </main>
  );
};

export default ProfilePage;
