import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { foods } from "../data/dummyData";
import {
  Star,
  Clock,
  Truck,
  Shield,
  Plus,
  Minus,
  Heart,
  Share2,
  ChevronLeft,
  Check,
  Users,
  Info,
  Zap,
  TrendingUp,
  Flame,
  Crown,
  ChevronRight,
  MapPin,
  Percent,
  Sparkles,
  ChefHat,
  Timer,
  Package,
  ShoppingBag,
  Activity,
} from "lucide-react";
import toast from "react-hot-toast";

const FoodDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, addToWishlist, wishlist } = useCart();
  const [food, setFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [activeTab, setActiveTab] = useState("description");
  const [isLiked, setIsLiked] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [relatedItems, setRelatedItems] = useState([]);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);

  useEffect(() => {
    const foundFood = foods.find((f) => f.id === parseInt(id));
    if (foundFood) {
      setFood(foundFood);
      setIsLiked(wishlist.some((item) => item.id === foundFood.id));
      const related = foods
        .filter(
          (f) => f.category === foundFood.category && f.id !== foundFood.id,
        )
        .slice(0, 6);
      setRelatedItems(related);
      if (foundFood.variants) {
        setSelectedVariant(foundFood.variants[0]);
      }
    } else {
      navigate("/");
    }
  }, [id, wishlist, navigate]);

  if (!food) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-orange-500 to-red-500 animate-pulse mx-auto mb-4 flex items-center justify-center">
            <Package className="w-10 h-10 text-white" />
          </div>
          <p className="text-gray-500 animate-pulse">
            Loading delicious food...
          </p>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(food, quantity, selectedAddons, selectedVariant);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const handleLike = () => {
    addToWishlist(food);
    setIsLiked(!isLiked);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  const basePrice = selectedVariant?.price || food.price;
  const totalPrice =
    basePrice * quantity +
    selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
  const savings = food.originalPrice
    ? (food.originalPrice - basePrice) * quantity
    : 0;

  const addonsList = [
    { id: 1, name: "Extra Cheese", price: 40, popular: true, calories: 50 },
    { id: 2, name: "Extra Sauce", price: 30, popular: false, calories: 20 },
    { id: 3, name: "Jalapenos", price: 25, popular: true, calories: 10 },
    { id: 4, name: "Olives", price: 35, popular: false, calories: 15 },
    { id: 5, name: "Mushrooms", price: 45, popular: true, calories: 25 },
  ];

  const variants = [
    { id: 1, name: "Regular", price: food.price, popular: true },
    { id: 2, name: "Large", price: food.price + 80, popular: false },
    { id: 3, name: "Family Pack", price: food.price + 200, popular: false },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 pb-24">
      {/* Sticky Header with Glassmorphism */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-gray-100 transition"
          >
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </motion.button>
          <h1 className="text-lg font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            Food Details
          </h1>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleLike}
              className="p-2 rounded-full hover:bg-gray-100 transition"
            >
              <Heart
                className={`w-5 h-5 transition ${isLiked ? "fill-red-500 text-red-500" : "text-gray-600"}`}
              />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleShare}
              className="p-2 rounded-full hover:bg-gray-100 transition"
            >
              <Share2 className="w-5 h-5 text-gray-600" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Hero Image Section with Overlay */}
      <div className="relative h-80 md:h-96 overflow-hidden">
        <img
          src={food.image}
          alt={food.name}
          className="w-full h-full object-cover transform scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>

        {/* Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          {food.badge && (
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg">
              {food.badge === "Bestseller" && <Crown className="w-4 h-4" />}
              {food.badge === "Trending" && <TrendingUp className="w-4 h-4" />}
              {food.badge === "Hot" && <Flame className="w-4 h-4" />}
              {food.badge}
            </div>
          )}
          {food.discount > 0 && (
            <div className="bg-red-500 text-white px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg">
              <Percent className="w-4 h-4" />
              {food.discount}% OFF
            </div>
          )}
        </div>

        {/* Rating Badge */}
        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur rounded-full px-3 py-1.5 flex items-center gap-2 shadow-lg">
          <Star className="w-4 h-4 text-yellow-500 fill-current" />
          <span className="font-bold text-gray-800">{food.rating}</span>
          <span className="text-xs text-gray-500">
            ({food.totalRatings} ratings)
          </span>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-10">
        <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-xs font-semibold text-orange-500 bg-orange-100 px-3 py-1 rounded-full">
                  ⭐ {food.rating} ★
                </span>
                <span className="text-xs text-gray-500">
                  • {food.totalRatings}+ ratings
                </span>
                <span className="text-xs text-gray-500">• 100+ orders</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                {food.name}
              </h1>
              <p className="text-gray-500 flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1">
                  <ChefHat className="w-4 h-4" /> {food.restaurant}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {food.time}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" /> {food.serves || "Serves 1"}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`w-3 h-3 rounded-full ${food.veg ? "bg-green-500" : "bg-red-500"}`}
              ></div>
              <span className="text-sm font-medium text-gray-600">
                {food.veg ? "Pure Veg" : "Non-Veg"}
              </span>
            </div>
          </div>

          {/* Price Section */}
          <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-5 mb-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Price</p>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-4xl font-bold text-orange-500">
                    ₹{totalPrice}
                  </span>
                  {food.originalPrice && (
                    <>
                      <span className="text-xl text-gray-400 line-through">
                        ₹{food.originalPrice * quantity}
                      </span>
                      <span className="bg-green-100 text-green-600 text-sm px-2 py-1 rounded-full flex items-center gap-1">
                        <Zap className="w-3 h-3" /> Save ₹{savings}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-md">
                <Timer className="w-4 h-4 text-orange-500" />
                <span className="text-sm font-medium">
                  Delivery in 15-25 min
                </span>
              </div>
            </div>
          </div>

          {/* Variants Selection */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Package className="w-5 h-5 text-orange-500" />
              Choose Size / Variant
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {variants.map((variant) => (
                <motion.button
                  key={variant.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedVariant(variant)}
                  className={`p-3 rounded-xl border-2 transition-all ${
                    selectedVariant?.id === variant.id
                      ? "border-orange-500 bg-orange-50 text-orange-500 shadow-md"
                      : "border-gray-200 hover:border-orange-300"
                  }`}
                >
                  <div className="text-center">
                    <p className="font-semibold">{variant.name}</p>
                    <p className="text-sm font-bold text-orange-500 mt-1">
                      ₹{variant.price}
                    </p>
                    {variant.popular && (
                      <span className="text-xs text-green-500">Popular</span>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Tabs Section */}
          <div className="border-b mb-6">
            <div className="flex gap-6 overflow-x-auto scrollbar-hide">
              {[
                {
                  id: "description",
                  label: "Description",
                  icon: <Info className="w-4 h-4" />,
                },
                {
                  id: "addons",
                  label: "Add-ons",
                  icon: <Plus className="w-4 h-4" />,
                },
                {
                  id: "nutrition",
                  label: "Nutrition",
                  icon: <Activity className="w-4 h-4" />,
                },
                {
                  id: "reviews",
                  label: "Reviews",
                  icon: <Star className="w-4 h-4" />,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 px-2 font-semibold transition flex items-center gap-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? "text-orange-500 border-b-2 border-orange-500"
                      : "text-gray-500 hover:text-orange-500"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description Tab */}
          {activeTab === "description" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-6"
            >
              <p className="text-gray-600 leading-relaxed">
                {showFullDescription
                  ? food.description
                  : `${food.description.substring(0, 150)}...`}
              </p>
              {food.description.length > 150 && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="mt-2 text-orange-500 font-semibold text-sm"
                >
                  {showFullDescription ? "Read Less" : "Read More"}
                </button>
              )}

              {/* Restaurant Info */}
              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-500" /> Restaurant
                  Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <ChefHat className="w-4 h-4 text-gray-400" />{" "}
                    {food.restaurant}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" /> {food.time}{" "}
                    delivery
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-gray-400" /> Free delivery
                    above ₹500
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-gray-400" /> Secure payment
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Add-ons Tab */}
          {activeTab === "addons" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-6"
            >
              <h4 className="font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-500" />
                Customize your order
              </h4>
              <div className="space-y-3">
                {addonsList.map((addon) => (
                  <label
                    key={addon.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition group"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{addon.name}</span>
                        <span className="text-orange-500 text-sm font-semibold">
                          +₹{addon.price}
                        </span>
                        {addon.popular && (
                          <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        +{addon.calories} calories
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedAddons.includes(addon)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAddons([...selectedAddons, addon]);
                          toast.success(`${addon.name} added!`);
                        } else {
                          setSelectedAddons(
                            selectedAddons.filter((a) => a.id !== addon.id),
                          );
                          toast.success(`${addon.name} removed`);
                        }
                      }}
                      className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
              {selectedAddons.length > 0 && (
                <div className="mt-4 p-3 bg-orange-50 rounded-xl">
                  <p className="text-sm text-gray-600">
                    Added items: {selectedAddons.map((a) => a.name).join(", ")}
                  </p>
                  <p className="text-sm font-semibold text-orange-500 mt-1">
                    Extra charges: ₹
                    {selectedAddons.reduce((sum, a) => sum + a.price, 0)}
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* Nutrition Tab */}
          {activeTab === "nutrition" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-6"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {food.calories || "480"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Calories</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-blue-600">22g</p>
                  <p className="text-xs text-gray-500 mt-1">Protein</p>
                </div>
                <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-orange-600">45g</p>
                  <p className="text-xs text-gray-500 mt-1">Carbs</p>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-red-600">18g</p>
                  <p className="text-xs text-gray-500 mt-1">Fat</p>
                </div>
              </div>
              <div className="mt-4 p-4 bg-gray-50 rounded-xl">
                <h4 className="font-semibold mb-2">Ingredients</h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Fresh Vegetables",
                    "Cheese",
                    "Special Sauce",
                    "Herbs",
                    "Spices",
                  ].map((ing, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-white rounded-full text-sm text-gray-600 shadow-sm"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Reviews Tab */}
          {activeTab === "reviews" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-6"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-orange-500">
                    {food.rating}
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i <= Math.floor(food.rating) ? "text-yellow-500 fill-current" : "text-gray-300"}`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Based on {food.totalRatings} reviews
                  </p>
                </div>
                <div className="flex-1 space-y-2">
                  {[5, 4, 3, 2, 1].map((star) => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="text-sm w-8">{star}★</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full"
                          style={{
                            width: `${star === 5 ? 70 : star === 4 ? 20 : 5}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500">
                        {star === 5 ? "70%" : star === 4 ? "20%" : "5%"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center text-white font-bold">
                        R
                      </div>
                      <div>
                        <p className="font-semibold">Rahul Sharma</p>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${s <= 5 ? "text-yellow-500 fill-current" : "text-gray-300"}`}
                            />
                          ))}
                          <span className="text-xs text-gray-500 ml-2">
                            2 days ago
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Amazing food! Great quality and timely delivery. Highly
                      recommended!
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Quantity Selector */}
          <div className="flex items-center justify-between mb-6 p-5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl">
            <div>
              <span className="font-semibold text-gray-800">Quantity</span>
              <p className="text-xs text-gray-500 mt-1">
                Select number of servings
              </p>
            </div>
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-gray-50 transition"
              >
                <Minus className="w-5 h-5 text-gray-600" />
              </motion.button>
              <span className="text-2xl font-bold w-12 text-center text-gray-800">
                {quantity}
              </span>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setQuantity(quantity + 1)}
                className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-gray-50 transition"
              >
                <Plus className="w-5 h-5 text-gray-600" />
              </motion.button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddToCart}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-5 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all flex items-center justify-center gap-3 group"
          >
            <ShoppingBag className="w-6 h-6 group-hover:scale-110 transition" />
            Add to Cart • ₹{totalPrice}
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition" />
          </motion.button>

          {/* Delivery & Payment Info */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
              <Truck className="w-5 h-5 text-orange-500" />
              <div>
                <p className="font-medium">Free Delivery</p>
                <p className="text-xs text-gray-500">on orders above ₹500</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
              <Shield className="w-5 h-5 text-orange-500" />
              <div>
                <p className="font-medium">Secure Payment</p>
                <p className="text-xs text-gray-500">
                  100% secure transactions
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
              <Clock className="w-5 h-5 text-orange-500" />
              <div>
                <p className="font-medium">Live Tracking</p>
                <p className="text-xs text-gray-500">Real-time order updates</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Items */}
        {relatedItems.length > 0 && (
          <div className="mt-10 mb-10">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-orange-500" />
                You might also like
              </h2>
              <button className="text-orange-500 text-sm font-semibold flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-x-auto pb-4 scrollbar-hide">
              <div className="flex gap-4">
                {relatedItems.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    whileHover={{ y: -8 }}
                    onClick={() => navigate(`/food/${item.id}`)}
                    className="min-w-[160px] md:min-w-[200px] bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition-all"
                  >
                    <div className="relative h-32 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-110 transition duration-500"
                      />
                      {item.discount > 0 && (
                        <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                          {item.discount}% OFF
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-bold text-sm line-clamp-1">
                        {item.name}
                      </h3>
                      <p className="text-gray-500 text-xs mt-1 line-clamp-1">
                        {item.restaurant}
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                        <span className="text-xs font-semibold">
                          {item.rating}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-base font-bold text-orange-500">
                          ₹{item.price}
                        </span>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(item);
                            toast.success(`${item.name} added!`);
                          }}
                          className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-2 py-1 rounded-lg text-xs font-semibold"
                        >
                          Add
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sticky Add to Cart Bar (Mobile) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md shadow-2xl p-4 z-40 border-t">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-500">Total Price</p>
            <p className="text-xl font-bold text-orange-500">₹{totalPrice}</p>
            {savings > 0 && (
              <p className="text-xs text-green-500">Save ₹{savings}</p>
            )}
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddToCart}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-5 h-5" />
            Add to Cart
          </motion.button>
        </div>
      </div>

      {/* Success Animation */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            className="fixed bottom-28 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 z-50"
          >
            <Check className="w-5 h-5 animate-bounce" />
            Added to cart! 🎉
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FoodDetails;
