// AdminDashboard.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAdminOrder } from "../../../service/admin/hook/useAdminOrder";
import { useAdminRestaurant } from "../../../service/admin/hook/useAdminRestaurant";
import { useAdminFood } from "../../../service/admin/hook/useAdminFood";
import { useAdminCategory } from "../../../service/admin/hook/useAdminCategory";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const {
    orders,
    stats,
    loading: ordersLoading,
    fetchOrders,
  } = useAdminOrder();
  const { restaurants, fetchRestaurants } = useAdminRestaurant();
  const { foods, fetchFoods } = useAdminFood();
  const { categories, fetchCategories } = useAdminCategory();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [greeting, setGreeting] = useState("");
  const [adminName, setAdminName] = useState("Admin");
  const [showNotification, setShowNotification] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayStats, setTodayStats] = useState({
    orders: 0,
    revenue: 0,
    profit: 0,
    avgOrderValue: 0,
    topSellingItem: null,
    topRestaurant: null,
    paymentBreakdown: { cod: 0, online: 0 },
  });
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const hasFetched = useRef(false);

  // Get admin name from localStorage
  useEffect(() => {
    const adminUser = localStorage.getItem("adminUser");
    if (adminUser) {
      try {
        const user = JSON.parse(adminUser);
        setAdminName(user.name || user.username || "Admin");
      } catch (e) {}
    }
  }, []);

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

  // Fetch all data once
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchOrders(),
        fetchRestaurants(),
        fetchFoods(),
        fetchCategories(),
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
    setLoading(false);
  }, [fetchOrders, fetchRestaurants, fetchFoods, fetchCategories]);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchAllData();
    }
  }, [fetchAllData]);

  // Calculate today's stats when orders change
  useEffect(() => {
    if (orders && orders.length > 0) {
      const today = new Date().toISOString().split("T")[0];
      const todayDeliveredOrders = orders.filter((order) => {
        const orderDate = new Date(order.created_at)
          .toISOString()
          .split("T")[0];
        return orderDate === today && order.status === "delivered";
      });

      const todayPendingOrders = orders.filter((order) => {
        const orderDate = new Date(order.created_at)
          .toISOString()
          .split("T")[0];
        return (
          orderDate === today &&
          order.status !== "delivered" &&
          order.status !== "cancelled"
        );
      });

      const totalRevenue = todayDeliveredOrders.reduce(
        (sum, o) =>
          sum + (parseFloat(o.final_price) || parseFloat(o.total_price) || 0),
        0,
      );
      const totalProfit = todayDeliveredOrders.reduce((sum, o) => {
        const orderProfit =
          o.items?.reduce(
            (itemSum, item) => itemSum + (parseFloat(item.profit) || 0),
            0,
          ) || 0;
        return sum + orderProfit;
      }, 0);

      // Top selling item today
      const itemSales = {};
      todayDeliveredOrders.forEach((order) => {
        order.items?.forEach((item) => {
          const key = item.food_name;
          if (!itemSales[key]) {
            itemSales[key] = { name: key, quantity: 0, revenue: 0 };
          }
          itemSales[key].quantity += item.quantity;
          itemSales[key].revenue += parseFloat(item.total_selling) || 0;
        });
      });
      const topSelling = Object.values(itemSales).sort(
        (a, b) => b.quantity - a.quantity,
      )[0];

      // Payment breakdown
      const paymentBreakdown = {
        cod: todayDeliveredOrders.filter((o) => o.payment_method === "cod")
          .length,
        online: todayDeliveredOrders.filter(
          (o) => o.payment_method === "online",
        ).length,
      };

      setTodayStats({
        orders: todayDeliveredOrders.length,
        pendingOrders: todayPendingOrders.length,
        revenue: totalRevenue,
        profit: totalProfit,
        avgOrderValue:
          todayDeliveredOrders.length > 0
            ? totalRevenue / todayDeliveredOrders.length
            : 0,
        topSellingItem: topSelling,
        topRestaurant: null,
        paymentBreakdown: paymentBreakdown,
      });

      // All time top items
      const allItemSales = {};
      orders.forEach((order) => {
        if (order.status === "delivered") {
          order.items?.forEach((item) => {
            const key = item.food_name;
            if (!allItemSales[key]) {
              allItemSales[key] = {
                name: key,
                quantity: 0,
                revenue: 0,
                profit: 0,
              };
            }
            allItemSales[key].quantity += item.quantity;
            allItemSales[key].revenue += parseFloat(item.total_selling) || 0;
            allItemSales[key].profit += parseFloat(item.profit) || 0;
          });
        }
      });
      setTopItems(
        Object.values(allItemSales)
          .sort((a, b) => b.quantity - a.quantity)
          .slice(0, 5),
      );

      // Weekly stats (last 7 days)
      const weekly = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];
        const dayOrders = orders.filter((order) => {
          const orderDate = new Date(order.created_at)
            .toISOString()
            .split("T")[0];
          return orderDate === dateStr && order.status === "delivered";
        });
        const dayRevenue = dayOrders.reduce(
          (sum, o) =>
            sum + (parseFloat(o.final_price) || parseFloat(o.total_price) || 0),
          0,
        );
        weekly.push({
          day: date.toLocaleDateString("en-IN", { weekday: "short" }),
          revenue: dayRevenue,
          orders: dayOrders.length,
        });
      }
      setWeeklyStats(weekly);

      // Recent orders
      setRecentOrders(orders.slice(0, 5));
    }
  }, [orders]);

  // Generate notifications
  useEffect(() => {
    const newNotifications = [];
    if (stats?.pending > 0) {
      newNotifications.push({
        id: 1,
        title: `${stats.pending} Pending Orders`,
        message: `You have ${stats.pending} orders pending for delivery`,
        time: "Just now",
        icon: "schedule",
        color: "text-yellow-400",
        bg: "bg-yellow-500/20",
      });
    }
    if (foods?.length === 0) {
      newNotifications.push({
        id: 2,
        title: "No Food Items",
        message: "Add some food items to your menu",
        time: "Just now",
        icon: "restaurant_menu",
        color: "text-blue-400",
        bg: "bg-blue-500/20",
      });
    }
    setNotifications(newNotifications);
  }, [stats?.pending, foods?.length]);

  const handleRefresh = async () => {
    setLoading(true);
    await fetchAllData();
    setLoading(false);
  };

  const statsCards = [
    {
      title: "Total Orders",
      value: stats?.total || orders?.length || 0,
      icon: "receipt_long",
      color: "from-blue-500 to-cyan-500",
      path: "/admin/orders",
    },
    {
      title: "Pending Orders",
      value: stats?.pending || 0,
      icon: "schedule",
      color: "from-yellow-500 to-orange-500",
      path: "/admin/orders",
    },
    {
      title: "Today's Orders",
      value: todayStats.orders,
      icon: "today",
      color: "from-indigo-500 to-blue-500",
      path: "/admin/orders",
    },
    {
      title: "Today's Revenue",
      value: `₹${todayStats.revenue.toLocaleString()}`,
      icon: "payments",
      color: "from-green-500 to-emerald-500",
      path: "/admin/orders",
    },
    {
      title: "Total Revenue",
      value: `₹${(stats?.revenue || 0).toLocaleString()}`,
      icon: "account_balance",
      color: "from-purple-500 to-pink-500",
      path: "/admin/orders",
    },
    {
      title: "Restaurants",
      value: restaurants?.length || 0,
      icon: "store",
      color: "from-orange-500 to-red-500",
      path: "/admin/AdminRestaurants",
    },
  ];

  const quickActions = [
    {
      title: "Add Food",
      icon: "restaurant_menu",
      color: "from-orange-500 to-red-500",
      path: "/admin/food-items",
      desc: "Add new menu items",
    },
    {
      title: "Categories",
      icon: "category",
      color: "from-blue-500 to-cyan-500",
      path: "/admin/categories",
      desc: "Manage categories",
    },
    {
      title: "Orders",
      icon: "receipt_long",
      color: "from-green-500 to-emerald-500",
      path: "/admin/orders",
      desc: "Track all orders",
    },
    {
      title: "Restaurants",
      icon: "store",
      color: "from-purple-500 to-pink-500",
      path: "/admin/restaurants",
      desc: "Manage restaurants",
    },
    {
      title: "Users",
      icon: "people",
      color: "from-cyan-500 to-blue-500",
      path: "/admin/users",
      desc: "Manage customers",
    },
    {
      title: "Settings",
      icon: "settings",
      color: "from-gray-600 to-gray-800",
      path: "/admin/system",
      desc: "System settings",
    },
  ];

  if (loading && !stats?.total && orders?.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/80">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const maxWeeklyRevenue = Math.max(...weeklyStats.map((w) => w.revenue), 1);

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            {greeting}, {adminName}!
          </h1>
          <p className="text-gray-400 mt-1 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">
              calendar_today
            </span>
            {currentTime.toLocaleDateString("en-IN", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
            <span className="w-1 h-1 bg-gray-600 rounded-full" />
            <span className="material-symbols-outlined text-sm">schedule</span>
            {currentTime.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowNotification(!showNotification)}
            className="relative px-3 py-2 bg-gray-800/80 rounded-xl hover:bg-gray-700 transition"
          >
            <span className="material-symbols-outlined text-gray-400">
              notifications
            </span>
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center">
                {notifications.length}
              </span>
            )}
          </button>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-gray-800 text-white rounded-xl font-medium hover:bg-gray-700 transition flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">refresh</span>
            Refresh
          </button>
        </div>
      </div>

      {/* Notification Dropdown */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute right-4 top-24 w-80 bg-gray-800 rounded-xl border border-gray-700 shadow-xl z-50"
          >
            <div className="p-3 border-b border-gray-700">
              <h3 className="text-white font-bold">Notifications</h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-gray-400">
                  No new notifications
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="p-3 hover:bg-gray-700/50 transition cursor-pointer border-b border-gray-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl ${notif.bg} flex items-center justify-center`}
                      >
                        <span
                          className={`material-symbols-outlined ${notif.color}`}
                        >
                          {notif.icon}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm font-medium">
                          {notif.title}
                        </p>
                        <p className="text-gray-400 text-xs">{notif.message}</p>
                        <p className="text-gray-500 text-[10px] mt-1">
                          {notif.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statsCards.map((stat, idx) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -3 }}
            onClick={() => stat.path && navigate(stat.path)}
            className={`bg-gradient-to-r ${stat.color} rounded-xl p-4 shadow-lg hover:shadow-xl transition-all cursor-pointer`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/70 text-xs">{stat.title}</p>
                <p className="text-white text-xl font-bold">
                  {loading ? "..." : stat.value}
                </p>
              </div>
              <span className="material-symbols-outlined text-white/30 text-2xl">
                {stat.icon}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Today's Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-xl p-5 border border-orange-500/30">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-orange-500/30 flex items-center justify-center">
              <span className="material-symbols-outlined text-orange-400 text-sm">
                local_fire_department
              </span>
            </div>
            <h3 className="text-white font-semibold">
              🔥 Today's Top Selling Item
            </h3>
          </div>
          {todayStats.topSellingItem ? (
            <div className="flex justify-between items-center">
              <div>
                <p className="text-white text-xl font-bold">
                  {todayStats.topSellingItem.name}
                </p>
                <p className="text-gray-400 text-sm">
                  Quantity: {todayStats.topSellingItem.quantity} sold
                </p>
                <p className="text-orange-400 text-sm">
                  Revenue: ₹{todayStats.topSellingItem.revenue.toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-green-400 text-2xl font-bold">
                  #{todayStats.topSellingItem.quantity}
                </p>
                <p className="text-gray-500 text-xs">units sold</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-400">No sales today yet</p>
          )}
        </div>

        <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-5 border border-green-500/30">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-green-500/30 flex items-center justify-center">
              <span className="material-symbols-outlined text-green-400 text-sm">
                analytics
              </span>
            </div>
            <h3 className="text-white font-semibold">
              📊 Today's Profit Analysis
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-gray-400 text-xs">Revenue</p>
              <p className="text-white text-xl font-bold">
                ₹{todayStats.revenue.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-xs">Profit</p>
              <p className="text-green-400 text-xl font-bold">
                ₹{todayStats.profit.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-xs">Orders</p>
              <p className="text-white text-xl font-bold">
                {todayStats.orders}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-xs">Avg Order Value</p>
              <p className="text-orange-400 text-xl font-bold">
                ₹{todayStats.avgOrderValue.toFixed(0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Sales Chart */}
      <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
        <div className="flex flex-wrap justify-between items-center mb-6">
          <div>
            <h3 className="text-white font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-orange-400">
                show_chart
              </span>
              Weekly Sales Overview
            </h3>
            <p className="text-gray-500 text-xs mt-1">
              Last 7 days performance
            </p>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-t from-orange-500 to-red-500" />
              <span className="text-gray-400 text-xs">Revenue</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-gray-400 text-xs">Orders</span>
            </div>
          </div>
        </div>

        <div className="relative">
          {/* Y-axis labels */}
          <div className="absolute -left-12 h-full flex flex-col justify-between text-xs text-gray-500">
            <span>₹{maxWeeklyRevenue.toLocaleString()}</span>
            <span>₹{(maxWeeklyRevenue * 0.75).toLocaleString()}</span>
            <span>₹{(maxWeeklyRevenue * 0.5).toLocaleString()}</span>
            <span>₹{(maxWeeklyRevenue * 0.25).toLocaleString()}</span>
            <span>₹0</span>
          </div>

          {/* Chart Container */}
          <div className="ml-8">
            {/* Bars Container */}
            <div className="flex items-end justify-between gap-3 h-64 mb-4">
              {weeklyStats.map((day, idx) => {
                const barHeight =
                  maxWeeklyRevenue > 0
                    ? (day.revenue / maxWeeklyRevenue) * 100
                    : 0;
                const orderBarHeight =
                  day.orders > 0
                    ? Math.min(
                        100,
                        (day.orders /
                          Math.max(...weeklyStats.map((d) => d.orders), 1)) *
                          100,
                      )
                    : 0;

                return (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center gap-2 group"
                  >
                    {/* Bars */}
                    <div className="relative w-full flex justify-center gap-1 h-56">
                      {/* Revenue Bar */}
                      <div className="relative w-8 flex flex-col items-center">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${barHeight}%` }}
                          transition={{ duration: 0.5, delay: idx * 0.05 }}
                          className="absolute bottom-0 w-full bg-gradient-to-t from-orange-500 to-red-500 rounded-t-lg cursor-pointer hover:opacity-80 transition-all duration-300"
                          style={{ height: `${barHeight}%`, minHeight: "4px" }}
                        >
                          {/* Tooltip */}
                          <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-10 shadow-lg pointer-events-none">
                            <div className="font-bold">
                              ₹{day.revenue.toLocaleString()}
                            </div>
                            <div className="text-gray-400 text-[10px]">
                              {day.orders} orders
                            </div>
                          </div>
                        </motion.div>
                      </div>

                      {/* Orders Bar (smaller, behind) */}
                      <div className="relative w-8 flex flex-col items-center">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${orderBarHeight}%` }}
                          transition={{ duration: 0.5, delay: idx * 0.05 }}
                          className="absolute bottom-0 w-full bg-blue-500/60 rounded-t-lg cursor-pointer"
                          style={{
                            height: `${orderBarHeight}%`,
                            minHeight: "4px",
                          }}
                        />
                      </div>
                    </div>

                    {/* Day Label */}
                    <div className="text-center mt-2">
                      <p className="text-white text-sm font-medium">
                        {day.day}
                      </p>
                      <p className="text-gray-500 text-[10px]">
                        {day.orders} orders
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Grid lines */}
            <div className="absolute inset-0 ml-8 pointer-events-none">
              <div className="h-full flex flex-col justify-between">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="border-t border-gray-700/50 w-full" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-gray-700">
          <div className="text-center">
            <p className="text-gray-400 text-xs">Total Weekly Revenue</p>
            <p className="text-white text-xl font-bold">
              ₹
              {weeklyStats
                .reduce((sum, d) => sum + d.revenue, 0)
                .toLocaleString()}
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-xs">Total Weekly Orders</p>
            <p className="text-white text-xl font-bold">
              {weeklyStats.reduce((sum, d) => sum + d.orders, 0)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-xs">Average Daily Revenue</p>
            <p className="text-orange-400 text-xl font-bold">
              ₹
              {Math.round(
                weeklyStats.reduce((sum, d) => sum + d.revenue, 0) / 7,
              ).toLocaleString()}
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-xs">Best Day</p>
            <p className="text-green-400 text-xl font-bold">
              {
                weeklyStats.reduce(
                  (best, day) => (day.revenue > best.revenue ? day : best),
                  { revenue: 0, day: "" },
                ).day
              }
            </p>
          </div>
        </div>
      </div>

      {/* Top Selling Items */}
      <div className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden">
        <div className="p-5 border-b border-gray-700">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-orange-400">
              leaderboard
            </span>
            Top Selling Items (All Time)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700/30">
              <tr>
                <th className="px-4 py-3 text-left text-gray-400 text-xs">#</th>
                <th className="px-4 py-3 text-left text-gray-400 text-xs">
                  Item Name
                </th>
                <th className="px-4 py-3 text-center text-gray-400 text-xs">
                  Qty Sold
                </th>
                <th className="px-4 py-3 text-right text-gray-400 text-xs">
                  Revenue
                </th>
                <th className="px-4 py-3 text-right text-gray-400 text-xs">
                  Profit
                </th>
              </tr>
            </thead>
            <tbody>
              {topItems.length > 0 ? (
                topItems.map((item, idx) => (
                  <tr
                    key={idx}
                    className="border-t border-gray-700 hover:bg-gray-700/20 transition"
                  >
                    <td className="px-4 py-3">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${idx === 0 ? "bg-yellow-500/20 text-yellow-400" : idx === 1 ? "bg-gray-400/20 text-gray-400" : idx === 2 ? "bg-orange-500/20 text-orange-400" : "bg-gray-700 text-gray-500"}`}
                      >
                        #{idx + 1}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white text-sm font-medium">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 text-center text-white text-sm">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-right text-orange-400 text-sm">
                      ₹{item.revenue.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-green-400 text-sm">
                      ₹{item.profit.toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-400">
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
        <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-orange-400">
            bolt
          </span>
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {quickActions.map((action, idx) => (
            <motion.button
              key={action.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.02 }}
              whileHover={{ y: -3 }}
              onClick={() => navigate(action.path)}
              className={`p-3 rounded-xl bg-gradient-to-r ${action.color} text-white shadow-lg hover:shadow-xl transition-all text-center`}
            >
              <span className="material-symbols-outlined text-2xl block mx-auto">
                {action.icon}
              </span>
              <p className="text-xs font-medium mt-1">{action.title}</p>
              <p className="text-[10px] text-white/70 hidden sm:block">
                {action.desc}
              </p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Payment & System Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
          <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-blue-400">
              payment
            </span>
            Payment Methods Today
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Cash on Delivery</span>
              <div className="flex items-center gap-3">
                <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-500 rounded-full"
                    style={{
                      width: `${todayStats.orders > 0 ? (todayStats.paymentBreakdown.cod / todayStats.orders) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-white font-medium">
                  {todayStats.paymentBreakdown.cod} orders
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Online Payment</span>
              <div className="flex items-center gap-3">
                <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full"
                    style={{
                      width: `${todayStats.orders > 0 ? (todayStats.paymentBreakdown.online / todayStats.orders) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-white font-medium">
                  {todayStats.paymentBreakdown.online} orders
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-gray-800/80 to-gray-900/80 rounded-xl p-5 border border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-green-400">
                check_circle
              </span>
            </div>
            <div>
              <h3 className="text-white font-semibold">System Status</h3>
              <p className="text-gray-400 text-xs">All systems operational</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-gray-400 text-xs">API Server Online</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-gray-400 text-xs">Database Connected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              <span className="text-gray-400 text-xs">Last backup: Today</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-gray-800/40 rounded-xl p-4 text-center border border-gray-700">
          <p className="text-gray-400 text-xs">Restaurants</p>
          <p className="text-2xl font-bold text-white">
            {restaurants?.length || 0}
          </p>
        </div>
        <div className="bg-gray-800/40 rounded-xl p-4 text-center border border-gray-700">
          <p className="text-gray-400 text-xs">Food Items</p>
          <p className="text-2xl font-bold text-white">{foods?.length || 0}</p>
        </div>
        <div className="bg-gray-800/40 rounded-xl p-4 text-center border border-gray-700">
          <p className="text-gray-400 text-xs">Categories</p>
          <p className="text-2xl font-bold text-white">
            {categories?.length || 0}
          </p>
        </div>
        <div className="bg-gray-800/40 rounded-xl p-4 text-center border border-gray-700">
          <p className="text-gray-400 text-xs">Today's Profit</p>
          <p className="text-2xl font-bold text-green-400">
            ₹{todayStats.profit.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
