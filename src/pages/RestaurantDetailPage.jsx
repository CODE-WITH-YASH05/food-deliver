import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "../store/cartStore";
import useFood from "../../service/users/hook/useFood";
import useCategory from "../../service/users/hook/useCategory";
import { useOrder } from "../../service/users/hook/useOrder";
import { cartApi } from "../../service/users/api/CartApi";

const FALLBACK_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23333'/%3E%3Ccircle cx='50' cy='40' r='15' fill='%23f97316'/%3E%3Cpath d='M30 70 L70 70 L60 55 L40 55 Z' fill='%23f97316'/%3E%3Ctext x='50' y='85' text-anchor='middle' fill='%23999' font-size='10'%3EFood%3C/text%3E%3C/svg%3E";

const RestaurantDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { foods, loading: foodsLoading } = useFood();
  const { categories, loading: categoriesLoading } = useCategory();
  const { reviews } = useOrder();

  const [category, setCategory] = useState(null);
  const [categoryFoods, setCategoryFoods] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVeg, setFilterVeg] = useState(null);
  const [cartQuantities, setCartQuantities] = useState({});
  const [loading, setLoading] = useState(true);

  const addToCart = useCartStore((state) => state.addToCart);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const cartItems = useCartStore((state) => state.items);

  // Get reviews for this category
  const categoryReviews = reviews.filter(
    (review) => review.category_id === parseInt(id),
  );
  const averageRating =
    categoryReviews.length > 0
      ? (
          categoryReviews.reduce((sum, r) => sum + r.rating, 0) /
          categoryReviews.length
        ).toFixed(1)
      : "4.5";
  const totalReviews = categoryReviews.length;

  // Sync cart quantities
  useEffect(() => {
    const newQuantities = {};
    cartItems.forEach((item) => {
      newQuantities[item.id] = item.quantity;
    });
    setCartQuantities(newQuantities);
  }, [cartItems]);

  // Get category info
  useEffect(() => {
    if (!categoriesLoading && categories.length > 0) {
      const foundCategory = categories.find((c) => c.id === parseInt(id));
      if (foundCategory) {
        setCategory(foundCategory);
      } else {
        navigate("/404");
      }
    }
  }, [id, categories, categoriesLoading, navigate]);

  // Get foods for this category
  useEffect(() => {
    if (!foodsLoading && category) {
      const filtered = foods.filter((food) => food.category === category.id);
      setCategoryFoods(filtered);
      setLoading(false);
    }
  }, [foods, foodsLoading, category]);

  // Filter foods
  let filteredFoods = [...categoryFoods];

  if (searchQuery) {
    filteredFoods = filteredFoods.filter(
      (item) =>
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }

  if (filterVeg !== null) {
    filteredFoods = filteredFoods.filter((item) => item.is_veg === filterVeg);
  }

  const getItemQuantity = (itemId) => cartQuantities[itemId] || 0;

  const handleAddToCart = async (item) => {
    console.log("ADDING ITEM =", item);

    try {
      const response = await cartApi.addToCart({
        food_id: item.id,
        quantity: 1,
      });

      console.log("CART RESPONSE =", response.data);

      addToCart(item, null, null);
    } catch (error) {
      console.log("ADD CART ERROR =", error.response?.data);
    }
  };

  const handleQuantityChange = (item, change) => {
    const currentQty = getItemQuantity(item.id);
    const newQty = currentQty + change;

    if (newQty <= 0) {
      removeFromCart(item.id, null);
    } else {
      updateQuantity(item.id, null, newQty);
    }
  };

  // Get category background image URL
  const getCategoryImageUrl = () => {
    if (!category) return null;
    if (category.image) {
      return category.image.startsWith("http")
        ? category.image
        : `http://127.0.0.1:8000${category.image}`;
    }
    return null;
  };

  if (loading || foodsLoading || categoriesLoading) {
    return (
      <main className="pt-28 pb-20 bg-gray-900 min-h-screen">
        <div className="container mx-auto px-4 md:px-6">
          <div className="animate-pulse">
            <div className="h-64 md:h-96 bg-gray-800 rounded-3xl mb-8" />
            <div className="h-8 bg-gray-800 rounded w-48 mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-40 bg-gray-800 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!category) return null;

  return (
    <main className="pt-28 pb-20 bg-gray-900 min-h-screen">
      {/* Hero Banner with Category Image */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <div className="absolute inset-0">
          {getCategoryImageUrl() ? (
            <img
              src={getCategoryImageUrl()}
              alt={category.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/1200x400?text=Category";
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-orange-500 to-red-500" />
          )}
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-gray-900" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 z-10">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-2 text-sm text-white/60 mb-3 flex-wrap">
                <Link to="/" className="hover:text-orange-400 transition">
                  Home
                </Link>
                <span>/</span>
                <Link
                  to="/restaurants"
                  className="hover:text-orange-400 transition"
                >
                  Categories
                </Link>
                <span>/</span>
                <span className="text-white">{category.name}</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3">
                {category.name}
              </h1>

              {/* Rating Summary */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center gap-1 bg-green-600/20 rounded-full px-2 py-1">
                  <span className="text-green-400 text-sm">★</span>
                  <span className="text-white font-bold text-sm">
                    {averageRating}
                  </span>
                  <span className="text-gray-400 text-xs">
                    ({totalReviews} reviews)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-white/60 text-sm">
                  <span className="material-symbols-outlined text-sm">
                    restaurant_menu
                  </span>
                  <span>{filteredFoods.length} items</span>
                </div>
              </div>

              {category.description && (
                <p className="text-white/70 text-base max-w-2xl">
                  {category.description}
                </p>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 mt-8">
        {/* Filters Bar */}
        <div className="sticky top-20 z-30 bg-gray-900/80 backdrop-blur-xl py-4 -mx-4 px-4 md:mx-0 md:px-0 mb-8 rounded-xl">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                search
              </span>
              <input
                type="text"
                placeholder={`Search in ${category.name}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-2.5 rounded-full bg-gray-800 text-white/80 text-sm focus:ring-2 focus:ring-orange-500/40 outline-none w-full"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setFilterVeg(null)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                  filterVeg === null
                    ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterVeg(true)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-1 ${
                  filterVeg === true
                    ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
              >
                <span>🥬</span> Veg
              </button>
              <button
                onClick={() => setFilterVeg(false)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-1 ${
                  filterVeg === false
                    ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
              >
                <span>🍖</span> Non-Veg
              </button>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-gray-400 text-sm">
            {filteredFoods.length} items found
          </p>
        </div>

        {/* Menu Items Grid */}
        {filteredFoods.length === 0 ? (
          <div className="text-center py-20">
            <span className="material-symbols-outlined text-6xl text-gray-600 mb-4">
              search_off
            </span>
            <p className="text-gray-400 text-lg">No items found</p>
            <p className="text-gray-500 text-sm mt-2">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredFoods.map((item, index) => {
                const quantityInCart = getItemQuantity(item.id);
                const discountPercent =
                  item.discount_percent ||
                  (item.original_price > item.price
                    ? Math.round(
                        ((item.original_price - item.price) /
                          item.original_price) *
                          100,
                      )
                    : 0);
                const imageUrl = item.image
                  ? `http://127.0.0.1:8000${item.image}`
                  : null;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -8 }}
                    className="group relative"
                  >
                    <div className="relative bg-gray-800 rounded-2xl overflow-hidden border border-gray-700 hover:border-orange-500/30 transition-all duration-500 shadow-lg hover:shadow-2xl hover:shadow-orange-500/20">
                      <div className="flex gap-4 p-4">
                        {/* Image */}
                        <motion.div
                          className="relative w-28 h-28 flex-shrink-0 rounded-xl overflow-hidden bg-gray-700"
                          whileHover={{ scale: 1.05, rotate: 2 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 10,
                          }}
                        >
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={item.name}
                              className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                              onError={(e) => {
                                e.target.src = FALLBACK_IMG;
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-orange-500 to-red-500">
                              <span className="text-3xl">🍽️</span>
                            </div>
                          )}

                          <div
                            className={`absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center shadow-md ${
                              item.is_veg ? "bg-green-500" : "bg-red-500"
                            }`}
                          >
                            <span className="text-white text-[10px]">
                              {item.is_veg ? "🥬" : "🍖"}
                            </span>
                          </div>

                          {discountPercent > 0 && (
                            <div className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-md">
                              {discountPercent}% OFF
                            </div>
                          )}
                        </motion.div>

                        <div className="flex-1">
                          <h4 className="font-bold text-white group-hover:text-orange-400 transition-colors line-clamp-1">
                            {item.name}
                          </h4>
                          <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                            {item.description ||
                              "Delicious food item made with fresh ingredients"}
                          </p>

                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-xs text-yellow-500">
                                star
                              </span>
                              <span className="text-xs text-gray-300">
                                {item.rating || 4.5}
                              </span>
                            </div>
                            <span className="w-1 h-1 bg-gray-600 rounded-full" />
                            <div className="flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-xs text-gray-500">
                                schedule
                              </span>
                              <span className="text-xs text-gray-400">
                                {item.preparation_time || 25} min
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-700">
                            <div>
                              {item.original_price > item.price ? (
                                <div className="flex items-center gap-1">
                                  <span className="font-bold text-orange-500">
                                    ₹{parseFloat(item.price).toFixed(2)}
                                  </span>
                                  <span className="text-xs text-gray-500 line-through">
                                    ₹
                                    {parseFloat(item.original_price).toFixed(2)}
                                  </span>
                                </div>
                              ) : (
                                <span className="font-bold text-orange-500">
                                  ₹{parseFloat(item.price).toFixed(2)}
                                </span>
                              )}
                            </div>

                            {quantityInCart === 0 ? (
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleAddToCart(item)}
                                className="px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-1"
                              >
                                <span className="material-symbols-outlined text-sm">
                                  add_shopping_cart
                                </span>
                                Add
                              </motion.button>
                            ) : (
                              <div className="flex items-center gap-1 bg-gray-700 rounded-full p-0.5">
                                <button
                                  onClick={() => handleQuantityChange(item, -1)}
                                  className="w-6 h-6 rounded-full hover:bg-gray-600 flex items-center justify-center transition-all"
                                >
                                  <span className="material-symbols-outlined text-sm text-white">
                                    remove
                                  </span>
                                </button>
                                <span className="text-sm font-bold text-white min-w-[24px] text-center">
                                  {quantityInCart}
                                </span>
                                <button
                                  onClick={() => handleQuantityChange(item, 1)}
                                  className="w-6 h-6 rounded-full hover:bg-gray-600 flex items-center justify-center transition-all"
                                >
                                  <span className="material-symbols-outlined text-sm text-white">
                                    add
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Reviews Section - Swiggy Style */}
        <section className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-orange-500">
                  rate_review
                </span>
                What Our Customers Say
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                Real reviews from verified orders
              </p>
            </div>
            <div className="flex items-center gap-2 bg-gray-800/50 rounded-full px-4 py-2">
              <div className="flex items-center gap-1">
                <span className="text-yellow-500 text-xl">★</span>
                <span className="text-white font-bold text-lg">
                  {averageRating}
                </span>
                <span className="text-gray-400 text-sm">
                  ({totalReviews} reviews)
                </span>
              </div>
            </div>
          </div>

          {categoryReviews.length === 0 ? (
            <div className="bg-gray-800/50 rounded-2xl p-8 text-center border border-white/10">
              <span className="material-symbols-outlined text-5xl text-gray-600 mb-3">
                chat
              </span>
              <p className="text-gray-400">No reviews yet</p>
              <p className="text-gray-500 text-sm mt-1">
                Be the first to review this category
              </p>
              <Link to="/orders">
                <button className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-full text-sm font-medium">
                  View Your Orders
                </button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categoryReviews.slice(0, 4).map((review, idx) => (
                <div
                  key={review.id || idx}
                  className="bg-gray-800/50 rounded-2xl p-5 border border-white/10 hover:border-orange-500/30 transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {review.user?.charAt(0) || "U"}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">
                        {review.user || "Anonymous"}
                      </p>
                      <div className="flex items-center gap-1">
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={`text-xs ${star <= review.rating ? "text-yellow-500" : "text-gray-600"}`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                        <span className="text-gray-500 text-[10px]">
                          {review.date || "Just now"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    "
                    {review.review ||
                      review.review_text ||
                      "Great food! Loved the taste and presentation. Will order again!"}
                    "
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                    <span className="material-symbols-outlined text-sm">
                      verified
                    </span>
                    <span>Verified Order</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {categoryReviews.length > 4 && (
            <div className="text-center mt-4">
              <button className="text-orange-400 text-sm font-medium hover:underline">
                View All {categoryReviews.length} Reviews →
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default RestaurantDetailPage;
