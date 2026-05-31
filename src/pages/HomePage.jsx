import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import HeroSlider from "../components/HeroSlider";
import RestaurantCard from "../components/RestaurantCard";
import useHome from "../../service/users/hook/useHome";
import useCategory from "../../service/users/hook/useCategory";
import useFood from "../../service/users/hook/useFood";
import { useOrder } from "../../service/users/hook/useOrder";

const HomePage = () => {
  const { banners, flashSales, loading: homeLoading } = useHome();
  const {
    loading: foodsLoading,
    systemOpen,
    systemMessage,
  } = useFood();
  const { categories, loading: categoriesLoading } = useCategory();
  const [loading, setLoading] = useState(true);
  const { reviews } = useOrder();

  // Loading state management
  useEffect(() => {
    if (!homeLoading && !foodsLoading && !categoriesLoading) {
      setTimeout(() => setLoading(false), 500);
    }
  }, [homeLoading, foodsLoading, categoriesLoading]);

  // Show system closed message
  if (!loading && systemOpen === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center p-8 max-w-md">
          <div className="text-7xl mb-4">🔴</div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Delivery is Currently Closed
          </h1>
          <p className="text-gray-400">
            {systemMessage || "Please check back later!"}
          </p>
          <div className="mt-6 text-sm text-gray-500">
            <p>⏰ Opening Hours: 10:00 AM - 11:00 PM</p>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading || homeLoading || foodsLoading || categoriesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <div className="text-white/80 text-lg">Loading amazing food...</div>
        </div>
      </div>
    );
  }

  return (
    <main className="pt-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Dynamic Hero Slider from Backend */}
      <HeroSlider slides={banners} />

      {/* Dynamic Flash Sale Banner - ONLY from Admin */}
      {flashSales.length > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-orange-500 py-3 overflow-hidden">
          <div className="flex items-center justify-center gap-6 md:gap-8 text-white text-sm font-medium whitespace-nowrap">
            {flashSales.map((sale, idx) => (
              <motion.div
                key={sale.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-center gap-2"
              >
                <span className="text-yellow-300 text-base">⚡</span>
                <span>{sale.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Browse by Crave - Categories Section */}
      <section className="py-12 md:py-16 bg-gray-800/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
                Browse by <span className="text-orange-500">Crave</span>
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                Discover your favorite flavors
              </p>
            </div>
            <Link to="/restaurants">
              <button className="text-orange-500 font-bold hover:underline text-sm flex items-center gap-1">
                View All{" "}
                <span className="material-symbols-outlined text-sm">
                  arrow_forward
                </span>
              </button>
            </Link>
          </div>

          <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar">
            {categories.map((category, index) => (
              <Link to={`/category/${category.id}`} key={category.id}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.02 }}
                  whileHover={{ y: -8 }}
                  className="min-w-[140px] sm:min-w-[160px] group cursor-pointer"
                >
                  <div className="bg-gray-800 rounded-2xl p-4 text-center transition-all hover:bg-orange-500 hover:scale-105">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-2 -mt-8 transition-transform duration-500 group-hover:-translate-y-2">
                      {category.image ? (
                        <img
                          src={`http://127.0.0.1:8000${category.image}`}
                          alt={category.name}
                          className="w-full h-full object-cover rounded-full shadow-xl"
                          onError={(e) =>
                            (e.target.src = "/placeholder-food.png")
                          }
                        />
                      ) : (
                        <div className="w-full h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                          <span className="text-2xl sm:text-3xl">🍽️</span>
                        </div>
                      )}
                    </div>
                    <h3 className="font-bold text-white text-sm">
                      {category.name}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      {category.itemCount || 0} Items
                    </p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Daily Specials Banner */}
      <section className="py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 p-6 md:p-10">
            <div className="absolute inset-0 bg-black/20" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl md:text-3xl font-bold text-white">
                  Daily Specials
                </h3>
                <p className="text-white/80 text-sm mt-1">
                  Get up to 40% off on selected items
                </p>
              </div>
              <div className="flex gap-4">
                <div className="text-center bg-white/20 rounded-xl px-4 py-2 backdrop-blur">
                  <span className="text-2xl font-bold text-white">12</span>
                  <p className="text-xs text-white/80">Hours</p>
                </div>
                <div className="text-center bg-white/20 rounded-xl px-4 py-2 backdrop-blur">
                  <span className="text-2xl font-bold text-white">45</span>
                  <p className="text-xs text-white/80">Mins</p>
                </div>
                <div className="text-center bg-white/20 rounded-xl px-4 py-2 backdrop-blur">
                  <span className="text-2xl font-bold text-white">30</span>
                  <p className="text-xs text-white/80">Secs</p>
                </div>
              </div>
              <button className="bg-white text-purple-600 px-6 py-2 rounded-full font-bold text-sm hover:scale-105 transition">
                Grab Deal →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Categories Grid */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
                Trending <span className="text-orange-500">Categories</span>
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                Most loved by our customers
              </p>
            </div>
            <Link to="/restaurants">
              <button className="text-orange-500 font-bold hover:underline text-sm flex items-center gap-1">
                View All{" "}
                <span className="material-symbols-outlined text-sm">
                  arrow_forward
                </span>
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {categories.slice(0, 6).map((category, index) => (
              <RestaurantCard
                key={category.id}
                category={category}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-white mb-8">
            What Our <span className="text-orange-500">Customers Say</span>
          </h2>

          {!reviews || reviews.length === 0 ? (
            <div className="text-center py-12 bg-white/5 rounded-3xl border border-white/10">
              <div className="text-5xl mb-4">⭐</div>
              <p className="text-gray-400 text-lg">No reviews yet</p>
              <p className="text-gray-500 text-sm mt-1">
                Customer reviews will appear here
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {reviews.slice(0, 6).map((review, i) => (
                <motion.div
                  key={review.id || i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-gray-800 rounded-2xl p-5 border border-white/10 hover:border-orange-500/30 transition-all"
                >
                  {/* Stars */}
                  <div className="flex gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`text-lg ${
                          star <= review.rating
                            ? "text-yellow-500"
                            : "text-gray-600"
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>

                  {/* Review Text */}
                  <p className="text-gray-300 text-sm leading-relaxed min-h-[60px]">
                    "
                    {review.review ||
                      review.review_text ||
                      "Amazing food and fast delivery!"}
                    "
                  </p>

                  {/* User Info */}
                  <div className="flex items-center gap-3 mt-5">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold">
                        {(review.user || "U").charAt(0).toUpperCase()}
                      </span>
                    </div>

                    <div>
                      <p className="text-white font-semibold text-sm">
                        {review.user || "Anonymous"}
                      </p>
                      <p className="text-gray-500 text-xs">
                        {review.date || "Just now"}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default HomePage;