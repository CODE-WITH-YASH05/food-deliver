import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaMotorcycle,
  FaCheckCircle,
  FaClock,
  FaMapMarkerAlt,
  FaPhone,
  FaUser,
  FaStar,
  FaRupeeSign,
  FaBox,
  FaHistory,
  FaWallet,
  FaBell,
  FaToggleOn,
  FaToggleOff,
  FaDirections,
  FaCheck,
} from "react-icons/fa";

const DeliveryDashboard = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [deliveryStats] = useState({
    todayDeliveries: 8,
    totalEarnings: 1240,
    rating: 4.8,
    completedOrders: 156,
  });

  // Mock data for assigned orders
  const [assignedOrders, setAssignedOrders] = useState([
    {
      id: 101,
      customer: "Rahul Sharma",
      address: "Sector 62, Noida, Near HCL Hospital",
      phone: "+91 98765 43210",
      items: [
        { name: "Whopper Burger", quantity: 2, price: 249 },
        { name: "French Fries", quantity: 1, price: 99 },
        { name: "Coke", quantity: 2, price: 49 },
      ],
      total: 695,
      restaurant: "Burger King",
      restaurantAddress: "Sector 63, Noida",
      distance: "2.5 km",
      status: "assigned",
      time: "10:30 AM",
      estimatedTime: "15 min",
      priority: "high",
    },
    {
      id: 102,
      customer: "Priya Singh",
      address: "Sector 61, Noida, A Block",
      phone: "+91 98765 43211",
      items: [
        { name: "Margherita Pizza", quantity: 1, price: 399 },
        { name: "Garlic Bread", quantity: 1, price: 149 },
      ],
      total: 548,
      restaurant: "Pizza Hut",
      restaurantAddress: "Sector 62, Noida",
      distance: "1.8 km",
      status: "picked",
      time: "10:45 AM",
      estimatedTime: "10 min",
      priority: "medium",
    },
    {
      id: 103,
      customer: "Amit Kumar",
      address: "Sector 60, Noida, C Block",
      phone: "+91 98765 43212",
      items: [
        { name: "Chicken Bucket", quantity: 1, price: 549 },
        { name: "Pepsi", quantity: 2, price: 60 },
      ],
      total: 609,
      restaurant: "KFC",
      restaurantAddress: "Sector 62, Noida",
      distance: "3.2 km",
      status: "assigned",
      time: "11:00 AM",
      estimatedTime: "20 min",
      priority: "low",
    },
  ]);

  const [deliveryHistory] = useState([
    {
      id: 201,
      customer: "Rajesh",
      amount: 450,
      time: "1 hour ago",
      status: "delivered",
    },
    {
      id: 202,
      customer: "Neha",
      amount: 380,
      time: "2 hours ago",
      status: "delivered",
    },
    {
      id: 203,
      customer: "Vikram",
      amount: 520,
      time: "3 hours ago",
      status: "delivered",
    },
  ]);

  useEffect(() => {
    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      });
    }
  }, []);

  const updateOrderStatus = (orderId, newStatus) => {
    setAssignedOrders((orders) =>
      orders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order,
      ),
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "assigned":
        return "bg-blue-500";
      case "picked":
        return "bg-yellow-500";
      case "delivered":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "high":
        return (
          <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full">
            High Priority
          </span>
        );
      case "medium":
        return (
          <span className="bg-yellow-100 text-yellow-600 text-xs px-2 py-1 rounded-full">
            Medium
          </span>
        );
      case "low":
        return (
          <span className="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full">
            Low
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50 pb-10">
      <div className="container mx-auto px-4">
        {/* Header with Online Status */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              <span className="gradient-text">Delivery Dashboard</span>
            </h1>
            <p className="text-gray-600">
              Welcome back, Rahul! Ready for deliveries?
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOnline(!isOnline)}
            className={`mt-4 md:mt-0 flex items-center space-x-3 px-6 py-3 rounded-xl font-medium transition-all ${
              isOnline
                ? "bg-green-500 text-white hover:bg-green-600"
                : "bg-gray-300 text-gray-600 hover:bg-gray-400"
            }`}
          >
            {isOnline ? (
              <FaToggleOn className="text-2xl" />
            ) : (
              <FaToggleOff className="text-2xl" />
            )}
            <span>{isOnline ? "Online" : "Offline"}</span>
          </motion.button>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            {
              icon: <FaMotorcycle />,
              label: "Today",
              value: deliveryStats.todayDeliveries,
              color: "from-orange-500 to-red-500",
            },
            {
              icon: <FaWallet />,
              label: "Earnings",
              value: `₹${deliveryStats.totalEarnings}`,
              color: "from-green-500 to-teal-500",
            },
            {
              icon: <FaStar />,
              label: "Rating",
              value: deliveryStats.rating,
              color: "from-yellow-500 to-orange-500",
            },
            {
              icon: <FaCheckCircle />,
              label: "Completed",
              value: deliveryStats.completedOrders,
              color: "from-blue-500 to-purple-500",
            },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className={`bg-gradient-to-br ${stat.color} rounded-2xl shadow-lg p-4 text-white`}
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              <p className="text-sm opacity-90 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Current Location */}
        {currentLocation && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-lg p-4 mb-8 flex items-center space-x-3"
          >
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <FaMapMarkerAlt className="text-green-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Current Location</p>
              <p className="font-medium">Sector 62, Noida (Live)</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="ml-auto bg-blue-500 text-white px-4 py-2 rounded-lg text-sm"
            >
              Update
            </motion.button>
          </motion.div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Assigned Orders */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <FaBox className="mr-2 text-orange-500" />
                Your Deliveries
                {assignedOrders.length > 0 && (
                  <span className="ml-3 bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm">
                    {assignedOrders.length} Active
                  </span>
                )}
              </h2>

              <div className="space-y-4">
                <AnimatePresence>
                  {assignedOrders.map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      className="border rounded-2xl p-4 hover:shadow-xl transition-all cursor-pointer"
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowDetails(true);
                      }}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-bold text-lg">
                              Order #{order.id}
                            </h3>
                            {getPriorityBadge(order.priority)}
                          </div>
                          <p className="text-gray-600 flex items-center">
                            <FaUser className="mr-2 text-gray-400" size={12} />
                            {order.customer}
                          </p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`${getStatusColor(order.status)} text-white px-3 py-1 rounded-full text-xs font-bold`}
                          >
                            {order.status.toUpperCase()}
                          </span>
                          <p className="text-sm text-gray-500 mt-2">
                            {order.time}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-orange-50 p-3 rounded-xl">
                          <p className="text-xs text-gray-500 mb-1">From</p>
                          <p className="font-medium text-sm">
                            {order.restaurant}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.restaurantAddress}
                          </p>
                        </div>
                        <div className="bg-green-50 p-3 rounded-xl">
                          <p className="text-xs text-gray-500 mb-1">To</p>
                          <p className="font-medium text-sm">
                            {order.customer}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.address}
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center text-sm bg-gray-100 px-3 py-1 rounded-full">
                            <FaMapMarkerAlt className="mr-1 text-red-500" />
                            {order.distance}
                          </div>
                          <div className="flex items-center text-sm bg-gray-100 px-3 py-1 rounded-full">
                            <FaClock className="mr-1 text-orange-500" />
                            {order.estimatedTime}
                          </div>
                          <div className="flex items-center text-sm bg-gray-100 px-3 py-1 rounded-full">
                            <FaRupeeSign className="mr-1 text-green-500" />
                            {order.total}
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          {order.status === "assigned" && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                updateOrderStatus(order.id, "picked");
                              }}
                              className="bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-yellow-600"
                            >
                              Pick Up
                            </motion.button>
                          )}
                          {order.status === "picked" && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                updateOrderStatus(order.id, "delivered");
                              }}
                              className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-600"
                            >
                              <FaCheck className="inline mr-1" />
                              Delivered
                            </motion.button>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600"
                          >
                            <FaDirections className="inline mr-1" />
                            Navigate
                          </motion.button>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Assigned</span>
                          <span>Picked Up</span>
                          <span>Delivered</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{
                              width:
                                order.status === "assigned"
                                  ? "33%"
                                  : order.status === "picked"
                                    ? "66%"
                                    : "100%",
                            }}
                            className="h-full bg-gradient-to-r from-blue-500 to-green-500"
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {assignedOrders.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <div className="text-8xl mb-4 animate-float">🛵</div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      No Active Deliveries
                    </h3>
                    <p className="text-gray-600">
                      You're all caught up! Take a break or go online to get
                      orders.
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>

            {/* Delivery History */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-lg p-6 mt-8"
            >
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <FaHistory className="mr-2 text-orange-500" />
                Recent Deliveries
              </h2>

              <div className="space-y-3">
                {deliveryHistory.map((delivery, index) => (
                  <motion.div
                    key={delivery.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                  >
                    <div>
                      <p className="font-medium">Order #{delivery.id}</p>
                      <p className="text-sm text-gray-500">
                        {delivery.customer} • {delivery.time}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="font-bold text-green-600">
                        ₹{delivery.amount}
                      </span>
                      <span className="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full">
                        {delivery.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                className="w-full mt-4 bg-gray-100 text-gray-600 py-3 rounded-xl hover:bg-gray-200 transition"
              >
                View All History
              </motion.button>
            </motion.div>
          </div>

          {/* Right Column - Stats & Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Earning Summary */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-lg p-6 text-white"
            >
              <h3 className="text-xl font-bold mb-4">Today's Earnings</h3>
              <p className="text-4xl font-bold mb-2">
                ₹{deliveryStats.totalEarnings}
              </p>
              <p className="text-white/80 mb-4">+ ₹120 from tips</p>
              <div className="bg-white/20 rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <span>Deliveries</span>
                  <span className="font-bold">
                    {deliveryStats.todayDeliveries}/10
                  </span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${(deliveryStats.todayDeliveries / 10) * 100}%`,
                    }}
                    className="bg-white h-2 rounded-full"
                  />
                </div>
                <p className="text-sm text-white/80 mt-2">
                  2 more deliveries for bonus
                </p>
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    icon: <FaBell />,
                    label: "Notifications",
                    color: "bg-blue-500",
                  },
                  {
                    icon: <FaWallet />,
                    label: "Withdraw",
                    color: "bg-green-500",
                  },
                  {
                    icon: <FaHistory />,
                    label: "History",
                    color: "bg-purple-500",
                  },
                  {
                    icon: <FaUser />,
                    label: "Profile",
                    color: "bg-orange-500",
                  },
                ].map((action, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`${action.color} text-white p-4 rounded-xl flex flex-col items-center`}
                  >
                    <div className="text-2xl mb-2">{action.icon}</div>
                    <span className="text-sm">{action.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Live Map Preview */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-xl font-bold mb-4">Live Traffic</h3>
              <div className="bg-gray-200 h-48 rounded-xl flex items-center justify-center relative overflow-hidden">
                <motion.div
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                  className="absolute"
                >
                  <div className="w-16 h-16 bg-red-500 rounded-full opacity-20"></div>
                </motion.div>
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 2,
                    delay: 0.5,
                    repeat: Infinity,
                  }}
                  className="absolute"
                >
                  <div className="w-12 h-12 bg-orange-500 rounded-full opacity-30"></div>
                </motion.div>
                <div className="relative z-10 text-center">
                  <FaMotorcycle className="text-4xl text-orange-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Your Location</p>
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-4 text-center">
                Traffic is light in your area
              </p>
            </motion.div>

            {/* Performance Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-green-500 to-teal-500 rounded-2xl shadow-lg p-6 text-white"
            >
              <h3 className="text-xl font-bold mb-2">💡 Pro Tip</h3>
              <p className="text-white/90 mb-4">
                Complete 10 deliveries today to earn a ₹200 bonus!
              </p>
              <div className="bg-white/20 rounded-xl p-3">
                <p className="text-sm font-medium">
                  You're in the top 15% of delivery partners this week! 🎉
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {showDetails && selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowDetails(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold">
                    Order #{selectedOrder.id} Details
                  </h2>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                {/* Order Items */}
                <div className="mb-6">
                  <h3 className="font-bold mb-3">Order Items</h3>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center p-2 bg-gray-50 rounded-lg"
                      >
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-bold">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Details */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-orange-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1">Pickup</p>
                    <p className="font-medium">{selectedOrder.restaurant}</p>
                    <p className="text-sm text-gray-500">
                      {selectedOrder.restaurantAddress}
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1">Dropoff</p>
                    <p className="font-medium">{selectedOrder.customer}</p>
                    <p className="text-sm text-gray-500">
                      {selectedOrder.address}
                    </p>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="bg-blue-50 p-4 rounded-xl mb-6">
                  <h3 className="font-bold mb-3">Contact</h3>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <FaPhone className="mr-2 text-blue-500" />
                      <span>{selectedOrder.phone}</span>
                    </div>
                    <button className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm">
                      Call Customer
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  {selectedOrder.status === "assigned" && (
                    <button
                      onClick={() => {
                        updateOrderStatus(selectedOrder.id, "picked");
                        setShowDetails(false);
                      }}
                      className="flex-1 bg-yellow-500 text-white py-3 rounded-xl font-medium hover:bg-yellow-600"
                    >
                      Pick Up Order
                    </button>
                  )}
                  {selectedOrder.status === "picked" && (
                    <button
                      onClick={() => {
                        updateOrderStatus(selectedOrder.id, "delivered");
                        setShowDetails(false);
                      }}
                      className="flex-1 bg-green-500 text-white py-3 rounded-xl font-medium hover:bg-green-600"
                    >
                      Mark as Delivered
                    </button>
                  )}
                  <button
                    onClick={() =>
                      window.open(
                        `https://maps.google.com/?q=${selectedOrder.restaurantAddress}`,
                      )
                    }
                    className="flex-1 bg-blue-500 text-white py-3 rounded-xl font-medium hover:bg-blue-600"
                  >
                    Get Directions
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DeliveryDashboard;
