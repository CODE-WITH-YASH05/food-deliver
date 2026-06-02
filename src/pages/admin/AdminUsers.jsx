import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import { useAdminUser } from "../../../service/admin/hook/useAdminUser";

const AdminUsers = () => {
  const {
    users,
    loading,
    stats,
    updateUserStatus,
    deleteUser,
    fetchUserDetail,
    selectedUser,
    fetchUsers,
  } = useAdminUser();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterVerification, setFilterVerification] = useState("all");
  const [sortBy, setSortBy] = useState("joined_date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingTypeChange, setPendingTypeChange] = useState(null);

  // Filter and Sort Users
  const filteredAndSortedUsers = useMemo(() => {
    let filtered = [...users];

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        user.name?.toLowerCase().includes(search) ||
        user.phone?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search) ||
        user.id?.toString().includes(search)
      );
    }

    if (filterType !== "all") {
      filtered = filtered.filter(user => user.user_type === filterType);
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter(user => user.is_active === (filterStatus === "active"));
    }

    if (filterVerification !== "all") {
      filtered = filtered.filter(user => user.is_verified === (filterVerification === "verified"));
    }

    filtered.sort((a, b) => {
      let aVal, bVal;
      switch(sortBy) {
        case "name":
          aVal = a.name || "";
          bVal = b.name || "";
          break;
        case "phone":
          aVal = a.phone || "";
          bVal = b.phone || "";
          break;
        case "orders_count":
          aVal = a.orders_count || 0;
          bVal = b.orders_count || 0;
          break;
        case "total_spent":
          aVal = a.total_spent || 0;
          bVal = b.total_spent || 0;
          break;
        case "joined_date":
          aVal = new Date(a.joined_date || 0);
          bVal = new Date(b.joined_date || 0);
          break;
        default:
          aVal = a.id || 0;
          bVal = b.id || 0;
      }
      if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
      return aVal < bVal ? 1 : -1;
    });

    return filtered;
  }, [users, searchTerm, filterType, filterStatus, filterVerification, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredAndSortedUsers.length / itemsPerPage);
  const paginatedUsers = filteredAndSortedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleViewDetails = async (userId) => {
    setDetailLoading(true);
    await fetchUserDetail(userId);
    setDetailLoading(false);
    setShowDetailModal(true);
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    setUpdatingUserId(userId);
    const result = await updateUserStatus(userId, { is_active: !currentStatus });
    setUpdatingUserId(null);
    if (result.success) {
      toast.success(`User ${!currentStatus ? "activated" : "deactivated"} successfully!`);
      await fetchUsers();
    } else {
      toast.error(result.error || "Failed to update user status");
    }
  };

  // FIXED: Handle user type change with confirmation
  const handleChangeUserType = async (userId, newType, userName) => {
    setPendingTypeChange({ userId, newType, userName });
    setShowConfirmModal(true);
  };

  const confirmTypeChange = async () => {
    if (!pendingTypeChange) return;
    
    const { userId, newType, userName } = pendingTypeChange;
    setUpdatingUserId(userId);
    setShowConfirmModal(false);
    
    console.log(`Changing user ${userId} (${userName}) to type: ${newType}`);
    
    const result = await updateUserStatus(userId, { user_type: newType });
    setUpdatingUserId(null);
    
    if (result.success) {
      toast.success(`${userName} is now ${newType === 'customer' ? 'a Customer' : 'a Delivery Boy'}!`);
      await fetchUsers();
    } else {
      toast.error(result.error || "Failed to update user type");
    }
    
    setPendingTypeChange(null);
  };

  const handleDeleteUser = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to delete "${userName}"? This action cannot be undone.`)) {
      const result = await deleteUser(userId);
      if (result.success) {
        toast.success(`User "${userName}" deleted successfully!`);
      } else {
        toast.error(result.error || "Failed to delete user");
      }
    }
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Phone", "Email", "Type", "Orders", "Total Spent", "Status", "Verified", "Joined Date"];
    const csvData = filteredAndSortedUsers.map(user => [
      user.id,
      user.name || "N/A",
      user.phone,
      user.email || "N/A",
      user.user_type === "customer" ? "Customer" : "Delivery Boy",
      user.orders_count || 0,
      user.total_spent || 0,
      user.is_active ? "Active" : "Inactive",
      user.is_verified ? "Verified" : "Unverified",
      user.joined_date?.split(" ")[0] || "N/A"
    ]);
    
    const csvContent = [headers.join(","), ...csvData.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users_export_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Users exported successfully!");
  };

  const resetFilters = () => {
    setSearchTerm("");
    setFilterType("all");
    setFilterStatus("all");
    setFilterVerification("all");
    setSortBy("joined_date");
    setSortOrder("desc");
    setCurrentPage(1);
  };

  const getTypeIcon = (type) => {
    return type === "customer" ? "👤" : "🛵";
  };

  const getTypeClass = (type) => {
    return type === "customer"
      ? "bg-green-500/20 text-green-400 border-green-500/30"
      : "bg-purple-500/20 text-purple-400 border-purple-500/30";
  };

  const statsCards = [
    { title: "Total Users", value: stats.total, icon: "people", color: "from-blue-500 to-cyan-500" },
    { title: "Customers", value: stats.customers, icon: "person", color: "from-green-500 to-emerald-500" },
    { title: "Delivery Boys", value: stats.delivery, icon: "delivery_dining", color: "from-purple-500 to-pink-500" },
    { title: "Active Users", value: stats.active, icon: "check_circle", color: "from-teal-500 to-green-500" },
    { title: "Inactive", value: stats.inactive, icon: "block", color: "from-red-500 to-orange-500" },
    { title: "Verified", value: stats.verified, icon: "verified", color: "from-indigo-500 to-blue-500" },
    { title: "Today Joined", value: stats.todayJoined, icon: "today", color: "from-yellow-500 to-orange-500" },
    { title: "This Month", value: stats.thisMonthJoined, icon: "calendar_month", color: "from-pink-500 to-rose-500" },
  ];

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/80">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            User Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage all registered users and their activity</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          Export CSV
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className={`bg-gradient-to-r ${stat.color} rounded-xl p-3 shadow-lg hover:scale-105 transition-transform cursor-pointer`}
          >
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-white text-lg">{stat.icon}</span>
              <span className="text-white text-xl font-bold">{stat.value}</span>
            </div>
            <p className="text-white/70 text-[10px] mt-1">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Filters Section */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">search</span>
            <input
              type="text"
              placeholder="Search by name, phone, email, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
            />
          </div>
          
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">All Types</option>
            <option value="customer">👤 Customers</option>
            <option value="delivery">🛵 Delivery Boys</option>
          </select>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">✅ Active</option>
            <option value="inactive">❌ Inactive</option>
          </select>
          
          <select
            value={filterVerification}
            onChange={(e) => setFilterVerification(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">All Verification</option>
            <option value="verified">✓ Verified</option>
            <option value="unverified">⏳ Unverified</option>
          </select>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="id">Sort by ID</option>
            <option value="name">Sort by Name</option>
            <option value="phone">Sort by Phone</option>
            <option value="orders_count">Sort by Orders</option>
            <option value="total_spent">Sort by Spent</option>
            <option value="joined_date">Sort by Joined Date</option>
          </select>
          
          <div className="flex gap-2">
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 hover:bg-gray-600 transition flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">{sortOrder === "asc" ? "arrow_upward" : "arrow_downward"}</span>
              {sortOrder === "asc" ? "Ascending" : "Descending"}
            </button>
            <button
              onClick={resetFilters}
              className="px-3 py-2 rounded-lg bg-orange-500/20 text-orange-400 text-sm hover:bg-orange-500/30 transition"
            >
              Reset
            </button>
          </div>
        </div>
        
        <div className="flex justify-between items-center mt-3">
          <p className="text-gray-400 text-xs">
            Showing {paginatedUsers.length} of {filteredAndSortedUsers.length} users
          </p>
        </div>
      </div>

      {/* Users Table */}
      {filteredAndSortedUsers.length === 0 ? (
        <div className="text-center py-16 bg-gray-800/50 rounded-xl border border-gray-700">
          <span className="material-symbols-outlined text-5xl text-gray-600 mb-3">people</span>
          <p className="text-gray-400">No users found</p>
          <button onClick={resetFilters} className="mt-3 text-orange-400 text-sm hover:underline">
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          <div className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700 overflow-x-auto">
            <table className="w-full min-w-[1200px]">
              <thead className="bg-gray-700/50">
                <tr>
                  <th className="px-4 py-3 text-left text-white text-sm">ID</th>
                  <th className="px-4 py-3 text-left text-white text-sm">Name</th>
                  <th className="px-4 py-3 text-left text-white text-sm">Phone</th>
                  <th className="px-4 py-3 text-left text-white text-sm">Email</th>
                  <th className="px-4 py-3 text-left text-white text-sm">Type</th>
                  <th className="px-4 py-3 text-center text-white text-sm">Orders</th>
                  <th className="px-4 py-3 text-right text-white text-sm">Total Spent</th>
                  <th className="px-4 py-3 text-center text-white text-sm">Status</th>
                  <th className="px-4 py-3 text-center text-white text-sm">Verified</th>
                  <th className="px-4 py-3 text-left text-white text-sm">Joined</th>
                  <th className="px-4 py-3 text-center text-white text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user, index) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="border-t border-gray-700 hover:bg-gray-700/30 transition"
                  >
                    <td className="px-4 py-3 text-gray-400 text-sm">#{user.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                          <span className="text-white text-xs font-bold">{user.name?.charAt(0) || "U"}</span>
                        </div>
                        <span className="text-white font-medium">{user.name || "N/A"}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-sm">{user.phone}</td>
                    <td className="px-4 py-3 text-gray-400 text-sm">{user.email || "N/A"}</td>
                    
                    {/* FIXED: Type dropdown with proper icons and values */}
                    <td className="px-4 py-3">
                      <div className="relative">
                        <select
                          value={user.user_type}
                          onChange={(e) => {
                            const newType = e.target.value;
                            const currentType = user.user_type;
                            if (newType !== currentType) {
                              handleChangeUserType(user.id, newType, user.name);
                            }
                          }}
                          disabled={updatingUserId === user.id}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer appearance-none pr-8 ${getTypeClass(user.user_type)} ${
                            updatingUserId === user.id ? "opacity-50 cursor-wait" : ""
                          }`}
                          style={{
                            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                            backgroundRepeat: "no-repeat",
                            backgroundPosition: "right 8px center",
                            backgroundSize: "12px"
                          }}
                        >
                          <option value="customer" className="bg-gray-800 text-green-400">
                            👤 Customer
                          </option>
                          <option value="delivery" className="bg-gray-800 text-purple-400">
                            🛵 Delivery Boy
                          </option>
                        </select>
                        {updatingUserId === user.id && (
                          <div className="absolute right-8 top-1/2 -translate-y-1/2">
                            <div className="w-3 h-3 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-4 py-3 text-center text-gray-300 text-sm font-semibold">{user.orders_count || 0}</td>
                    <td className="px-4 py-3 text-right text-orange-400 font-medium">₹{(user.total_spent || 0).toLocaleString()}</td>
                    
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleStatus(user.id, user.is_active)}
                        disabled={updatingUserId === user.id}
                        className={`px-2 py-1 rounded-full text-xs font-medium transition ${
                          user.is_active
                            ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                            : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                        } ${updatingUserId === user.id ? "opacity-50 cursor-wait" : ""}`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.is_verified ? "bg-blue-500/20 text-blue-400" : "bg-yellow-500/20 text-yellow-400"
                      }`}>
                        {user.is_verified ? "Verified" : "Pending"}
                      </span>
                    </td>
                    
                    <td className="px-4 py-3 text-gray-500 text-xs">{user.joined_date?.split(" ")[0] || "N/A"}</td>
                    
                    <td className="px-4 py-3 text-center">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleViewDetails(user.id)}
                          className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition"
                          title="View Details"
                        >
                          <span className="material-symbols-outlined text-sm">visibility</span>
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id, user.name)}
                          className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition"
                          title="Delete"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg bg-gray-700 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition"
              >
                Previous
              </button>
              <div className="flex gap-1">
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  let pageNum;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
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
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg bg-gray-700 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Confirmation Modal for Type Change */}
      <AnimatePresence>
        {showConfirmModal && pendingTypeChange && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-md w-full p-6 border border-orange-500/30"
            >
              <div className="text-center mb-4">
                <div className="w-16 h-16 mx-auto bg-orange-500/20 rounded-full flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-3xl text-orange-400">
                    swap_horiz
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white">Confirm User Type Change</h3>
                <p className="text-gray-400 text-sm mt-2">
                  Are you sure you want to change <span className="text-white font-semibold">{pendingTypeChange.userName}</span> from{' '}
                  <span className="text-orange-400 font-semibold">
                    {pendingTypeChange.newType === 'customer' ? 'Delivery Boy' : 'Customer'}
                  </span>{' '}
                  to{' '}
                  <span className="text-green-400 font-semibold">
                    {pendingTypeChange.newType === 'customer' ? 'Customer' : 'Delivery Boy'}
                  </span>?
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={confirmTypeChange}
                  className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
                >
                  Yes, Change
                </button>
                <button
                  onClick={() => {
                    setShowConfirmModal(false);
                    setPendingTypeChange(null);
                  }}
                  className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* User Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedUser && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {detailLoading ? (
                <div className="text-center py-10">
                  <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-800 pb-2">
                    <h3 className="text-2xl font-bold text-white">User Details</h3>
                    <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-white text-2xl">✕</button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 bg-gray-700/30 rounded-xl">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                        <span className="text-3xl text-white">{selectedUser.name?.charAt(0) || "U"}</span>
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-white">{selectedUser.name}</h4>
                        <p className="text-gray-400">{selectedUser.user_type === 'customer' ? 'Customer' : 'Delivery Boy'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 rounded-full text-xs ${selectedUser.is_active ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                            {selectedUser.is_active ? 'Active' : 'Inactive'}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-xs ${selectedUser.is_verified ? "bg-blue-500/20 text-blue-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                            {selectedUser.is_verified ? 'Verified' : 'Unverified'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-700/30 rounded-xl p-3"><p className="text-gray-400 text-xs">Phone Number</p><p className="text-white font-medium">{selectedUser.phone}</p></div>
                      <div className="bg-gray-700/30 rounded-xl p-3"><p className="text-gray-400 text-xs">Email</p><p className="text-white font-medium">{selectedUser.email || "N/A"}</p></div>
                      <div className="bg-gray-700/30 rounded-xl p-3"><p className="text-gray-400 text-xs">Total Orders</p><p className="text-white font-medium">{selectedUser.orders_count || 0}</p></div>
                      <div className="bg-gray-700/30 rounded-xl p-3"><p className="text-gray-400 text-xs">Total Spent</p><p className="text-orange-400 font-bold">₹{(selectedUser.total_spent || 0).toLocaleString()}</p></div>
                      <div className="bg-gray-700/30 rounded-xl p-3"><p className="text-gray-400 text-xs">Joined Date</p><p className="text-white text-sm">{selectedUser.joined_date}</p></div>
                      <div className="bg-gray-700/30 rounded-xl p-3"><p className="text-gray-400 text-xs">Last Login</p><p className="text-white text-sm">{selectedUser.last_login}</p></div>
                    </div>

                    {selectedUser.orders && selectedUser.orders.length > 0 && (
                      <div>
                        <h4 className="text-white font-bold mb-3">Recent Orders</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {selectedUser.orders.slice(0, 5).map((order) => (
                            <div key={order.id} className="bg-gray-700/30 rounded-xl p-3 flex justify-between items-center">
                              <div><p className="text-white text-sm">Order #{order.id}</p><p className="text-gray-400 text-xs">{order.created_at}</p></div>
                              <div className="text-right"><p className="text-orange-400 font-bold">₹{order.total_price.toLocaleString()}</p><p className={`text-xs ${order.status === 'delivered' ? 'text-green-400' : 'text-yellow-400'}`}>{order.status}</p></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUsers;