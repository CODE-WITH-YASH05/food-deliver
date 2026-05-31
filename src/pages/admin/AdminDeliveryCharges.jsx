// pages/admin/AdminDeliveryCharges.jsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminDelivery } from "../../../service/admin/hook/useAdminDeliveryBoy";

const AdminDeliveryCharges = () => {
  const {
    deliveryCharges,
    loading,
    createDeliveryCharge,
    updateDeliveryCharge,
    deleteDeliveryCharge,
    fetchDeliveryCharges,
  } = useAdminDelivery();

  const [showModal, setShowModal] = useState(false);
  const [editingCharge, setEditingCharge] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    min_km: "",
    max_km: "",
    charge: "",
    is_free: false,
  });

  useEffect(() => {
    fetchDeliveryCharges();
  }, [fetchDeliveryCharges]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.min_km || !formData.max_km) {
      alert("Please fill all required fields");
      return;
    }

    if (parseFloat(formData.min_km) >= parseFloat(formData.max_km)) {
      alert("Minimum KM must be less than Maximum KM");
      return;
    }

    let result;
    if (editingCharge) {
      result = await updateDeliveryCharge(editingCharge.id, formData);
    } else {
      result = await createDeliveryCharge(formData);
    }

    if (result.success) {
      setShowModal(false);
      setEditingCharge(null);
      setFormData({ min_km: "", max_km: "", charge: "", is_free: false });
      alert(
        editingCharge ? "Delivery charge updated!" : "Delivery charge created!",
      );
    } else {
      alert(result.error || "Operation failed");
    }
  };

  const handleDelete = async (id, range) => {
    if (window.confirm(`Delete delivery charge for ${range}?`)) {
      const result = await deleteDeliveryCharge(id);
      if (result.success) {
        alert("Delivery charge deleted!");
      } else {
        alert(result.error || "Failed to delete");
      }
    }
  };

  const handleEdit = (charge) => {
    setEditingCharge(charge);
    setFormData({
      min_km: charge.min_km,
      max_km: charge.max_km,
      charge: charge.charge,
      is_free: charge.is_free,
    });
    setShowModal(true);
  };

  const filteredCharges = deliveryCharges.filter((charge) =>
    `${charge.min_km}-${charge.max_km} km`
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
  );

  if (loading && deliveryCharges.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/80">Loading delivery charges...</p>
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
            Delivery Charges Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Configure delivery charges based on distance
          </p>
        </div>
        <button
          onClick={() => {
            setEditingCharge(null);
            setFormData({ min_km: "", max_km: "", charge: "", is_free: false });
            setShowModal(true);
          }}
          className="px-4 py-2 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Add Delivery Charge
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-4">
          <p className="text-white/80 text-sm">Total Slabs</p>
          <p className="text-white text-2xl font-bold">
            {deliveryCharges.length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-4">
          <p className="text-white/80 text-sm">Active Slabs</p>
          <p className="text-white text-2xl font-bold">
            {deliveryCharges.filter((c) => c.is_active).length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-4">
          <p className="text-white/80 text-sm">Free Delivery Slabs</p>
          <p className="text-white text-2xl font-bold">
            {deliveryCharges.filter((c) => c.is_free).length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-4">
          <p className="text-white/80 text-sm">Max Distance</p>
          <p className="text-white text-2xl font-bold">
            {Math.max(...deliveryCharges.map((c) => c.max_km), 0)} km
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
            placeholder="Search by distance range..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          />
        </div>
      </div>

      {/* Delivery Charges Table */}
      {filteredCharges.length === 0 ? (
        <div className="text-center py-16 bg-gray-800/50 rounded-xl border border-gray-700">
          <span className="material-symbols-outlined text-5xl text-gray-600 mb-3">
            local_shipping
          </span>
          <p className="text-gray-400">No delivery charges configured</p>
          <p className="text-gray-500 text-sm mt-1">
            Click "Add Delivery Charge" to create your first slab
          </p>
        </div>
      ) : (
        <div className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700/50">
                <tr>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Slab
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Distance Range
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Charge (₹)
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center text-white text-sm">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCharges.map((charge, idx) => (
                  <motion.tr
                    key={charge.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="border-t border-gray-700 hover:bg-gray-700/30 transition"
                  >
                    <td className="px-4 py-3 text-white text-sm font-medium">
                      Slab #{idx + 1}
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-sm">
                      {charge.min_km} - {charge.max_km} km
                    </td>
                    <td className="px-4 py-3">
                      {charge.is_free ? (
                        <span className="text-green-400 font-medium">FREE</span>
                      ) : (
                        <span className="text-orange-400 font-medium">
                          ₹{charge.charge}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${charge.is_free ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"}`}
                      >
                        {charge.is_free ? "Free Delivery" : "Paid Delivery"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${charge.is_active ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
                      >
                        {charge.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleEdit(charge)}
                          className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition"
                          title="Edit"
                        >
                          <span className="material-symbols-outlined text-sm">
                            edit
                          </span>
                        </button>
                        <button
                          onClick={() =>
                            handleDelete(
                              charge.id,
                              `${charge.min_km}-${charge.max_km} km`,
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
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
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
                  {editingCharge
                    ? "Edit Delivery Charge"
                    : "Add Delivery Charge"}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Min KM *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.min_km}
                      onChange={(e) =>
                        setFormData({ ...formData, min_km: e.target.value })
                      }
                      className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Max KM *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.max_km}
                      onChange={(e) =>
                        setFormData({ ...formData, max_km: e.target.value })
                      }
                      className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Delivery Charge (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.charge}
                    onChange={(e) =>
                      setFormData({ ...formData, charge: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    disabled={formData.is_free}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_free}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          is_free: e.target.checked,
                          charge: e.target.checked ? 0 : formData.charge,
                        })
                      }
                      className="w-4 h-4 text-orange-500 rounded"
                    />
                    <span className="text-sm text-gray-400">Free Delivery</span>
                  </label>
                </div>

                {formData.min_km &&
                  formData.max_km &&
                  parseFloat(formData.min_km) >=
                    parseFloat(formData.max_km) && (
                    <p className="text-red-400 text-xs">
                      Min KM must be less than Max KM
                    </p>
                  )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
                  >
                    {editingCharge ? "Update" : "Create"}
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
    </div>
  );
};

export default AdminDeliveryCharges;
