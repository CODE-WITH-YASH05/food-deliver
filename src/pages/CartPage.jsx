import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "../store/cartStore";
import useOrder from "../../service/users/hook/useOrder";
import useLocation from "../../service/users/hook/useLocation";
import { useETA } from "../../service/users/hook/useETA";

const FALLBACK_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23333'/%3E%3Ccircle cx='50' cy='40' r='15' fill='%23f97316'/%3E%3Cpath d='M30 70 L70 70 L60 55 L40 55 Z' fill='%23f97316'/%3E%3Ctext x='50' y='85' text-anchor='middle' fill='%23999' font-size='10'%3EFood%3C/text%3E%3C/svg%3E";

const CartPage = () => {
  const navigate = useNavigate();
  const {
    items,
    totalAmount,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartCount,
  } = useCartStore();
  const { createOrder, loading: orderLoading } = useOrder();
  const { locations, defaultLocation, fetchLocations, getCurrentLocation } =
    useLocation();
  const {
    deliveryFee: etaDeliveryFee,
    fetchDefaultDeliveryCharge,
    loading: etaLoading,
  } = useETA();

  const [checkoutStep, setCheckoutStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState("cod");
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [setShowAddressModal] = useState(false);
  const [showCurrentLocationModal, setShowCurrentLocationModal] =
    useState(false);
  const [currentLocationData, setCurrentLocationData] = useState(null);

  // Check authentication
  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = localStorage.getItem("token");
        const userStr = localStorage.getItem("user");
        if (token && userStr) {
          const userData = JSON.parse(userStr);
          setIsAuthenticated(true);
          console.log("CartPage - User authenticated:", userData);
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        setIsAuthenticated(false);
      }
    };

    checkAuth();

    // Listen for login events
    window.addEventListener("userLoggedIn", checkAuth);
    window.addEventListener("storage", checkAuth);

    return () => {
      window.removeEventListener("userLoggedIn", checkAuth);
      window.removeEventListener("storage", checkAuth);
    };
  }, []);

  // Fetch user addresses when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchLocations();
    }
  }, [isAuthenticated]);

  // Set default address when locations load
  useEffect(() => {
    if (defaultLocation && !selectedAddress) {
      setSelectedAddress(defaultLocation);
    }
  }, [defaultLocation]);

  // Fetch delivery charge from API when address is selected
  useEffect(() => {
    fetchDefaultDeliveryCharge();
  }, []);

  // Helper function to get image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return FALLBACK_IMG;
    if (imagePath.startsWith("http")) return imagePath;
    if (imagePath.startsWith("data:")) return imagePath;
    if (imagePath.startsWith("/media/")) {
      return `http://127.0.0.1:8000${imagePath}`;
    }
    return `http://127.0.0.1:8000/media/${imagePath}`;
  };

  // Use dynamic delivery charge from admin settings
  const deliveryFee = etaDeliveryFee ?? 0;
  const tax = totalAmount * 0.05; // 5% GST
  const grandTotal = totalAmount + (deliveryFee || 0) + tax;

  const paymentMethods = [
    {
      id: "cod",
      name: "Cash on Delivery",
      icon: "payments",
      description: "Pay when you receive",
    },
    {
      id: "card",
      name: "Credit/Debit Card",
      icon: "credit_card",
      description: "Secure payment",
    },
    {
      id: "upi",
      name: "UPI",
      icon: "qr_code",
      description: "Google Pay, PhonePe, etc.",
    },
    {
      id: "wallet",
      name: "Wallet",
      icon: "wallet",
      description: "Use wallet balance",
    },
  ];

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    if (checkoutStep === 1) {
      setCheckoutStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      processOrder();
    }
  };

  const handleBackToCart = () => {
    setCheckoutStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUseCurrentLocation = async () => {
    try {
      const location = await getCurrentLocation();
      setCurrentLocationData(location);
      setShowCurrentLocationModal(true);
    } catch (err) {
      console.error("Location Error:", err);
      alert(
        "Unable to get your location. Please enable location services and try again.",
      );
    }
  };

  const handleSaveCurrentLocation = () => {
    setShowCurrentLocationModal(false);
    setShowAddressModal(true);
  };

  const processOrder = async () => {
    setIsProcessing(true);

    try {
      // Validate required fields
      if (!selectedAddress) {
        alert("Please select a delivery address");
        setIsProcessing(false);
        return;
      }

      // Prepare order data
      const orderData = {
        location_id: selectedAddress.id,
        payment_method: selectedPayment,
      };

      console.log("Sending Order:", orderData);

      const result = await createOrder(orderData);
      console.log("Order result:", result);

      if (result.success) {
        setOrderPlaced(true);
        setTimeout(() => {
          clearCart();
          navigate("/orders");
        }, 2000);
      } else {
        alert(result.error || "Failed to place order");
      }
    } catch (error) {
      console.error("Checkout Error:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Get location type icon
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

  // Order Success View
  if (orderPlaced) {
    return (
      <main className="pt-28 pb-20 min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md mx-auto px-6"
        >
          <div className="w-24 h-24 mx-auto bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-green-500/30">
            <span className="material-symbols-outlined text-5xl text-white">
              check
            </span>
          </div>
          <h2 className="text-3xl font-bold mb-3 text-white">
            Order Placed Successfully!
          </h2>
          <p className="text-gray-400 mb-6">Thank you for your order!</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/orders">
              <button className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-full shadow-lg hover:shadow-xl transition">
                View Orders
              </button>
            </Link>
            <Link to="/">
              <button className="px-6 py-3 bg-gray-800 text-white font-bold rounded-full shadow-lg hover:shadow-xl transition">
                Continue Shopping
              </button>
            </Link>
          </div>
        </motion.div>
      </main>
    );
  }

  // Empty Cart View
  if (items.length === 0) {
    return (
      <main className="pt-28 pb-20 min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center max-w-md mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="material-symbols-outlined text-6xl text-gray-600 mb-4">
              shopping_cart
            </span>
            <h2 className="text-2xl font-bold mb-2 text-white">
              Your cart is empty
            </h2>
            <p className="text-gray-400 mb-6">
              Add some delicious items to get started
            </p>
            <Link to="/">
              <button className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:shadow-xl transition">
                Browse Menu
              </button>
            </Link>
          </motion.div>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-28 pb-20 bg-gradient-to-br from-gray-900 to-gray-800 min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Your Cart
          </h1>
          <p className="text-gray-400 mt-1">
            {getCartCount()} {getCartCount() === 1 ? "item" : "items"} in your
            cart
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column - Cart Items / Checkout Form */}
          <div className="lg:col-span-7">
            {/* Progress Steps */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between mb-8 px-4 py-3 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10"
            >
              {[
                { step: 1, label: "Review Cart", icon: "shopping_cart" },
                { step: 2, label: "Checkout", icon: "payment" },
              ].map((stepInfo) => (
                <div
                  key={stepInfo.step}
                  className="flex items-center gap-3 flex-1"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                      stepInfo.step === checkoutStep
                        ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
                        : stepInfo.step < checkoutStep
                          ? "bg-green-500 text-white"
                          : "bg-gray-700 text-gray-400"
                    }`}
                  >
                    {stepInfo.step < checkoutStep ? (
                      <span className="material-symbols-outlined text-lg">
                        check
                      </span>
                    ) : (
                      <span className="material-symbols-outlined text-lg">
                        {stepInfo.icon}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p
                      className={`text-sm font-medium ${stepInfo.step === checkoutStep ? "text-white" : "text-gray-500"}`}
                    >
                      {stepInfo.label}
                    </p>
                    {stepInfo.step === 1 && checkoutStep === 2 && (
                      <button
                        onClick={handleBackToCart}
                        className="text-xs text-orange-400 hover:underline mt-1"
                      >
                        Edit Cart
                      </button>
                    )}
                  </div>
                  {stepInfo.step === 1 && (
                    <div className="hidden md:block w-16 h-px bg-white/10 mx-2" />
                  )}
                </div>
              ))}
            </motion.div>

            {/* Step 1: Cart Items */}
            {checkoutStep === 1 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <AnimatePresence>
                  {items.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ delay: index * 0.05 }}
                      className="group relative bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 hover:border-orange-500/30 transition-all duration-300"
                    >
                      <div className="flex gap-4 p-4 md:p-5">
                        {/* Product Image */}
                        <motion.div
                          className="relative w-24 h-24 md:w-28 md:h-28 flex-shrink-0 rounded-xl overflow-hidden shadow-lg bg-gray-800"
                          whileHover={{ scale: 1.05 }}
                        >
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = FALLBACK_IMG;
                            }}
                          />
                        </motion.div>

                        {/* Product Details */}
                        <div className="flex-1">
                          <div className="flex flex-wrap justify-between items-start gap-2">
                            <div className="flex-1">
                              <h3 className="font-bold text-base md:text-lg text-white group-hover:text-orange-400 transition-colors">
                                {item.name}
                              </h3>
                              {item.category && (
                                <p className="text-xs md:text-sm text-gray-400 mt-1">
                                  {item.category}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() =>
                                removeFromCart(item.id, item.restaurantId)
                              }
                              className="text-gray-500 hover:text-red-500 transition-all p-1"
                            >
                              <span className="material-symbols-outlined text-lg">
                                delete_outline
                              </span>
                            </button>
                          </div>

                          {/* Veg/Non-Veg Indicator */}
                          {item.isVeg !== undefined && (
                            <div className="flex items-center gap-1 mt-1">
                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center ${item.isVeg ? "bg-green-500" : "bg-red-500"}`}
                              >
                                <span className="text-white text-[8px]">
                                  {item.isVeg ? "🥬" : "🍖"}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                            {/* Quantity Controls */}
                            <div className="flex items-center gap-2 bg-gray-800 rounded-full px-2 py-1">
                              <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() =>
                                  updateQuantity(
                                    item.id,
                                    item.restaurantId,
                                    item.quantity - 1,
                                  )
                                }
                                className="w-7 h-7 rounded-full hover:bg-gray-700 flex items-center justify-center transition-all"
                              >
                                <span className="material-symbols-outlined text-sm text-white">
                                  remove
                                </span>
                              </motion.button>
                              <span className="text-sm font-bold w-8 text-center text-white">
                                {item.quantity}
                              </span>
                              <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() =>
                                  updateQuantity(
                                    item.id,
                                    item.restaurantId,
                                    item.quantity + 1,
                                  )
                                }
                                className="w-7 h-7 rounded-full hover:bg-gray-700 flex items-center justify-center transition-all"
                              >
                                <span className="material-symbols-outlined text-sm text-white">
                                  add
                                </span>
                              </motion.button>
                            </div>

                            {/* Price */}
                            <div className="text-right">
                              {item.original_price &&
                              item.original_price > item.price ? (
                                <div className="flex flex-col items-end">
                                  <span className="font-bold text-lg md:text-xl text-orange-500">
                                    ₹{(item.price * item.quantity).toFixed(2)}
                                  </span>
                                  <span className="text-xs text-gray-500 line-through">
                                    ₹
                                    {(
                                      item.original_price * item.quantity
                                    ).toFixed(2)}
                                  </span>
                                </div>
                              ) : (
                                <span className="font-bold text-lg md:text-xl text-orange-500">
                                  ₹{(item.price * item.quantity).toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bottom highlight bar */}
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Step 2: Checkout Form */}
            {checkoutStep === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Delivery Address Section */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 md:p-6 border border-white/10">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg flex items-center gap-2 text-white">
                      <span className="material-symbols-outlined text-orange-500">
                        location_on
                      </span>
                      Delivery Address
                    </h3>
                    <Link to="/addresses">
                      <button className="text-orange-400 text-sm font-bold hover:underline flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">
                          edit
                        </span>
                        Manage
                      </button>
                    </Link>
                  </div>

                  {locations.length === 0 ? (
                    <div className="text-center py-8 bg-gray-800/30 rounded-xl">
                      <span className="material-symbols-outlined text-4xl text-gray-600 mb-2">
                        location_off
                      </span>
                      <p className="text-gray-400 text-sm">
                        No saved addresses
                      </p>
                      <button
                        onClick={() => handleUseCurrentLocation()}
                        className="mt-3 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium flex items-center gap-1 mx-auto"
                      >
                        <span className="material-symbols-outlined text-sm">
                          my_location
                        </span>
                        Use Current Location
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {locations.map((addr) => (
                        <label
                          key={addr.id}
                          className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all border-2 ${
                            selectedAddress?.id === addr.id
                              ? "border-orange-500 bg-orange-500/10"
                              : "border-white/10 hover:border-white/20 bg-white/5"
                          }`}
                        >
                          <input
                            type="radio"
                            name="address"
                            value={addr.id}
                            checked={selectedAddress?.id === addr.id}
                            onChange={() => setSelectedAddress(addr)}
                            className="mt-1 w-4 h-4 text-orange-500 focus:ring-orange-500"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="material-symbols-outlined text-orange-500 text-sm">
                                {getLocationIcon(addr.location_type)}
                              </span>
                              <p className="font-semibold text-white">
                                {addr.title || addr.location_type}
                              </p>
                              {addr.is_default && (
                                <span className="text-[10px] bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-400 mt-1">
                              {addr.address}
                            </p>
                            {addr.landmark && (
                              <p className="text-xs text-gray-500 mt-1">
                                Landmark: {addr.landmark}
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                              {addr.phone && <span>📞 {addr.phone}</span>}
                              {addr.pincode && <span>📮 {addr.pincode}</span>}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* Delivery Charge Info - Shows Admin Configured Charges */}
                {selectedAddress && (
                  <div className="bg-blue-500/10 rounded-xl p-4 border border-blue-500/30">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="material-symbols-outlined text-blue-400">
                        local_shipping
                      </span>
                      <h4 className="text-white font-semibold">
                        Delivery Charge
                      </h4>
                    </div>
                    {etaLoading ? (
                      <div className="flex items-center justify-center py-2">
                        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-gray-400 ml-2">
                          Calculating...
                        </span>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-gray-400 text-sm">
                            {etaLoading?.reason || "Based on distance"}
                          </p>
                          {etaLoading?.min_km !== undefined && (
                            <p className="text-gray-500 text-xs mt-1">
                              Slab: {etaLoading.min_km}-{etaLoading.max_km} km
                            </p>
                          )}
                        </div>
                        <p className="text-orange-400 font-bold text-xl">
                          {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Payment Method Section */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 md:p-6 border border-white/10">
                  <h3 className="font-bold text-lg flex items-center gap-2 text-white mb-4">
                    <span className="material-symbols-outlined text-orange-500">
                      payment
                    </span>
                    Payment Method
                  </h3>

                  <div className="space-y-3">
                    {paymentMethods.map((method) => (
                      <label
                        key={method.id}
                        className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all border-2 ${
                          selectedPayment === method.id
                            ? "border-orange-500 bg-orange-500/10"
                            : "border-white/10 hover:border-white/20 bg-white/5"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={selectedPayment === method.id}
                          onChange={() => setSelectedPayment(method.id)}
                          className="w-4 h-4 text-orange-500 focus:ring-orange-500"
                        />
                        <div className="flex-1 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-2xl text-orange-500">
                              {method.icon}
                            </span>
                            <div>
                              <p className="font-semibold text-white">
                                {method.name}
                              </p>
                              <p className="text-xs text-gray-400">
                                {method.description}
                              </p>
                            </div>
                          </div>
                          {method.id === "cod" && (
                            <span className="text-xs text-green-400">
                              ✓ No extra charges
                            </span>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Card Details Form - Only show when card is selected */}
                  {selectedPayment === "card" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-4 pt-4 border-t border-white/10 space-y-3"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">
                            Card Number
                          </label>
                          <input
                            type="text"
                            placeholder="1234 5678 9012 3456"
                            className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-white/10 focus:border-orange-500 outline-none text-white text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-gray-400 mb-1 block">
                              Expiry
                            </label>
                            <input
                              type="text"
                              placeholder="MM/YY"
                              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-white/10 focus:border-orange-500 outline-none text-white text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-400 mb-1 block">
                              CVV
                            </label>
                            <input
                              type="password"
                              placeholder="123"
                              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-white/10 focus:border-orange-500 outline-none text-white text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sticky top-28"
            >
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 md:p-6 border border-white/10">
                <h2 className="text-xl font-bold mb-5 flex items-center gap-2 text-white">
                  <span className="material-symbols-outlined text-orange-500">
                    summarize
                  </span>
                  Order Summary
                </h2>

                {/* Items List */}
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2 mb-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-400">
                        {item.quantity}x{" "}
                        {item.name.length > 25
                          ? item.name.substring(0, 25) + "..."
                          : item.name}
                      </span>
                      <span className="text-white">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="h-px bg-white/10 my-4" />

                {/* Price Breakdown */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Subtotal</span>
                    <span className="text-white">
                      ₹{totalAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Delivery Fee</span>
                    <span
                      className={
                        deliveryFee === 0 ? "text-green-500" : "text-orange-400"
                      }
                    >
                      {deliveryFee === 0
                        ? "FREE"
                        : `₹${Number(deliveryFee).toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Tax (GST 5%)</span>
                    <span className="text-white">
                      ₹{(totalAmount * 0.05).toFixed(2)}
                    </span>
                  </div>
                  <div className="h-px bg-white/10 my-2" />
                  <div className="flex justify-between items-center pt-2">
                    <span className="font-bold text-lg text-white">
                      Total Amount
                    </span>
                    <span className="font-bold text-2xl bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
                      ₹{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Delivery Address Summary */}
                {selectedAddress && checkoutStep === 2 && (
                  <div className="mt-4 p-3 bg-orange-500/10 rounded-xl border border-orange-500/20">
                    <p className="text-xs text-orange-400 font-medium mb-1">
                      Delivering to:
                    </p>
                    <p className="text-white text-sm font-medium">
                      {selectedAddress.title || selectedAddress.location_type}
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                      {selectedAddress.address}
                    </p>
                  </div>
                )}

                {/* Promo Code */}
                <div className="mt-5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Promo code"
                      className="flex-1 px-3 py-2 rounded-lg bg-gray-800 border border-white/10 focus:border-orange-500 outline-none text-white text-sm"
                    />
                    <button className="px-4 py-2 rounded-lg bg-orange-500/20 text-orange-400 font-bold text-sm hover:bg-orange-500/30 transition-all">
                      Apply
                    </button>
                  </div>
                </div>

                {/* Checkout Button */}
                <div className="mt-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCheckout}
                    disabled={isProcessing || orderLoading}
                    className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing || orderLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                      </div>
                    ) : !isAuthenticated ? (
                      <div className="flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined">login</span>
                        Sign in to Checkout
                      </div>
                    ) : checkoutStep === 1 ? (
                      <div className="flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined">
                          shopping_cart
                        </span>
                        Proceed to Checkout
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined">
                          payments
                        </span>
                        Place Order • ₹{grandTotal.toFixed(2)}
                      </div>
                    )}
                  </motion.button>

                  {!isAuthenticated && checkoutStep === 1 && (
                    <p className="text-center text-xs text-gray-500 mt-3">
                      Sign in to complete your purchase and track your order
                    </p>
                  )}

                  {checkoutStep === 2 &&
                    locations.length > 0 &&
                    !selectedAddress && (
                      <p className="text-center text-xs text-red-500 mt-3">
                        Please select a delivery address to continue
                      </p>
                    )}
                </div>

                {/* Secure Payment Badge */}
                <div className="flex items-center justify-center gap-2 mt-4 pt-3 border-t border-white/10">
                  <span className="material-symbols-outlined text-green-500 text-sm">
                    verified
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                    Secure SSL Encrypted Payment
                  </span>
                </div>
              </div>

              {/* Delivery Info Card */}
              <div className="mt-4 bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-orange-500">
                      delivery_dining
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white">
                      Estimated Delivery Time
                    </p>
                    <p className="text-xs text-gray-400">
                      25-35 minutes • Free tracking available
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Current Location Modal */}
      {showCurrentLocationModal && currentLocationData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setShowCurrentLocationModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto bg-blue-500/20 rounded-full flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-3xl text-blue-400">
                  my_location
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">
                Use Current Location?
              </h3>
              <p className="text-gray-400 text-sm mt-2">
                Your current location detected:
              </p>
              <p className="text-white text-sm mt-1">
                Lat: {currentLocationData.latitude?.toFixed(6)}
                <br />
                Lng: {currentLocationData.longitude?.toFixed(6)}
              </p>
              <p className="text-gray-500 text-xs mt-2">
                You can save this as a new address
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSaveCurrentLocation}
                className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
              >
                Save as Address
              </button>
              <button
                onClick={() => setShowCurrentLocationModal(false)}
                className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 transition"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  );
};

export default CartPage;
