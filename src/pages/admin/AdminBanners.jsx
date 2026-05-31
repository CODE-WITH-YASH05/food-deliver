import { useState } from "react";
import { motion } from "framer-motion";
import { useAdminBanner } from "../../../service/admin/hook/useAdminBanner";

const AdminBanners = () => {
  const {
    banners,
    loading,
    error,
    addBanner,
    updateBanner,
    deleteBanner,
    toggleBanner,
  } = useAdminBanner();

  const [editingBanner, setEditingBanner] = useState(null);
  const handleEdit = (banner) => {
    setEditingBanner(banner);

    setFormData({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      button_text: banner.button_text || "Explore",
      button_link: banner.button_link || "/",
      image: null,
    });

    setImagePreview(
      banner.image ? `http://127.0.0.1:8000${banner.image}` : null,
    );

    setShowModal(true);
  };
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    button_text: "Explore Now",
    button_link: "/",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let result;

    if (editingBanner) {
      result = await updateBanner(editingBanner.id, formData);
    } else {
      if (!formData.image) {
        alert("Please select image");
        return;
      }

      result = await addBanner(formData);
    }

    if (result.success) {
      setShowModal(false);

      setEditingBanner(null);

      setFormData({
        title: "",
        subtitle: "",
        button_text: "Explore Now",
        button_link: "/",
        image: null,
      });

      setImagePreview(null);
    } else {
      alert(result.error || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this banner?")) {
      const result = await deleteBanner(id);
      if (!result.success) {
        alert(result.error || "Failed to delete banner");
      }
    }
  };

  const handleToggle = async (id, currentStatus) => {
    const newStatus = !currentStatus;
    const result = await toggleBanner(id, newStatus);
    if (result.success) {
      console.log(
        `Banner ${id} toggled to ${newStatus ? "Active" : "Inactive"}`,
      );
    } else {
      alert(result.error || "Failed to toggle banner status");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  if (loading && banners.length === 0) {
    return (
      <div className="text-center text-white py-10">Loading banners...</div>
    );
  }

  if (error) {
    return <div className="text-center text-red-500 py-10">Error: {error}</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">
          Banners ({banners.length})
        </h2>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
        >
          + Add Banner
        </button>
      </div>

      {banners.length === 0 ? (
        <div className="text-center text-gray-400 py-10 bg-gray-800/50 rounded-xl">
          No banners found. Click "Add Banner" to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700 hover:border-orange-500/50 transition"
            >
              {banner.image && (
                <img
                  src={`http://127.0.0.1:8000${banner.image}`}
                  alt={banner.title}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/400x200?text=No+Image";
                  }}
                />
              )}
              <div className="p-4">
                <h3 className="text-white font-bold text-lg">{banner.title}</h3>
                <p className="text-gray-400 text-sm mt-1">
                  {banner.subtitle || "No subtitle"}
                </p>
                <p className="text-gray-500 text-xs mt-2">
                  Button: {banner.button_text} → {banner.button_link}
                </p>
                <div className="flex justify-between items-center mt-4">
                  <button
                    onClick={() => handleToggle(banner.id, banner.is_active)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                      banner.is_active
                        ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                        : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    }`}
                  >
                    {banner.is_active ? "Active" : "Inactive"}
                  </button>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(banner)}
                      className="text-blue-400 hover:text-blue-300 transition px-3 py-1 rounded hover:bg-blue-500/10"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(banner.id)}
                      className="text-red-400 hover:text-red-300 transition px-3 py-1 rounded hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for adding banner */}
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
                {editingBanner ? "Edit Banner" : "Add New Banner"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) =>
                    setFormData({ ...formData, subtitle: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Button Text
                </label>
                <input
                  type="text"
                  value={formData.button_text}
                  onChange={(e) =>
                    setFormData({ ...formData, button_text: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Button Link
                </label>
                <input
                  type="text"
                  value={formData.button_link}
                  onChange={(e) =>
                    setFormData({ ...formData, button_link: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Image *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full text-white text-sm"
                  required
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-24 h-24 rounded-lg object-cover mt-2 border border-gray-600"
                  />
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600"
                >
                  {editingBanner ? "Update Banner" : "Add Banner"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingBanner(null);
                  }}
                  className="flex-1 py-2 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600"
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

export default AdminBanners;
