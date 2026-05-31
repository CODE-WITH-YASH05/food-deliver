import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminFood } from "../../../service/admin/hook/useAdminFood";
import { useAdminCategory } from "../../../service/admin/hook/useAdminCategory";
import { useAdminRestaurant } from "../../../service/admin/hook/useAdminRestaurant";

const AdminFoodItems = () => {
  const {
    foods,
    loading,
    addFood,
    updateFood,
    deleteFood,
    toggleFood,
    fetchFoods,
  } = useAdminFood();
  const { categories, fetchCategories } = useAdminCategory();
  const { restaurants, fetchRestaurants } = useAdminRestaurant();

  const [showModal, setShowModal] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [showStats, setShowStats] = useState(true);
  const [profitStats, setProfitStats] = useState({
    totalPurchase: 0,
    totalSelling: 0,
    totalProfit: 0,
    avgProfitMargin: 0,
  });
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    restaurant: "",
    purchase_price: "",
    price: "",
    original_price: "",
    is_veg: true,
    description: "",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState(null);

  // Fetch all data on mount
  useEffect(() => {
    fetchFoods();
    fetchCategories();
    fetchRestaurants();
  }, []);

  // Calculate profit statistics
  useEffect(() => {
    if (foods.length > 0) {
      const totalPurchase = foods.reduce(
        (sum, food) =>
          sum + parseFloat(food.purchase_price || 0) * (food.total_sold || 0),
        0,
      );
      const totalSelling = foods.reduce(
        (sum, food) =>
          sum + parseFloat(food.price || 0) * (food.total_sold || 0),
        0,
      );
      const totalProfit = totalSelling - totalPurchase;
      const avgProfitMargin =
        totalPurchase > 0 ? (totalProfit / totalPurchase) * 100 : 0;

      setProfitStats({
        totalPurchase,
        totalSelling,
        totalProfit,
        avgProfitMargin,
      });
    }
  }, [foods]);

  // Filter and sort foods
  const filteredAndSortedFoods = useMemo(() => {
    let filtered = [...foods];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (food) =>
          food.name?.toLowerCase().includes(term) ||
          food.category_name?.toLowerCase().includes(term) ||
          food.restaurant_name?.toLowerCase().includes(term) ||
          food.description?.toLowerCase().includes(term),
      );
    }

    // Restaurant filter
    if (selectedRestaurant !== "all") {
      filtered = filtered.filter(
        (food) => food.restaurant === parseInt(selectedRestaurant),
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (food) => food.category === parseInt(selectedCategory),
      );
    }

    // Type filter (Veg/Non-Veg)
    if (selectedType !== "all") {
      filtered = filtered.filter(
        (food) => food.is_veg === (selectedType === "veg"),
      );
    }

    // Status filter (Available/Out of Stock)
    if (selectedStatus !== "all") {
      filtered = filtered.filter(
        (food) => food.is_available === (selectedStatus === "available"),
      );
    }

    // Price range filter
    if (priceRange.min) {
      filtered = filtered.filter(
        (food) => parseFloat(food.price) >= parseFloat(priceRange.min),
      );
    }
    if (priceRange.max) {
      filtered = filtered.filter(
        (food) => parseFloat(food.price) <= parseFloat(priceRange.max),
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      let aVal, bVal;
      switch (sortBy) {
        case "name":
          aVal = a.name || "";
          bVal = b.name || "";
          break;
        case "price":
          aVal = parseFloat(a.price) || 0;
          bVal = parseFloat(b.price) || 0;
          break;
        case "profit":
          aVal =
            (parseFloat(a.price) || 0) - (parseFloat(a.purchase_price) || 0);
          bVal =
            (parseFloat(b.price) || 0) - (parseFloat(b.purchase_price) || 0);
          break;
        case "margin":
          const aPurchase = parseFloat(a.purchase_price) || 0;  
          const bPurchase = parseFloat(b.purchase_price) || 0;
          aVal = aPurchase > 0
              ? ((parseFloat(a.price) - aPurchase) / aPurchase) * 100
              : 0;
          bVal =
            bPurchase > 0
              ? ((parseFloat(b.price) - bPurchase) / bPurchase) * 100
              : 0;
          break;
        case "total_sold":
          aVal = a.total_sold || 0;
          bVal = b.total_sold || 0;
          break;
        default:
          aVal = a.name || "";
          bVal = b.name || "";
      }
      if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
      return aVal < bVal ? 1 : -1;
    });

    return filtered;
  }, [
    foods,
    searchTerm,
    selectedRestaurant,
    selectedCategory,
    selectedType,
    selectedStatus,
    priceRange,
    sortBy,
    sortOrder,
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.restaurant ||
      !formData.category ||
      !formData.price
    ) {
      alert("Please fill all required fields");
      return;
    }

    let result;
    if (editingFood) {
      result = await updateFood(editingFood.id, formData);
    } else {
      result = await addFood(formData);
    }

    if (result.success) {
      setShowModal(false);
      setEditingFood(null);
      setFormData({
        name: "",
        category: "",
        restaurant: "",
        purchase_price: "",
        price: "",
        original_price: "",
        is_veg: true,
        description: "",
        image: null,
      });
      setImagePreview(null);
      alert(editingFood ? "Food item updated!" : "Food item added!");
    } else {
      alert(result.error || "Operation failed");
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      const result = await deleteFood(id);
      if (result.success) {
        alert("Food item deleted!");
      } else {
        alert(result.error || "Failed to delete");
      }
    }
  };

  const handleToggle = async (id, currentStatus) => {
    const newStatus = !currentStatus;
    const result = await toggleFood(id, newStatus);
    if (result.success) {
      console.log(
        `Food ${id} toggled to ${newStatus ? "Available" : "Out of Stock"}`,
      );
    } else {
      alert(result.error || "Failed to toggle status");
    }
  };

  const handleEdit = (food) => {
    setEditingFood(food);
    setFormData({
      name: food.name,
      category: food.category,
      restaurant: food.restaurant,
      purchase_price: food.purchase_price || "",
      price: food.price,
      original_price: food.original_price || "",
      is_veg: food.is_veg,
      description: food.description || "",
      image: null,
    });
    setImagePreview(food.image ? `http://127.0.0.1:8000${food.image}` : null);
    setShowModal(true);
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

  const calculateProfit = (food) => {
    const purchasePrice = parseFloat(food.purchase_price || 0);
    const sellingPrice = parseFloat(food.price || 0);
    const profit = sellingPrice - purchasePrice;
    const profitMargin = purchasePrice > 0 ? (profit / purchasePrice) * 100 : 0;
    return { profit, profitMargin };
  };

  const getRestaurantName = (restaurantId) => {
    const restaurant = restaurants.find((r) => r.id === restaurantId);
    return restaurant ? restaurant.name : "N/A";
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find((c) => c.id === categoryId);
    return category ? category.name : "N/A";
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm("");
    setSelectedRestaurant("all");
    setSelectedCategory("all");
    setSelectedType("all");
    setSelectedStatus("all");
    setPriceRange({ min: "", max: "" });
    setSortBy("name");
    setSortOrder("asc");
  };

  // Check if any filter is active
  const hasActiveFilters =
    searchTerm ||
    selectedRestaurant !== "all" ||
    selectedCategory !== "all" ||
    selectedType !== "all" ||
    selectedStatus !== "all" ||
    priceRange.min ||
    priceRange.max;

  if (loading && foods.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <p className="text-white mt-4">Loading food items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* ============================================================
          PAGE HEADER
      ============================================================ */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Food Items Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage your menu items, track profits, and update availability
          </p>
        </div>
        <button
          onClick={() => {
            setEditingFood(null);
            setFormData({
              name: "",
              category: "",
              restaurant: "",
              purchase_price: "",
              price: "",
              original_price: "",
              is_veg: true,
              description: "",
              image: null,
            });
            setImagePreview(null);
            setShowModal(true);
          }}
          className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg transition flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Add Food Item
        </button>
      </div>

      {/* ============================================================
          PROFIT STATISTICS CARDS
      ============================================================ */}
      {showStats && (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl p-4 shadow-lg hover:scale-105 transition-transform">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/80 text-xs">Total Purchase Cost</p>
                <p className="text-white text-2xl font-bold">
                  ₹{profitStats.totalPurchase.toFixed(2)}
                </p>
              </div>
              <span className="material-symbols-outlined text-white/50 text-2xl">
                shopping_cart
              </span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl p-4 shadow-lg hover:scale-105 transition-transform">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/80 text-xs">Total Selling Revenue</p>
                <p className="text-white text-2xl font-bold">
                  ₹{profitStats.totalSelling.toFixed(2)}
                </p>
              </div>
              <span className="material-symbols-outlined text-white/50 text-2xl">
                payments
              </span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-4 shadow-lg hover:scale-105 transition-transform">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/80 text-xs">Total Profit</p>
                <p className="text-white text-2xl font-bold">
                  ₹{profitStats.totalProfit.toFixed(2)}
                </p>
              </div>
              <span className="material-symbols-outlined text-white/50 text-2xl">
                trending_up
              </span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-4 shadow-lg hover:scale-105 transition-transform">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/80 text-xs">Avg Profit Margin</p>
                <p className="text-white text-2xl font-bold">
                  {profitStats.avgProfitMargin.toFixed(1)}%
                </p>
              </div>
              <span className="material-symbols-outlined text-white/50 text-2xl">
                analytics
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          FILTERS SECTION
      ============================================================ */}
      <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
        <div className="flex flex-wrap justify-between items-center mb-4">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-orange-400 text-sm">
              filter_alt
            </span>
            Filters & Sorting
          </h3>
          <div className="flex gap-2">
            <button
              onClick={() => setShowStats(!showStats)}
              className="text-xs text-gray-400 hover:text-orange-400 transition"
            >
              {showStats ? "Hide" : "Show"} Stats
            </button>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-xs text-orange-400 hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              search
            </span>
            <input
              type="text"
              placeholder="Search by name, category, restaurant..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
            />
          </div>

          {/* Restaurant Filter */}
          <select
            value={selectedRestaurant}
            onChange={(e) => setSelectedRestaurant(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">🏪 All Restaurants</option>
            {restaurants.map((rest) => (
              <option key={rest.id} value={rest.id}>
                {rest.name}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">📁 All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">🍽️ All Types</option>
            <option value="veg">🥬 Veg Only</option>
            <option value="nonveg">🍖 Non-Veg Only</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="all">🔄 All Status</option>
            <option value="available">✅ Available</option>
            <option value="unavailable">❌ Out of Stock</option>
          </select>

          {/* Price Range - Min */}
          <input
            type="number"
            placeholder="Min Price"
            value={priceRange.min}
            onChange={(e) =>
              setPriceRange({ ...priceRange, min: e.target.value })
            }
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          />

          {/* Price Range - Max */}
          <input
            type="number"
            placeholder="Max Price"
            value={priceRange.max}
            onChange={(e) =>
              setPriceRange({ ...priceRange, max: e.target.value })
            }
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          />

          {/* Sort By */}
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
            >
              <option value="name">Sort by Name</option>
              <option value="price">Sort by Price</option>
              <option value="profit">Sort by Profit</option>
              <option value="margin">Sort by Margin</option>
              <option value="total_sold">Sort by Popularity</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 hover:bg-gray-600 transition"
            >
              <span className="material-symbols-outlined text-sm">
                {sortOrder === "asc" ? "arrow_upward" : "arrow_downward"}
              </span>
            </button>
          </div>
        </div>

        {/* Results count */}
        <div className="mt-4 pt-3 border-t border-gray-700 flex justify-between items-center">
          <p className="text-gray-400 text-sm">
            Showing{" "}
            <span className="text-orange-400 font-medium">
              {filteredAndSortedFoods.length}
            </span>{" "}
            of {foods.length} items
          </p>
          {hasActiveFilters && (
            <span className="text-xs text-gray-500">Filters applied</span>
          )}
        </div>
      </div>

      {/* ============================================================
          FOOD ITEMS TABLE
      ============================================================ */}
      {filteredAndSortedFoods.length === 0 ? (
        <div className="text-center py-16 bg-gray-800/50 rounded-xl border border-gray-700">
          <span className="material-symbols-outlined text-5xl text-gray-600 mb-3">
            restaurant_menu
          </span>
          <p className="text-gray-400">No food items found</p>
          <p className="text-gray-500 text-sm mt-1">
            Try adjusting your filters or add a new item
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px]">
              <thead className="bg-gray-700/50 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Image
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Restaurant
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Purchase
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Selling
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Profit
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Margin
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Sold
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-white text-sm">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedFoods.map((food, index) => {
                  const { profit, profitMargin } = calculateProfit(food);
                  const profitColor =
                    profit >= 0 ? "text-green-400" : "text-red-400";
                  const marginColor =
                    profitMargin >= 20
                      ? "text-green-400"
                      : profitMargin >= 0
                        ? "text-yellow-400"
                        : "text-red-400";
                  const isAvailable =
                    food.is_available !== undefined ? food.is_available : true;
                  const totalSold = food.total_sold || 0;

                  return (
                    <motion.tr
                      key={food.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.02 }}
                      className="border-t border-gray-700 hover:bg-gray-700/30 transition"
                    >
                      <td className="px-4 py-3">
                        {food.image ? (
                          <img
                            src={
                              food.image.startsWith("http")
                                ? food.image
                                : `http://127.0.0.1:8000${food.image}`
                            }
                            alt={food.name}
                            className="w-10 h-10 rounded-lg object-cover"
                            onError={(e) => {
                              e.target.src =
                                "https://via.placeholder.com/40?text=No";
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-600 flex items-center justify-center">
                            <span className="material-symbols-outlined text-white text-sm">
                              restaurant
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-white font-medium">{food.name}</p>
                          <p className="text-gray-500 text-xs line-clamp-1">
                            {food.description?.substring(0, 50)}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-gray-500 text-sm">
                            store
                          </span>
                          <span className="text-gray-300 text-sm">
                            {food.restaurant_name ||
                              getRestaurantName(food.restaurant)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-sm">
                        {food.category_name || getCategoryName(food.category)}
                      </td>
                      <td className="px-4 py-3 text-gray-300 text-sm">
                        ₹{parseFloat(food.purchase_price || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-orange-400 font-medium">
                        ₹{parseFloat(food.price || 0).toFixed(2)}
                      </td>
                      <td className={`px-4 py-3 font-medium ${profitColor}`}>
                        ₹{profit.toFixed(2)}
                      </td>
                      <td className={`px-4 py-3 font-medium ${marginColor}`}>
                        {profitMargin.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-gray-300 text-sm font-medium">
                        {totalSold}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${
                            food.is_veg
                              ? "bg-green-500/20 text-green-400"
                              : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          <span className="material-symbols-outlined text-xs">
                            {food.is_veg ? "eco" : "restaurant"}
                          </span>
                          {food.is_veg ? "Veg" : "Non-Veg"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggle(food.id, isAvailable)}
                          className={`px-2 py-1 rounded-full text-xs font-medium transition flex items-center gap-1 ${
                            isAvailable
                              ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                              : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                          }`}
                        >
                          <span className="material-symbols-outlined text-xs">
                            {isAvailable ? "check_circle" : "cancel"}
                          </span>
                          {isAvailable ? "Available" : "Out of Stock"}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(food)}
                            className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition"
                            title="Edit"
                          >
                            <span className="material-symbols-outlined text-sm">
                              edit
                            </span>
                          </button>
                          <button
                            onClick={() => handleDelete(food.id, food.name)}
                            className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition"
                            title="Delete"
                          >
                            <span className="material-symbols-outlined text-sm">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================
          ADD/EDIT FOOD MODAL
      ============================================================ */}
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
              className="bg-gray-800 rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-800 pb-2">
                <h3 className="text-xl font-bold text-white">
                  {editingFood ? "Edit Food Item" : "Add Food Item"}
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
                    Name *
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
                    Restaurant *
                  </label>
                  <select
                    value={formData.restaurant}
                    onChange={(e) =>
                      setFormData({ ...formData, restaurant: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    required
                  >
                    <option value="">Select Restaurant</option>
                    {restaurants.map((rest) => (
                      <option key={rest.id} value={rest.id}>
                        {rest.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Purchase Price (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.purchase_price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          purchase_price: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Original Price (₹) (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.original_price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        original_price: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Type
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={formData.is_veg === true}
                        onChange={() =>
                          setFormData({ ...formData, is_veg: true })
                        }
                        className="text-green-500"
                      />
                      <span className="text-white">🥬 Veg</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={formData.is_veg === false}
                        onChange={() =>
                          setFormData({ ...formData, is_veg: false })
                        }
                        className="text-red-500"
                      />
                      <span className="text-white">🍖 Non-Veg</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
                    rows="2"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full text-white text-sm"
                  />
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-20 h-20 rounded-lg object-cover mt-2 border border-gray-600"
                    />
                  )}
                </div>

                {/* Profit Preview */}
                {formData.purchase_price && formData.price && (
                  <div className="bg-gray-700/50 rounded-lg p-3">
                    <p className="text-sm text-gray-400 mb-1">
                      Profit Preview:
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-white">Profit per item:</span>
                      <span
                        className={`font-bold ${parseFloat(formData.price) - parseFloat(formData.purchase_price) >= 0 ? "text-green-400" : "text-red-400"}`}
                      >
                        ₹
                        {(
                          parseFloat(formData.price) -
                          parseFloat(formData.purchase_price)
                        ).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-white">Profit Margin:</span>
                      <span
                        className={`font-bold ${parseFloat(formData.purchase_price) > 0 ? "text-yellow-400" : "text-gray-400"}`}
                      >
                        {parseFloat(formData.purchase_price) > 0
                          ? (
                              ((parseFloat(formData.price) -
                                parseFloat(formData.purchase_price)) /
                                parseFloat(formData.purchase_price)) *
                              100
                            ).toFixed(1)
                          : 0}
                        %
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
                  >
                    {editingFood ? "Update" : "Create"}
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

export default AdminFoodItems;
