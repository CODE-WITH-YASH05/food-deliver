import { useState } from "react";
import { motion } from "framer-motion";
import { useAdminFlashSale } from "../../../service/admin/hook/useAdminFlashSale";

const AdminFlashSales = () => {
  const {
    flashSales,
    loading,
    error,
    addFlashSale,
    updateFlashSale,
    deleteFlashSale,
    toggleFlashSale,
  } = useAdminFlashSale();
  const [showModal, setShowModal] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [filter, setFilter] = useState("all"); // all, active, inactive
  const [formData, setFormData] = useState({
    text: "",
    is_active: true,
    order: 0,
  });

  // Filter flash sales based on selected filter
  const filteredFlashSales = flashSales.filter((sale) => {
    if (filter === "active") return sale.is_active === true;
    if (filter === "inactive") return sale.is_active === false;
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.text.trim()) {
      alert("Please enter sale text");
      return;
    }

    let result;
    if (editingSale) {
      result = await updateFlashSale(editingSale.id, formData);
    } else {
      result = await addFlashSale(formData);
    }

    if (result.success) {
      setShowModal(false);
      setEditingSale(null);
      setFormData({ text: "", is_active: true, order: 0 });
      alert(
        editingSale
          ? "Flash sale updated successfully!"
          : "Flash sale added successfully!",
      );
    } else {
      alert(result.error || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this flash sale?")) {
      const result = await deleteFlashSale(id);
      if (result.success) {
        alert("Flash sale deleted successfully!");
      } else {
        alert(result.error || "Failed to delete flash sale");
      }
    }
  };

  const handleToggle = async (id, currentStatus) => {
    const newStatus = !currentStatus;
    const result = await toggleFlashSale(id, newStatus);
    if (result.success) {
      console.log(
        `Flash sale ${id} toggled to ${newStatus ? "Active" : "Inactive"}`,
      );
    } else {
      alert(result.error || "Failed to toggle flash sale status");
    }
  };

  const handleEdit = (sale) => {
    setEditingSale(sale);
    setFormData({
      text: sale.text,
      is_active: sale.is_active,
      order: sale.order || 0,
    });
    setShowModal(true);
  };

  if (loading && flashSales.length === 0) {
    return (
      <div className="text-center text-white py-10">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        <p className="mt-2">Loading flash sales...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-500 py-10">Error: {error}</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">
          Flash Sales ({filteredFlashSales.length})
        </h2>
        <button
          onClick={() => {
            setEditingSale(null);
            setFormData({
              text: "",
              is_active: true,
              order: flashSales.length,
            });
            setShowModal(true);
          }}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
        >
          + Add Flash Sale
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-lg transition ${
            filter === "all"
              ? "bg-orange-500 text-white"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          All ({flashSales.length})
        </button>
        <button
          onClick={() => setFilter("active")}
          className={`px-4 py-2 rounded-lg transition ${
            filter === "active"
              ? "bg-green-500 text-white"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          Active ({flashSales.filter((s) => s.is_active).length})
        </button>
        <button
          onClick={() => setFilter("inactive")}
          className={`px-4 py-2 rounded-lg transition ${
            filter === "inactive"
              ? "bg-red-500 text-white"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          Inactive ({flashSales.filter((s) => !s.is_active).length})
        </button>
      </div>

      {filteredFlashSales.length === 0 ? (
        <div className="text-center text-gray-400 py-10 bg-gray-800/50 rounded-xl">
          {filter === "all" &&
            "No flash sales found. Click 'Add Flash Sale' to create one."}
          {filter === "active" && "No active flash sales found."}
          {filter === "inactive" && "No inactive flash sales found."}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFlashSales.map((sale, index) => (
            <motion.div
              key={sale.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gray-800/50 rounded-xl p-4 border transition flex justify-between items-center ${
                sale.is_active
                  ? "border-green-500/30 hover:border-green-500/50"
                  : "border-red-500/30 hover:border-red-500/50 opacity-70"
              }`}
            >
              <div className="flex-1">
                <p className="text-white font-medium">
                  {sale.text}
                  {!sale.is_active && (
                    <span className="ml-2 text-xs text-red-400">
                      (Inactive)
                    </span>
                  )}
                </p>
                <div className="flex gap-4 mt-1">
                  <p className="text-xs text-gray-400">
                    Order: {sale.order || index + 1}
                  </p>
                  <p className="text-xs text-gray-400">ID: {sale.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleToggle(sale.id, sale.is_active)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    sale.is_active
                      ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                      : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                  }`}
                >
                  {sale.is_active ? "Active" : "Inactive"}
                </button>
                <button
                  onClick={() => handleEdit(sale)}
                  className="text-blue-400 hover:text-blue-300 transition px-2 py-1 rounded hover:bg-blue-500/10"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(sale.id)}
                  className="text-red-400 hover:text-red-300 transition px-2 py-1 rounded hover:bg-red-500/10"
                >
                  🗑️ Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal for adding/editing flash sale */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setShowModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">
                {editingSale ? "Edit Flash Sale" : "Add New Flash Sale"}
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
                  Sale Text *
                </label>
                <input
                  type="text"
                  value={formData.text}
                  onChange={(e) =>
                    setFormData({ ...formData, text: e.target.value })
                  }
                  placeholder="e.g., 50% OFF on all items!"
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={formData.order}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      order: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Lower numbers appear first
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) =>
                      setFormData({ ...formData, is_active: e.target.checked })
                    }
                    className="w-4 h-4 text-orange-500 rounded"
                  />
                  <span className="text-sm text-gray-400">Active</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
                >
                  {editingSale ? "Update Flash Sale" : "Add Flash Sale"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminFlashSales;
