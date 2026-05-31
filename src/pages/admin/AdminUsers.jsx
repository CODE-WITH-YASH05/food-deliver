import { useState } from "react";
import { motion } from "framer-motion";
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
  } = useAdminUser();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  // Filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === "all" || user.user_type === filterType;

    return matchesSearch && matchesType;
  });

  const handleViewDetails = async (userId) => {
    setDetailLoading(true);
    await fetchUserDetail(userId);
    setDetailLoading(false);
    setShowDetailModal(true);
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const result = await updateUserStatus(userId, {
      is_active: !currentStatus,
    });
    if (result.success) {
      alert(
        `User ${!currentStatus ? "activated" : "deactivated"} successfully!`,
      );
    } else {
      alert(result.error || "Failed to update user status");
    }
  };

  const handleChangeUserType = async (userId, newType) => {
    const result = await updateUserStatus(userId, { user_type: newType });
    if (result.success) {
      alert(`User type changed to ${newType}!`);
    } else {
      alert(result.error || "Failed to update user type");
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${userName}"? This action cannot be undone.`,
      )
    ) {
      const result = await deleteUser(userId);
      if (result.success) {
        alert("User deleted successfully!");
      } else {
        alert(result.error || "Failed to delete user");
      }
    }
  };

  const statsCards = [
    {
      title: "Total Users",
      value: stats.total,
      icon: "people",
      color: "from-blue-500 to-cyan-500",
    },
    {
      title: "Customers",
      value: stats.customers,
      icon: "person",
      color: "from-green-500 to-emerald-500",
    },
    {
      title: "Delivery Boys",
      value: stats.delivery,
      icon: "delivery_dining",
      color: "from-purple-500 to-pink-500",
    },
    {
      title: "Active Users",
      value: stats.active,
      icon: "check_circle",
      color: "from-teal-500 to-green-500",
    },
    {
      title: "Inactive",
      value: stats.inactive,
      icon: "block",
      color: "from-red-500 to-orange-500",
    },
    {
      title: "Verified",
      value: stats.verified,
      icon: "verified",
      color: "from-indigo-500 to-blue-500",
    },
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">User Management</h1>
          <p className="text-gray-400 mt-1">Manage all registered users</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              search
            </span>
            <input
              type="text"
              placeholder="Search by name, phone, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none w-64"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">All Users</option>
            <option value="customer">Customers</option>
            <option value="delivery">Delivery Boys</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`bg-gradient-to-r ${stat.color} rounded-xl p-4`}
          >
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-white text-2xl">
                {stat.icon}
              </span>
              <span className="text-white text-2xl font-bold">
                {stat.value}
              </span>
            </div>
            <p className="text-white/80 text-xs mt-2">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Users Table */}
      {filteredUsers.length === 0 ? (
        <div className="text-center text-gray-400 py-10 bg-gray-800/50 rounded-xl">
          {searchTerm
            ? "No users found matching your search."
            : "No users found."}
        </div>
      ) : (
        <div className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700 overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="px-4 py-3 text-left text-white text-sm">ID</th>
                <th className="px-4 py-3 text-left text-white text-sm">Name</th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">Type</th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Orders
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Total Spent
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Joined
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user, index) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className="border-t border-gray-700 hover:bg-gray-700/30 transition"
                >
                  <td className="px-4 py-3 text-gray-400 text-sm">{user.id}</td>
                  <td className="px-4 py-3 text-white font-medium">
                    {user.name || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-gray-300 text-sm">
                    {user.phone}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-sm">
                    {user.email || "N/A"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={user.user_type}
                      onChange={(e) =>
                        handleChangeUserType(user.id, e.target.value)
                      }
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.user_type === "customer"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-purple-500/20 text-purple-400"
                      }`}
                    >
                      <option value="customer">Customer</option>
                      <option value="delivery">Delivery Boy</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-gray-300 text-sm">
                    {user.orders_count || 0}
                  </td>
                  <td className="px-4 py-3 text-orange-400 font-medium">
                    ₹{(user.total_spent || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() =>
                        handleToggleStatus(user.id, user.is_active)
                      }
                      className={`px-2 py-1 rounded-full text-xs font-medium transition ${
                        user.is_active
                          ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                          : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      }`}
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {user.joined_date?.split(" ")[0] || "N/A"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewDetails(user.id)}
                        className="text-blue-400 hover:text-blue-300 transition"
                      >
                        <span className="material-symbols-outlined text-sm">
                          visibility
                        </span>
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        className="text-red-400 hover:text-red-300 transition"
                      >
                        <span className="material-symbols-outlined text-sm">
                          delete
                        </span>
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* User Detail Modal */}
      {showDetailModal && selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setShowDetailModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-2xl font-bold text-white">
                    User Details
                  </h3>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="text-gray-400 hover:text-white text-2xl"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-gray-700/30 rounded-xl">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                      <span className="text-3xl text-white">
                        {selectedUser.name?.charAt(0) || "U"}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white">
                        {selectedUser.name}
                      </h4>
                      <p className="text-gray-400">
                        {selectedUser.user_type === "customer"
                          ? "Customer"
                          : "Delivery Boy"}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${selectedUser.is_active ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
                        >
                          {selectedUser.is_active ? "Active" : "Inactive"}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${selectedUser.is_verified ? "bg-blue-500/20 text-blue-400" : "bg-yellow-500/20 text-yellow-400"}`}
                        >
                          {selectedUser.is_verified ? "Verified" : "Unverified"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-700/30 rounded-xl p-3">
                      <p className="text-gray-400 text-xs">Phone Number</p>
                      <p className="text-white font-medium">
                        {selectedUser.phone}
                      </p>
                    </div>
                    <div className="bg-gray-700/30 rounded-xl p-3">
                      <p className="text-gray-400 text-xs">Email</p>
                      <p className="text-white font-medium">
                        {selectedUser.email}
                      </p>
                    </div>
                    <div className="bg-gray-700/30 rounded-xl p-3">
                      <p className="text-gray-400 text-xs">Total Orders</p>
                      <p className="text-white font-medium">
                        {selectedUser.orders_count || 0}
                      </p>
                    </div>
                    <div className="bg-gray-700/30 rounded-xl p-3">
                      <p className="text-gray-400 text-xs">Total Spent</p>
                      <p className="text-orange-400 font-bold">
                        ₹{(selectedUser.total_spent || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-gray-700/30 rounded-xl p-3">
                      <p className="text-gray-400 text-xs">Joined Date</p>
                      <p className="text-white text-sm">
                        {selectedUser.joined_date}
                      </p>
                    </div>
                    <div className="bg-gray-700/30 rounded-xl p-3">
                      <p className="text-gray-400 text-xs">Last Login</p>
                      <p className="text-white text-sm">
                        {selectedUser.last_login}
                      </p>
                    </div>
                  </div>

                  {selectedUser.orders && selectedUser.orders.length > 0 && (
                    <div>
                      <h4 className="text-white font-bold mb-3">
                        Recent Orders
                      </h4>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {selectedUser.orders.slice(0, 5).map((order) => (
                          <div
                            key={order.id}
                            className="bg-gray-700/30 rounded-xl p-3 flex justify-between items-center"
                          >
                            <div>
                              <p className="text-white text-sm">
                                Order #{order.id}
                              </p>
                              <p className="text-gray-400 text-xs">
                                {order.created_at}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-orange-400 font-bold">
                                ₹{order.total_price.toLocaleString()}
                              </p>
                              <p
                                className={`text-xs ${order.status === "delivered" ? "text-green-400" : "text-yellow-400"}`}
                              >
                                {order.status}
                              </p>
                            </div>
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
    </div>
  );
};

export default AdminUsers;
