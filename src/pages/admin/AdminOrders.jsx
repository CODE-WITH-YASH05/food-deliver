import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import { useAdminOrder } from "../../../service/admin/hook/useAdminOrder";
import { useAdminRestaurant } from "../../../service/admin/hook/useAdminRestaurant";
import { useAdminFood } from "../../../service/admin/hook/useAdminFood";

const statusOptions = [
  {
    value: "pending",
    label: "Pending",
    color: "bg-yellow-500/20 text-yellow-400",
    icon: "schedule",
  },
  {
    value: "placed",
    label: "Placed",
    color: "bg-yellow-500/20 text-yellow-400",
    icon: "shopping_bag",
  },
  {
    value: "confirmed",
    label: "Confirmed",
    color: "bg-blue-500/20 text-blue-400",
    icon: "check_circle",
  },
  {
    value: "preparing",
    label: "Preparing",
    color: "bg-purple-500/20 text-purple-400",
    icon: "restaurant",
  },
  {
    value: "out_for_delivery",
    label: "Out for Delivery",
    color: "bg-orange-500/20 text-orange-400",
    icon: "delivery_dining",
  },
  {
    value: "delivered",
    label: "Delivered",
    color: "bg-green-500/20 text-green-400",
    icon: "check_circle",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    color: "bg-red-500/20 text-red-400",
    icon: "cancel",
  },
];

const deliveryBoys = [
  { id: 1, name: "Rahul Sharma", phone: "+91 98765 43210", available: true },
  { id: 2, name: "Amit Kumar", phone: "+91 98765 43211", available: true },
  { id: 3, name: "Vikram Singh", phone: "+91 98765 43212", available: false },
  { id: 4, name: "Rajesh Verma", phone: "+91 98765 43213", available: true },
  { id: 5, name: "Sunil Yadav", phone: "+91 98765 43214", available: true },
];

const AdminOrders = () => {
  const {
    orders,
    stats,
    loading,
    updateOrderStatus,
    deleteOrder,
    fetchOrders,
  } = useAdminOrder();
  const { fetchRestaurants } = useAdminRestaurant();
  const { fetchFoods } = useAdminFood();

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [filterPayment, setFilterPayment] = useState("all");
  const [filterRestaurant, setFilterRestaurant] = useState("all");
  const [liveOrderCount, setLiveOrderCount] = useState(0);
  const [showTimeline, setShowTimeline] = useState(false);
  const hasFetched = useRef(false);

  // Fetch all data
  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      loadOrders();
      fetchRestaurants();
      fetchFoods();
    }
  }, []);

  // Load orders with pagination
  const loadOrders = useCallback(
    async (page = 1) => {
      const result = await fetchOrders({ page, limit: itemsPerPage });
      if (result && result.data) {
        setTotalPages(result.data.total_pages || 1);
        setTotalOrders(result.data.total || result.data.count || 0);
      }
      setCurrentPage(page);
    },
    [fetchOrders, itemsPerPage],
  );

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadOrders(currentPage);
      // Update live order count
      const liveOrders = orders.filter((o) =>
        [
          "pending",
          "placed",
          "confirmed",
          "preparing",
          "out_for_delivery",
        ].includes(o.status),
      ).length;
      setLiveOrderCount(liveOrders);
    }, 30000);
    return () => clearInterval(interval);
  }, [loadOrders, currentPage, orders]);

  // Update live order count when orders change
  useEffect(() => {
    const liveOrders = orders.filter((o) =>
      [
        "pending",
        "placed",
        "confirmed",
        "preparing",
        "out_for_delivery",
      ].includes(o.status),
    ).length;
    setLiveOrderCount(liveOrders);
  }, [orders]);

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-500/20 text-yellow-400",
      placed: "bg-yellow-500/20 text-yellow-400",
      confirmed: "bg-blue-500/20 text-blue-400",
      preparing: "bg-purple-500/20 text-purple-400",
      out_for_delivery: "bg-orange-500/20 text-orange-400",
      delivered: "bg-green-500/20 text-green-400",
      cancelled: "bg-red-500/20 text-red-400",
    };
    return colors[status] || "bg-gray-500/20 text-gray-400";
  };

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

  const formatPrice = (price) => {
    if (!price && price !== 0) return "0";
    return parseFloat(price).toFixed(2);
  };

  const formatTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleStatusChange = async (id, status) => {
    const result = await updateOrderStatus(id, status);
    if (result.success) {
      toast.success(`Order status updated to ${getStatusLabel(status)}`);
      loadOrders(currentPage);
    } else {
      toast.error(result.error || "Failed to update status");
    }
  };

  const handleDeleteOrder = async (id, orderId) => {
    toast.custom((t) => (
      <div className="bg-gray-800 rounded-xl p-4 shadow-xl border border-gray-700 max-w-sm">
        <p className="text-white mb-3">Delete order #{orderId}?</p>
        <div className="flex gap-3">
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              const result = await deleteOrder(id);
              if (result.success) {
                toast.success("Order deleted successfully!");
                loadOrders(currentPage);
              } else {
                toast.error(result.error || "Failed to delete order");
              }
            }}
            className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-sm"
          >
            Yes, Delete
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1.5 bg-gray-700 text-white rounded-lg text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    ));
  };

  const handleAssignDeliveryBoy = async (orderId, deliveryBoyId) => {
    // API call to assign delivery boy
    toast.success(`Delivery boy assigned to order #${orderId}`);
    setShowAssignModal(false);
    loadOrders(currentPage);
  };

  // Get order timeline
  const getOrderTimeline = (order) => {
    const timeline = [
      {
        status: "placed",
        label: "Order Placed",
        time: order.created_at,
        icon: "shopping_bag",
      },
      {
        status: "confirmed",
        label: "Confirmed",
        time: order.confirmed_at || null,
        icon: "check_circle",
      },
      {
        status: "preparing",
        label: "Preparing",
        time: order.preparing_at || null,
        icon: "restaurant",
      },
      {
        status: "out_for_delivery",
        label: "Out for Delivery",
        time: order.out_for_delivery_at || null,
        icon: "delivery_dining",
      },
      {
        status: "delivered",
        label: "Delivered",
        time: order.delivered_at || null,
        icon: "check_circle",
      },
    ];
    return timeline;
  };

  // Filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (selectedStatus !== "all" && order.status !== selectedStatus)
        return false;
      if (filterPayment !== "all" && order.payment_method !== filterPayment)
        return false;
      if (
        filterRestaurant !== "all" &&
        order.restaurant_name !== filterRestaurant
      )
        return false;

      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        const matchesId = `#${order.order_id || order.id}`
          .toLowerCase()
          .includes(search);
        const matchesCustomer = (order.customer_name || order.user_name || "")
          .toLowerCase()
          .includes(search);
        const matchesPhone = (order.customer_phone || "")
          .toLowerCase()
          .includes(search);
        const matchesRestaurant = (order.restaurant_name || "")
          .toLowerCase()
          .includes(search);
        if (
          !matchesId &&
          !matchesCustomer &&
          !matchesPhone &&
          !matchesRestaurant
        )
          return false;
      }

      if (dateRange.start && order.created_at) {
        const orderDate = new Date(order.created_at)
          .toISOString()
          .split("T")[0];
        if (dateRange.start && orderDate < dateRange.start) return false;
        if (dateRange.end && orderDate > dateRange.end) return false;
      }

      return true;
    });
  }, [
    orders,
    selectedStatus,
    filterPayment,
    filterRestaurant,
    searchTerm,
    dateRange,
  ]);

  // Pagination handlers
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      loadOrders(page);
    }
  };

  const getUniqueRestaurants = () => {
    const restList = [
      ...new Set(orders.map((o) => o.restaurant_name).filter(Boolean)),
    ];
    return restList;
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <p className="text-white mt-4">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <Toaster position="top-right" />

      {/* Header with Live Order Counter */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="relative">
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Order Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage and track all customer orders
          </p>
        </div>
        <div className="flex gap-3 items-center">
          {/* Live Order Counter */}
          {liveOrderCount > 0 && (
            <div className="relative">
              <div className="flex items-center gap-2 px-3 py-2 bg-red-500/20 rounded-xl border border-red-500/30">
                <div className="relative">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-ping absolute" />
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                </div>
                <span className="text-red-400 font-bold text-sm">
                  {liveOrderCount} New Orders
                </span>
              </div>
            </div>
          )}
          <button
            onClick={() => loadOrders(currentPage)}
            className="px-4 py-2 bg-gray-700 text-white rounded-xl text-sm font-medium hover:bg-gray-600 transition flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">refresh</span>
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-3 shadow-lg hover:scale-105 transition-transform">
          <p className="text-white/80 text-xs">Total Orders</p>
          <p className="text-white text-2xl font-bold">
            {totalOrders || stats?.total || orders.length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-3 shadow-lg hover:scale-105 transition-transform">
          <p className="text-white/80 text-xs">Pending</p>
          <p className="text-white text-2xl font-bold">
            {stats?.pending ||
              orders.filter(
                (o) => o.status === "pending" || o.status === "placed",
              ).length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-3 shadow-lg hover:scale-105 transition-transform">
          <p className="text-white/80 text-xs">Preparing</p>
          <p className="text-white text-2xl font-bold">
            {stats?.preparing ||
              orders.filter((o) => o.status === "preparing").length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-3 shadow-lg hover:scale-105 transition-transform">
          <p className="text-white/80 text-xs">Out for Delivery</p>
          <p className="text-white text-2xl font-bold">
            {stats?.out_for_delivery ||
              orders.filter((o) => o.status === "out_for_delivery").length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-3 shadow-lg hover:scale-105 transition-transform">
          <p className="text-white/80 text-xs">Delivered</p>
          <p className="text-white text-2xl font-bold">
            {stats?.delivered ||
              orders.filter((o) => o.status === "delivered").length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-3 shadow-lg hover:scale-105 transition-transform">
          <p className="text-white/80 text-xs">Cancelled</p>
          <p className="text-white text-2xl font-bold">
            {stats?.cancelled ||
              orders.filter((o) => o.status === "cancelled").length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-3">
          <p className="text-white/80 text-xs">Revenue</p>

          <p className="text-white text-2xl font-bold">
            ₹{formatPrice(stats?.revenue || 0)}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              search
            </span>
            <input
              type="text"
              placeholder="Search by Order ID, Customer, Restaurant..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">All Status</option>
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">All Payments</option>
            <option value="cod">COD</option>
            <option value="online">Online</option>
          </select>
          <select
            value={filterRestaurant}
            onChange={(e) => setFilterRestaurant(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">All Restaurants</option>
            {getUniqueRestaurants().map((rest) => (
              <option key={rest} value={rest}>
                {rest}
              </option>
            ))}
          </select>
          <input
            type="date"
            placeholder="From Date"
            value={dateRange.start}
            onChange={(e) =>
              setDateRange({ ...dateRange, start: e.target.value })
            }
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          />
          <input
            type="date"
            placeholder="To Date"
            value={dateRange.end}
            onChange={(e) =>
              setDateRange({ ...dateRange, end: e.target.value })
            }
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          />
        </div>
        <div className="flex justify-between items-center mt-3">
          <p className="text-gray-400 text-xs">
            Showing {filteredOrders.length} of {orders.length} orders | Page{" "}
            {currentPage} of {totalPages}
          </p>
          {(searchTerm ||
            selectedStatus !== "all" ||
            filterPayment !== "all" ||
            filterRestaurant !== "all" ||
            dateRange.start ||
            dateRange.end) && (
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedStatus("all");
                setFilterPayment("all");
                setFilterRestaurant("all");
                setDateRange({ start: "", end: "" });
              }}
              className="text-xs text-orange-400 hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1300px]">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Order ID
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Customer
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Restaurant
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Items
                </th>
                <th className="px-4 py-3 text-center text-white text-sm">
                  Qty
                </th>
                <th className="px-4 py-3 text-right text-white text-sm">
                  Amount
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Payment
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Date & Time
                </th>
                <th className="px-4 py-3 text-center text-white text-sm">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-12 text-gray-400">
                    No orders found
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const totalItems =
                    order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
                  const itemNames = order.items
                    ?.slice(0, 2)
                    .map((i) => i.food_name)
                    .join(", ");
                  const moreItems =
                    order.items?.length > 2
                      ? ` +${order.items.length - 2} more`
                      : "";
                  const orderDateTime = formatDate(order.created_at);
                  const orderTime = formatTime(order.created_at);

                  return (
                    <tr
                      key={order.id}
                      className="border-t border-gray-700 hover:bg-gray-700/30 transition"
                    >
                      <td className="px-4 py-3">
                        <span className="text-orange-400 font-mono text-sm font-medium">
                          #{order.order_id || order.id}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-white text-sm font-medium">
                            {order.customer_name || order.user_name || "N/A"}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {order.customer_phone || "N/A"}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-gray-500 text-sm">
                            store
                          </span>
                          <span className="text-gray-300 text-sm">
                            {order.restaurant_name || "Multiple"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-gray-400 text-sm">
                            {itemNames || "-"}
                            {moreItems}
                          </p>
                          <p className="text-gray-500 text-xs">
                            Items: {order.items?.length || 0}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center text-white text-sm">
                        {totalItems}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <p className="text-orange-400 font-bold text-sm">
                          ₹{formatPrice(order.final_price)}
                        </p>

                        <p className="text-[10px] text-gray-500">
                          GST: ₹{formatPrice(order.gst_amount || 0)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium w-fit ${
                              order.payment_method === "cod"
                                ? "bg-blue-500/20 text-blue-400"
                                : "bg-purple-500/20 text-purple-400"
                            }`}
                          >
                            {order.payment_method?.toUpperCase() || "COD"}
                          </span>
                          <p
                            className={`text-[10px] mt-1 ${
                              order.payment_status === "paid"
                                ? "text-green-400"
                                : "text-yellow-400"
                            }`}
                          >
                            {order.payment_status || "Pending"}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative">
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowTimeline(true);
                            }}
                            className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${getStatusColor(order.status)}`}
                          >
                            <span className="material-symbols-outlined text-xs">
                              {statusOptions.find(
                                (s) => s.value === order.status,
                              )?.icon || "pending"}
                            </span>
                            {getStatusLabel(order.status)}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-gray-400 text-xs">
                            {orderDateTime}
                          </p>
                          <p className="text-gray-500 text-[10px]">
                            {orderTime}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowDetailModal(true);
                            }}
                            className="p-1.5 bg-orange-500/20 text-orange-400 rounded-lg hover:bg-orange-500/30 transition"
                            title="View Details"
                          >
                            <span className="material-symbols-outlined text-sm">
                              visibility
                            </span>
                          </button>
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowAssignModal(true);
                            }}
                            className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition"
                            title="Assign Delivery Boy"
                          >
                            <span className="material-symbols-outlined text-sm">
                              motorcycle
                            </span>
                          </button>
                          <button
                            onClick={() =>
                              handleDeleteOrder(
                                order.id,
                                order.order_id || order.id,
                              )
                            }
                            className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition"
                            title="Delete"
                          >
                            <span className="material-symbols-outlined text-sm">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-4">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1.5 rounded-lg bg-gray-700 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition"
          >
            Previous
          </button>
          <div className="flex gap-1">
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => goToPage(pageNum)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                    currentPage === pageNum
                      ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
                      : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 rounded-lg bg-gray-700 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition"
          >
            Next
          </button>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
              loadOrders(1);
            }}
            className="ml-4 px-2 py-1.5 rounded-lg bg-gray-700 text-white text-sm border border-gray-600"
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
            <option value={100}>100 / page</option>
          </select>
        </div>
      )}

      {/* Order Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedOrder && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-gray-800 p-5 border-b border-gray-700 flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Order Details #{selectedOrder.order_id || selectedOrder.id}
                  </h3>
                  <p className="text-gray-400 text-xs">
                    {formatDate(selectedOrder.created_at)}
                  </p>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-700/30 rounded-xl p-4">
                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <span className="material-symbols-outlined text-orange-500">
                        person
                      </span>
                      Customer Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Name:</span>
                        <span className="text-white">
                          {selectedOrder.customer_name ||
                            selectedOrder.user_name ||
                            "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Phone:</span>
                        <span className="text-white">
                          {selectedOrder.customer_phone || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Address:</span>
                        <span className="text-white text-right max-w-[200px]">
                          {selectedOrder.delivery_address || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-700/30 rounded-xl p-4">
                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <span className="material-symbols-outlined text-orange-500">
                        store
                      </span>
                      Restaurant & Delivery
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Restaurant:</span>
                        <span className="text-white">
                          {selectedOrder.restaurant_name || "Multiple"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Delivery OTP:</span>
                        <span className="text-orange-400 font-mono">
                          {selectedOrder.delivery_otp || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Delivery Boy:</span>
                        <span className="text-white">
                          {selectedOrder.delivery_boy || "Not Assigned"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Timeline */}
                <div className="bg-gray-700/30 rounded-xl p-4">
                  <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-500">
                      timeline
                    </span>
                    Order Timeline
                  </h4>
                  <div className="relative">
                    <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-600" />
                    {[
                      {
                        status: "placed",
                        label: "Order Placed",
                        time: selectedOrder.created_at,
                        icon: "shopping_bag",
                        completed: true,
                      },
                      {
                        status: "confirmed",
                        label: "Confirmed",
                        time:
                          selectedOrder.confirmed_at ||
                          (selectedOrder.status !== "pending"
                            ? selectedOrder.created_at
                            : null),
                        icon: "check_circle",
                        completed: selectedOrder.status !== "pending",
                      },
                      {
                        status: "preparing",
                        label: "Preparing",
                        time:
                          selectedOrder.preparing_at ||
                          (selectedOrder.status === "preparing" ||
                          selectedOrder.status === "out_for_delivery" ||
                          selectedOrder.status === "delivered"
                            ? selectedOrder.created_at
                            : null),
                        icon: "restaurant",
                        completed: [
                          "preparing",
                          "out_for_delivery",
                          "delivered",
                        ].includes(selectedOrder.status),
                      },
                      {
                        status: "out_for_delivery",
                        label: "Out for Delivery",
                        time:
                          selectedOrder.out_for_delivery_at ||
                          (selectedOrder.status === "out_for_delivery" ||
                          selectedOrder.status === "delivered"
                            ? selectedOrder.created_at
                            : null),
                        icon: "delivery_dining",
                        completed: ["out_for_delivery", "delivered"].includes(
                          selectedOrder.status,
                        ),
                      },
                      {
                        status: "delivered",
                        label: "Delivered",
                        time:
                          selectedOrder.delivered_at ||
                          (selectedOrder.status === "delivered"
                            ? selectedOrder.created_at
                            : null),
                        icon: "check_circle",
                        completed: selectedOrder.status === "delivered",
                      },
                    ].map((step, idx) => (
                      <div
                        key={idx}
                        className="relative flex items-start gap-4 pb-6"
                      >
                        <div
                          className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center ${
                            step.completed
                              ? "bg-green-500/20 text-green-400"
                              : "bg-gray-600/50 text-gray-500"
                          }`}
                        >
                          <span className="material-symbols-outlined text-sm">
                            {step.icon}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-medium text-sm">
                            {step.label}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {step.time ? formatDate(step.time) : "Pending"}
                          </p>
                        </div>
                        {step.completed && step.time && (
                          <span className="text-green-400 text-xs">
                            {formatTime(step.time)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-700/30 rounded-xl p-4">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-500">
                      restaurant_menu
                    </span>
                    Ordered Items
                  </h4>
                  <div className="space-y-2">
                    {selectedOrder.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center py-2 border-b border-gray-600"
                      >
                        <div className="flex items-center gap-3">
                          {item.image && (
                            <img
                              src={
                                item.image.startsWith("http")
                                  ? item.image
                                  : `http://127.0.0.1:8000${item.image}`
                              }
                              alt={item.food_name}
                              className="w-10 h-10 rounded-lg object-cover"
                              onError={(e) => (e.target.style.display = "none")}
                            />
                          )}
                          <div>
                            <p className="text-white font-medium">
                              {item.food_name}
                            </p>
                            <p className="text-gray-400 text-xs">
                              ₹{formatPrice(item.selling_price)} each
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-white">× {item.quantity}</p>
                          <p className="text-orange-400 font-semibold">
                            ₹{formatPrice(item.total_selling)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-700/30 rounded-xl p-4">
                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <span className="material-symbols-outlined text-orange-500">
                        receipt
                      </span>
                      Pricing Summary
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Subtotal</span>
                        <span className="text-white">
                          ₹{formatPrice(selectedOrder.total_price)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">GST (5%)</span>
                        <span className="text-white">
                          ₹{formatPrice(selectedOrder.gst_amount || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Delivery Charge</span>
                        <span className="text-white">
                          ₹{formatPrice(selectedOrder.delivery_charge)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-gray-600">
                        <span className="text-white font-bold">
                          Grand Total
                        </span>
                        <span className="text-orange-400 font-bold text-xl">
                          ₹
                          {formatPrice(
                            selectedOrder.final_price ||
                              selectedOrder.total_price,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-700/30 rounded-xl p-4">
                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <span className="material-symbols-outlined text-orange-500">
                        update
                      </span>
                      Update Status
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {statusOptions.map((status) => (
                        <button
                          key={status.value}
                          onClick={() => {
                            handleStatusChange(selectedOrder.id, status.value);
                            setShowDetailModal(false);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${getStatusColor(status.value)} hover:opacity-80`}
                        >
                          {status.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Assign Delivery Boy Modal */}
      <AnimatePresence>
        {showAssignModal && selectedOrder && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
            onClick={() => setShowAssignModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">
                  Assign Delivery Boy
                </h3>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <p className="text-gray-400 text-sm mb-4">
                Order #{selectedOrder.order_id || selectedOrder.id}
              </p>
              <div className="space-y-2">
                {deliveryBoys.map((boy) => (
                  <button
                    key={boy.id}
                    onClick={() =>
                      handleAssignDeliveryBoy(selectedOrder.id, boy.id)
                    }
                    disabled={!boy.available}
                    className={`w-full p-3 rounded-xl flex items-center justify-between transition ${
                      boy.available
                        ? "bg-gray-700 hover:bg-orange-500/20 border border-transparent hover:border-orange-500/30"
                        : "bg-gray-700/50 opacity-50 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-blue-400">
                          person
                        </span>
                      </div>
                      <div className="text-left">
                        <p className="text-white font-medium">{boy.name}</p>
                        <p className="text-gray-400 text-xs">{boy.phone}</p>
                      </div>
                    </div>
                    {boy.available && (
                      <span className="text-green-400 text-xs flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">
                          check_circle
                        </span>
                        Available
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminOrders;
