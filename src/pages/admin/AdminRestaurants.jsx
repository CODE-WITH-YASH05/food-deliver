import { useState } from "react";
import { motion } from "framer-motion";
import { useAdminRestaurant } from "../../../service/admin/hook/useAdminRestaurant";

const AdminRestaurants = () => {
  const { 
    restaurants, 
    loading, 
    error, 
    addRestaurant,
    updateRestaurant,
    deleteRestaurant,
    toggleRestaurant,
    fetchRestaurants
  } = useAdminRestaurant();
  
  const [showModal, setShowModal] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    owner_name: "",
    address: "",
    phone: "",
    email: "",
    gst_number: "",
    commission_percent: 20,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.address || !formData.phone) {
      alert("Please fill all required fields");
      return;
    }
    
    let result;
    if (editingRestaurant) {
      result = await updateRestaurant(editingRestaurant.id, formData);
    } else {
      result = await addRestaurant(formData);
    }
    
    if (result && result.success) {
      setShowModal(false);
      setEditingRestaurant(null);
      setFormData({
        name: "",
        owner_name: "",
        address: "",
        phone: "",
        email: "",
        gst_number: "",
        commission_percent: 20,
      });
      alert(editingRestaurant ? "Restaurant updated successfully!" : "Restaurant added successfully!");
    } else {
      alert(result?.error || "Operation failed");
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This will delete all associated food items!`)) {
      const result = await deleteRestaurant(id);
      if (result && result.success) {
        alert("Restaurant deleted successfully!");
      } else {
        alert(result?.error || "Failed to delete restaurant");
      }
    }
  };

  const handleToggle = async (id, currentStatus) => {
    const newStatus = !currentStatus;
    console.log(`Toggling restaurant ${id} from ${currentStatus} to ${newStatus}`);
    
    const result = await toggleRestaurant(id, newStatus);
    console.log("Toggle result:", result);
    
    if (result && result.success) {
      alert(`Restaurant ${result.data?.is_active ? 'activated' : 'deactivated'} successfully!`);
      // Refresh the list to show updated status
      await fetchRestaurants();
    } else {
      alert(result?.error || "Failed to toggle restaurant status");
    }
  };

  const handleEdit = (restaurant) => {
    setEditingRestaurant(restaurant);
    setFormData({
      name: restaurant.name,
      owner_name: restaurant.owner_name || "",
      address: restaurant.address,
      phone: restaurant.phone,
      email: restaurant.email || "",
      gst_number: restaurant.gst_number || "",
      commission_percent: restaurant.commission_percent || 20,
    });
    setShowModal(true);
  };

  const filteredRestaurants = restaurants.filter(restaurant =>
    restaurant.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.owner_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.phone?.includes(searchTerm) ||
    restaurant.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && restaurants.length === 0) {
    return (
      <div className="text-center text-white py-10">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        <p className="mt-2">Loading restaurants...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-500 py-10">Error: {error}</div>;
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-white">Restaurants ({restaurants.length})</h2>
        
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search restaurants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none w-64"
          />
          <button
            onClick={() => {
              setEditingRestaurant(null);
              setFormData({
                name: "",
                owner_name: "",
                address: "",
                phone: "",
                email: "",
                gst_number: "",
                commission_percent: 20,
              });
              setShowModal(true);
            }}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
          >
            + Add Restaurant
          </button>
        </div>
      </div>

      {filteredRestaurants.length === 0 ? (
        <div className="text-center text-gray-400 py-10 bg-gray-800/50 rounded-xl">
          {searchTerm ? "No restaurants found matching your search." : "No restaurants found. Click 'Add Restaurant' to create one."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRestaurants.map((restaurant, index) => (
            <motion.div
              key={restaurant.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`bg-gray-800/50 rounded-xl overflow-hidden border transition ${
                restaurant.is_active 
                  ? "border-gray-700 hover:border-orange-500/50" 
                  : "border-red-500/30 hover:border-red-500/50 opacity-75"
              }`}
            >
              <div className="p-5">
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-xl font-bold text-white">{restaurant.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        restaurant.is_active 
                          ? "bg-green-500/20 text-green-400" 
                          : "bg-red-500/20 text-red-400"
                      }`}>
                        {restaurant.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    
                    {restaurant.owner_name && (
                      <p className="text-gray-400 text-sm">👨‍🍳 Owner: {restaurant.owner_name}</p>
                    )}
                    
                    <p className="text-gray-400 text-sm mt-1 flex items-start gap-1">
                      <span className="material-symbols-outlined text-sm">location_on</span>
                      {restaurant.address}
                    </p>
                    
                    <div className="flex flex-wrap gap-4 mt-3">
                      {restaurant.phone && (
                        <p className="text-gray-400 text-xs flex items-center gap-1">
                          📞 {restaurant.phone}
                        </p>
                      )}
                      {restaurant.email && (
                        <p className="text-gray-400 text-xs flex items-center gap-1">
                          ✉️ {restaurant.email}
                        </p>
                      )}
                      {restaurant.gst_number && (
                        <p className="text-gray-400 text-xs flex items-center gap-1">
                          GST: {restaurant.gst_number}
                        </p>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-3 border-t border-gray-700">
                      <div>
                        <p className="text-xs text-gray-500">Total Orders</p>
                        <p className="text-lg font-bold text-orange-400">{restaurant.total_orders || 0}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Items Sold</p>
                        <p className="text-lg font-bold text-blue-400">{restaurant.total_items_sold || 0}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Revenue</p>
                        <p className="text-lg font-bold text-green-400">₹{(restaurant.total_revenue || 0).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Commission</p>
                        <p className="text-lg font-bold text-purple-400">{restaurant.commission_percent || 20}%</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggle(restaurant.id, restaurant.is_active)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                        restaurant.is_active 
                          ? "bg-red-500/20 text-red-400 hover:bg-red-500/30" 
                          : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                      }`}
                    >
                      {restaurant.is_active ? "Deactivate" : "Activate"}
                    </button>
                    <button 
                      onClick={() => handleEdit(restaurant)} 
                      className="text-blue-400 hover:text-blue-300 transition px-3 py-1 rounded hover:bg-blue-500/10"
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(restaurant.id, restaurant.name)} 
                      className="text-red-400 hover:text-red-300 transition px-3 py-1 rounded hover:bg-red-500/10"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal for Add/Edit Restaurant */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" onClick={() => setShowModal(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-800 pb-2">
              <h3 className="text-xl font-bold text-white">
                {editingRestaurant ? "Edit Restaurant" : "Add New Restaurant"}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white text-2xl">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Restaurant Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Owner Name</label>
                  <input
                    type="text"
                    value={formData.owner_name}
                    onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Address *</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  rows="2"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Phone *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">GST Number</label>
                  <input
                    type="text"
                    value={formData.gst_number}
                    onChange={(e) => setFormData({ ...formData, gst_number: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Commission (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formData.commission_percent}
                    onChange={(e) => setFormData({ ...formData, commission_percent: parseFloat(e.target.value) })}
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="submit" 
                  className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
                >
                  {editingRestaurant ? "Update Restaurant" : "Add Restaurant"}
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

export default AdminRestaurants;