// pages/admin/AdminDeliveryBoys.jsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminDelivery } from "../../../service/admin/hook/useAdminDeliveryBOy";

const AdminDeliveryBoys = () => {
  const {
    deliveryBoys,
    loading,
    createDeliveryBoy,
    updateDeliveryBoy,
    toggleDeliveryBoyStatus,
    deleteDeliveryBoy,
    fetchDeliveryBoys,
  } = useAdminDelivery();

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedBoy, setSelectedBoy] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
  });
  const [editFormData, setEditFormData] = useState({
    name: "",
    phone: "",
    email: "",
    vehicle_name: "",
    vehicle_number: "",
    license_number: "",
    aadhaar_number: "",
    is_online: false,
    is_verified: false,
  });

  useEffect(() => {
    fetchDeliveryBoys();
  }, [fetchDeliveryBoys]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.password) {
      alert("Please fill all required fields");
      return;
    }

    const result = await createDeliveryBoy(formData);
    if (result.success) {
      setShowModal(false);
      setFormData({ name: "", phone: "", email: "", password: "" });
      alert("Delivery boy created successfully!");
    } else {
      alert(result.error || "Operation failed");
    }
  };

  const handleUpdateStatus = async (id, currentStatus) => {
    const newStatus = !currentStatus;
    const result = await toggleDeliveryBoyStatus(id, newStatus);
    if (result.success) {
      alert(
        `Delivery boy ${newStatus ? "activated" : "deactivated"} successfully!`,
      );
    } else {
      alert(result.error || "Failed to update status");
    }
  };

  const handleUpdateProfile = async () => {
    if (!selectedBoy) return;
    const result = await updateDeliveryBoy(selectedBoy.id, editFormData);
    if (result.success) {
      setShowEditModal(false);
      setSelectedBoy(null);
      alert("Profile updated successfully!");
    } else {
      alert(result.error || "Failed to update profile");
    }
  };

  const handleEditClick = (boy) => {
    setSelectedBoy(boy);
    setEditFormData({
      name: boy.name || "",
      phone: boy.phone || "",
      email: boy.email || "",
      vehicle_name: boy.vehicle_name || "",
      vehicle_number: boy.vehicle_number || "",
      license_number: boy.license_number || "",
      aadhaar_number: boy.aadhaar_number || "",
      is_online: boy.is_online || false,
      is_verified: boy.is_verified || false,
    });
    setShowEditModal(true);
  };

  const filteredBoys = deliveryBoys.filter((boy) => {
    const matchesSearch =
      boy.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      boy.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      boy.email?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Calculate stats
  const totalBoys = deliveryBoys.length;
  const onlineBoys = deliveryBoys.filter((b) => b.is_online === true).length;
  const verifiedBoys = deliveryBoys.filter(
    (b) => b.is_verified === true,
  ).length;
  const totalDeliveries = deliveryBoys.reduce(
    (sum, b) => sum + (b.total_deliveries || 0),
    0,
  );
  const totalEarnings = deliveryBoys.reduce(
    (sum, b) => sum + (b.total_earnings || 0),
    0,
  );

  if (loading && deliveryBoys.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/80">Loading delivery boys...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Delivery Boys Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage delivery partners, track performance
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg transition flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Add Delivery Boy
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-4 shadow-lg">
          <p className="text-white/80 text-sm">Total Boys</p>
          <p className="text-white text-2xl font-bold">{totalBoys}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-4 shadow-lg">
          <p className="text-white/80 text-sm">Online</p>
          <p className="text-white text-2xl font-bold">{onlineBoys}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-4 shadow-lg">
          <p className="text-white/80 text-sm">Verified</p>
          <p className="text-white text-2xl font-bold">{verifiedBoys}</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-4 shadow-lg">
          <p className="text-white/80 text-sm">Total Deliveries</p>
          <p className="text-white text-2xl font-bold">{totalDeliveries}</p>
        </div>
        <div className="bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl p-4 shadow-lg">
          <p className="text-white/80 text-sm">Total Earnings</p>
          <p className="text-white text-2xl font-bold">
            ₹{totalEarnings.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            search
          </span>
          <input
            type="text"
            placeholder="Search by name, phone or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          />
        </div>
      </div>

      {/* Delivery Boys Table */}
      {filteredBoys.length === 0 ? (
        <div className="text-center py-16 bg-gray-800/50 rounded-xl border border-gray-700">
          <span className="material-symbols-outlined text-5xl text-gray-600 mb-3">
            delivery_dining
          </span>
          <p className="text-gray-400">No delivery boys found</p>
          <p className="text-gray-500 text-sm mt-1">
            Click "Add Delivery Boy" to create your first delivery partner
          </p>
        </div>
      ) : (
        <div className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead className="bg-gray-700/50">
                <tr>
                  <th className="px-4 py-3 text-left text-white text-sm">ID</th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Vehicle
                  </th>
                  <th className="px-4 py-3 text-center text-white text-sm">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center text-white text-sm">
                    Verified
                  </th>
                  <th className="px-4 py-3 text-center text-white text-sm">
                    Deliveries
                  </th>
                  <th className="px-4 py-3 text-right text-white text-sm">
                    Earnings
                  </th>
                  <th className="px-4 py-3 text-center text-white text-sm">
                    Rating
                  </th>
                  <th className="px-4 py-3 text-center text-white text-sm">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBoys.map((boy, idx) => (
                  <motion.tr
                    key={boy.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="border-t border-gray-700 hover:bg-gray-700/30 transition"
                  >
                    <td className="px-4 py-3 text-gray-400 text-sm">
                      #{boy.id}
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-white font-medium">{boy.name}</p>
                        {boy.vehicle_name && (
                          <p className="text-gray-500 text-xs">
                            {boy.vehicle_name}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-sm">
                      {boy.phone}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-sm">
                      {boy.email || "N/A"}
                    </td>
                    <td className="px-4 py-3">
                      {boy.vehicle_number ? (
                        <div>
                          <p className="text-gray-300 text-sm">
                            {boy.vehicle_number}
                          </p>
                          {boy.license_number && (
                            <p className="text-gray-500 text-xs">
                              Lic: {boy.license_number}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-500 text-xs">Not added</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() =>
                          handleUpdateStatus(boy.id, boy.is_online)
                        }
                        className={`px-2 py-1 rounded-full text-xs font-medium transition ${
                          boy.is_online
                            ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                            : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                        }`}
                      >
                        {boy.is_online ? "Online" : "Offline"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          boy.is_verified
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {boy.is_verified ? "Verified" : "Pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-300 text-sm">
                      {boy.total_deliveries || 0}
                    </td>
                    <td className="px-4 py-3 text-right text-green-400 text-sm">
                      ₹{(boy.total_earnings || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center text-yellow-400 text-sm">
                      {boy.rating || 5.0} ★
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleEditClick(boy)}
                          className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition"
                          title="Edit Profile"
                        >
                          <span className="material-symbols-outlined text-sm">
                            edit
                          </span>
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Delivery Boy Modal */}
      <AnimatePresence>
        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
            onClick={() => setShowModal(false)}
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
                  Add Delivery Boy
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-medium hover:shadow-lg transition"
                  >
                    Create Delivery Boy
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditModal && selectedBoy && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto"
            onClick={() => setShowEditModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">
                  Edit Delivery Boy Profile
                </h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, name: e.target.value })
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
                    value={editFormData.phone}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        phone: e.target.value,
                      })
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
                    value={editFormData.email}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        email: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>

                <div className="border-t border-gray-700 pt-4 mt-2">
                  <h4 className="text-white font-semibold mb-3">
                    Vehicle Details
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Vehicle Name
                      </label>
                      <input
                        type="text"
                        value={editFormData.vehicle_name}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            vehicle_name: e.target.value,
                          })
                        }
                        placeholder="e.g., Honda Activa"
                        className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Vehicle Number
                      </label>
                      <input
                        type="text"
                        value={editFormData.vehicle_number}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            vehicle_number: e.target.value,
                          })
                        }
                        placeholder="e.g., KA-01-AB-1234"
                        className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        License Number
                      </label>
                      <input
                        type="text"
                        value={editFormData.license_number}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            license_number: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Aadhaar Number
                      </label>
                      <input
                        type="text"
                        value={editFormData.aadhaar_number}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            aadhaar_number: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-700 pt-4 mt-2">
                  <h4 className="text-white font-semibold mb-3">Status</h4>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editFormData.is_online}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            is_online: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-orange-500 rounded"
                      />
                      <span className="text-sm text-gray-400">Online</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editFormData.is_verified}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            is_verified: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-orange-500 rounded"
                      />
                      <span className="text-sm text-gray-400">Verified</span>
                    </label>
                  </div>
                </div>

                <div className="bg-gray-700/30 rounded-xl p-3 mt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Total Deliveries</span>
                    <span className="text-white">
                      {selectedBoy.total_deliveries || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-gray-400">Total Earnings</span>
                    <span className="text-green-400">
                      ₹{(selectedBoy.total_earnings || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-gray-400">Rating</span>
                    <span className="text-yellow-400">
                      {selectedBoy.rating || 5.0} ★
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleUpdateProfile}
                    className="flex-1 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-medium hover:shadow-lg transition"
                  >
                    Update Profile
                  </button>
                  <button
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDeliveryBoys;
