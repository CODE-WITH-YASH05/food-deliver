import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import useLocation from "../../service/users/hook/useLocation";

const AddressPage = () => {
  const {
    locations,
    loading,
    currentLocation,
    addLocation,
    updateLocation,
    deleteLocation,
    setAsDefault,
    getCurrentLocation,
    fetchLocations,
  } = useLocation();

  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [showCurrentLocationModal, setShowCurrentLocationModal] =
    useState(false);
  const [formData, setFormData] = useState({
    title: "",
    full_name: "",
    phone: "",
    location_type: "home",
    address: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    latitude: 0,
    longitude: 0,
    delivery_note: "",
    is_default: false,
  });

  // Fetch locations when component mounts
  useEffect(() => {
    fetchLocations();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.address) {
      alert("Please enter address");
      return;
    }

    let result;
    if (editingAddress) {
      result = await updateLocation(editingAddress.id, formData);
    } else {
      result = await addLocation(formData);
    }

    if (result.success) {
      setShowModal(false);
      setEditingAddress(null);
      setFormData({
        title: "",
        full_name: "",
        phone: "",
        location_type: "home",
        address: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
        latitude: 0,
        longitude: 0,
        delivery_note: "",
        is_default: false,
      });
      alert(editingAddress ? "Address updated!" : "Address added!");
    } else {
      alert(result.error || "Operation failed");
    }
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Delete "${title}" address?`)) {
      const result = await deleteLocation(id);
      if (result.success) {
        alert("Address deleted!");
      } else {
        alert(result.error || "Failed to delete");
      }
    }
  };

  const handleEdit = (address) => {
    setEditingAddress(address);
    setFormData({
      title: address.title || "",
      full_name: address.full_name || "",
      phone: address.phone || "",
      location_type: address.location_type || "home",
      address: address.address || "",
      landmark: address.landmark || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      latitude: address.latitude || 0,
      longitude: address.longitude || 0,
      delivery_note: address.delivery_note || "",
      is_default: address.is_default || false,
    });
    setShowModal(true);
  };

  const handleSetDefault = async (id) => {
    const result = await setAsDefault(id);
    if (result.success) {
      alert("Default address updated!");
    } else {
      alert(result.error || "Failed to set default");
    }
  };

  const handleUseCurrentLocation = async () => {
    try {
      const location = await getCurrentLocation();
      setShowCurrentLocationModal(true);
      setFormData({
        ...formData,
        latitude: location.latitude,
        longitude: location.longitude,
        address: "Current Location",
        title: "My Location",
      });
    } catch (err) {
      console.error("Location Error:", err);
      alert("Unable to get your location. Please enable location services.");
    }
  };

  const locationTypes = [
    { value: "home", label: "🏠 Home", icon: "home" },
    { value: "office", label: "💼 Office", icon: "business" },
    { value: "college", label: "🎓 College", icon: "school" },
    { value: "other", label: "📍 Other", icon: "place" },
  ];

  // Get location icon based on type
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

  if (loading && locations.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/80 text-lg">Loading your addresses...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Main Content with pt-28 for navbar spacing */}
      <main className="pt-28 pb-24 min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl mb-5 shadow-lg">
              <span className="material-symbols-outlined text-4xl text-white">
                location_on
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
              My Addresses
            </h1>
            <p className="text-gray-400 mt-2">Manage your delivery locations</p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap justify-center gap-4 mb-10"
          >
            <button
              onClick={handleUseCurrentLocation}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">
                my_location
              </span>
              Use Current Location
            </button>
            <button
              onClick={() => {
                setEditingAddress(null);
                setFormData({
                  title: "",
                  full_name: "",
                  phone: "",
                  location_type: "home",
                  address: "",
                  landmark: "",
                  city: "",
                  state: "",
                  pincode: "",
                  latitude: 0,
                  longitude: 0,
                  delivery_note: "",
                  is_default: locations.length === 0,
                });
                setShowModal(true);
              }}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              Add New Address
            </button>
          </motion.div>

          {/* Current Location Card */}
          {currentLocation && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-8 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-5 border border-blue-500/30 backdrop-blur-sm"
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl text-blue-400">
                    gps_fixed
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-white font-semibold text-lg">
                    Current Location
                  </p>
                  <p className="text-gray-400 text-sm">
                    Lat: {currentLocation.latitude?.toFixed(6)}, Lng:{" "}
                    {currentLocation.longitude?.toFixed(6)}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setFormData({
                      ...formData,
                      latitude: currentLocation.latitude,
                      longitude: currentLocation.longitude,
                      address: "Current Location",
                      title: "My Location",
                    });
                    setShowModal(true);
                  }}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl text-sm font-medium hover:scale-105 transition"
                >
                  Save as Address
                </button>
              </div>
            </motion.div>
          )}

          {/* Address List */}
          {locations.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20 bg-gray-800/30 backdrop-blur-sm rounded-3xl border border-gray-700"
            >
              <div className="w-24 h-24 mx-auto bg-gray-700/50 rounded-full flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-5xl text-gray-500">
                  location_off
                </span>
              </div>
              <p className="text-gray-400 text-lg">No addresses saved yet</p>
              <p className="text-gray-500 text-sm mt-2">
                Click "Add New Address" to save your first delivery location
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {locations.map((address, index) => (
                <motion.div
                  key={address.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className={`group relative bg-gray-800/40 backdrop-blur-sm rounded-2xl p-5 border transition-all duration-300 ${
                    address.is_default
                      ? "border-orange-500/50 bg-orange-500/5 shadow-lg shadow-orange-500/10"
                      : "border-gray-700 hover:border-orange-500/30 hover:bg-gray-800/60"
                  }`}
                >
                  {/* Default Badge */}
                  {address.is_default && (
                    <div className="absolute -top-2 -right-2">
                      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                        Default
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          address.is_default
                            ? "bg-orange-500/20"
                            : "bg-gray-700"
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined ${
                            address.is_default
                              ? "text-orange-400"
                              : "text-gray-400"
                          }`}
                        >
                          {getLocationIcon(address.location_type)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-lg">
                          {address.title || "Address"}
                        </h3>
                        <p className="text-xs text-gray-500 capitalize">
                          {address.location_type}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(address)}
                        className="p-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition"
                      >
                        <span className="material-symbols-outlined text-sm">
                          edit
                        </span>
                      </button>
                      <button
                        onClick={() => handleDelete(address.id, address.title)}
                        className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition"
                      >
                        <span className="material-symbols-outlined text-sm">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>

                  {address.full_name && (
                    <p className="text-gray-300 text-sm font-medium flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">
                        person
                      </span>
                      {address.full_name}
                    </p>
                  )}
                  {address.phone && (
                    <p className="text-gray-400 text-xs flex items-center gap-1 mt-1">
                      <span className="material-symbols-outlined text-xs">
                        call
                      </span>
                      {address.phone}
                    </p>
                  )}

                  <div className="mt-3 pt-3 border-t border-gray-700/50">
                    <p className="text-gray-400 text-sm flex items-start gap-1">
                      <span className="material-symbols-outlined text-sm">
                        location_on
                      </span>
                      {address.address}
                    </p>
                    {address.landmark && (
                      <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">
                          flag
                        </span>
                        Landmark: {address.landmark}
                      </p>
                    )}
                    {(address.city || address.pincode) && (
                      <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">
                          location_city
                        </span>
                        {address.city} {address.pincode}
                      </p>
                    )}
                  </div>

                  {!address.is_default && (
                    <button
                      onClick={() => handleSetDefault(address.id)}
                      className="mt-4 w-full py-2 rounded-xl bg-gray-700/50 text-orange-400 text-sm font-medium hover:bg-orange-500/20 transition flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">
                        star
                      </span>
                      Set as Default
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add/Edit Address Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setShowModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-800 pb-2">
              <h3 className="text-2xl font-bold text-white">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600 transition"
              >
                <span className="text-white">✕</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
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
                    placeholder="e.g., Home, Office"
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Location Type
                  </label>
                  <select
                    value={formData.location_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        location_type: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                  >
                    {locationTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) =>
                      setFormData({ ...formData, full_name: e.target.value })
                    }
                    placeholder="Receiver's name"
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="Contact number"
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Address *
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="Street, area, colony"
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                  rows="2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Landmark
                </label>
                <input
                  type="text"
                  value={formData.landmark}
                  onChange={(e) =>
                    setFormData({ ...formData, landmark: e.target.value })
                  }
                  placeholder="Nearby landmark"
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={formData.pincode}
                    onChange={(e) =>
                      setFormData({ ...formData, pincode: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Delivery Note (Optional)
                </label>
                <textarea
                  value={formData.delivery_note}
                  onChange={(e) =>
                    setFormData({ ...formData, delivery_note: e.target.value })
                  }
                  placeholder="Gate code, floor number, etc."
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none transition"
                  rows="1"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_default}
                    onChange={(e) =>
                      setFormData({ ...formData, is_default: e.target.checked })
                    }
                    className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-400">
                    Set as default address
                  </span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300"
                >
                  {editingAddress ? "Update Address" : "Save Address"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 bg-gray-700 text-white rounded-xl font-semibold hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Current Location Modal */}
      {showCurrentLocationModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setShowCurrentLocationModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-4">
              <div className="w-20 h-20 mx-auto bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <span className="material-symbols-outlined text-4xl text-white">
                  my_location
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white">
                Use Current Location?
              </h3>
              <p className="text-gray-400 text-sm mt-2">
                Do you want to save your current location as a delivery address?
              </p>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCurrentLocationModal(false);
                  setShowModal(true);
                }}
                className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:shadow-lg transition"
              >
                Yes, Save
              </button>
              <button
                onClick={() => setShowCurrentLocationModal(false)}
                className="flex-1 py-3 bg-gray-700 text-white rounded-xl font-semibold hover:bg-gray-600 transition"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
};

export default AddressPage;
