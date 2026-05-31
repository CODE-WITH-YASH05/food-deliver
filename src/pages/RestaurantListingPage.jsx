import { useState, useEffect, useMemo, useCallback, memo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import useCategory from "../../service/users/hook/useCategory";
import useFood from "../../service/users/hook/useFood";
import { useOrder } from '../../service/users/hook/useOrder'

// ============================================================
// MEMOIZED CATEGORY CARD COMPONENT
// ============================================================
const CategoryCard = memo(({ category, index, avgPrice, itemCount, rating, reviewCount, priceTier, imageUrl }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ y: -5 }}
      className="group"
    >
      <Link to={`/category/${category.id}`}>
        <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/20 h-full border border-white/5 hover:border-orange-500/30">
          
          {/* Image Container */}
          <div className="relative h-40 overflow-hidden">
            {imageUrl ? (
              <img 
                src={imageUrl} 
                alt={category.name}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/300x200?text=Category';
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-4xl">🍽️</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent" />
            
            {/* Rating Badge */}
            <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md rounded-full px-2 py-0.5 flex items-center gap-0.5">
              <span className="text-yellow-500 text-[10px]">★</span>
              <span className="text-white text-[10px] font-bold">{rating}</span>
              <span className="text-gray-400 text-[8px]">({reviewCount})</span>
            </div>
            
            {/* Item Count Badge */}
            <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md rounded-full px-2 py-0.5">
              <span className="text-[10px] text-white font-medium">
                {itemCount} items
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-3">
            <h3 className="text-sm font-bold text-white group-hover:text-orange-400 transition-colors line-clamp-1">
              {category.name}
            </h3>
            
            <p className="text-gray-400 text-[11px] line-clamp-1 mt-0.5">
              {category.description || `Explore ${category.name} items`}
            </p>
            
            {avgPrice > 0 && (
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-gray-500">Avg. cost</span>
                <span className="text-xs font-semibold text-orange-400">
                  ₹{avgPrice}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-700/50">
              <span className={`text-[9px] font-medium ${priceTier.color}`}>
                {priceTier.label}
              </span>
              <div className="flex items-center gap-0.5 text-orange-400 text-[10px] font-medium">
                <span>Explore</span>
                <span className="material-symbols-outlined text-xs group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
              </div>
            </div>
          </div>

          {/* Hover Border Effect */}
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
        </div>
      </Link>
    </motion.div>
  );
});

CategoryCard.displayName = 'CategoryCard';

// ============================================================
// MAIN COMPONENT
// ============================================================
const RestaurantListingPage = () => {
  const { categories, loading: categoriesLoading } = useCategory();
  const { foods, loading: foodsLoading } = useFood();
  const { reviews } = useOrder();
  
  // ============= STATE =============
  const [searchQuery, setSearchQuery] = useState('')
  const [priceRange, setPriceRange] = useState('all')
  const [sortBy, setSortBy] = useState('popular')
  const [activeDiet, setActiveDiet] = useState('all')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  
  // ============= DEBOUNCED SEARCH =============
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('')
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery)
    }, 300)
    
    return () => clearTimeout(timer)
  }, [searchQuery])

  // ============= PRICE RANGES =============
  const priceRanges = useMemo(() => [
    { id: 'all', label: 'All Prices', min: 0, max: Infinity, icon: 'payments' },
    { id: 'low', label: 'Less than ₹99', min: 0, max: 99, icon: 'trending_down', color: 'text-green-400' },
    { id: 'medium', label: '₹99 - ₹299', min: 99, max: 299, icon: 'trending_flat', color: 'text-blue-400' },
    { id: 'high', label: 'Greater than ₹499', min: 499, max: Infinity, icon: 'trending_up', color: 'text-red-400' }
  ], [])

  // ============= SORT OPTIONS =============
  const sortOptions = useMemo(() => [
    { id: 'popular', label: 'Most Popular', icon: 'trending_up' },
    { id: 'rating', label: 'Top Rated', icon: 'star' },
    { id: 'price_low', label: 'Price: Low to High', icon: 'arrow_upward' },
    { id: 'price_high', label: 'Price: High to Low', icon: 'arrow_downward' },
    { id: 'name_asc', label: 'Name: A to Z', icon: 'sort_by_alpha' }
  ], [])

  // ============= CREATE MAPS FOR QUICK LOOKUP =============
  const foodsByCategory = useMemo(() => {
    const map = new Map();
    foods.forEach(food => {
      const categoryId = food.category;
      if (!map.has(categoryId)) {
        map.set(categoryId, []);
      }
      map.get(categoryId).push(food);
    });
    return map;
  }, [foods]);

  const reviewsByCategory = useMemo(() => {
    const map = new Map();
    reviews.forEach(review => {
      const categoryId = review.category_id;
      if (!map.has(categoryId)) {
        map.set(categoryId, []);
      }
      map.get(categoryId).push(review);
    });
    return map;
  }, [reviews]);

  // ============= CALCULATE CATEGORY STATS WITH useMemo =============
  const categoryStats = useMemo(() => {
    const stats = new Map();
    
    categories.forEach(category => {
      let categoryFoods = foodsByCategory.get(category.id) || [];
      
      // Apply diet filter
      if (activeDiet === 'veg') {
        categoryFoods = categoryFoods.filter(f => f.is_veg === true);
      } else if (activeDiet === 'nonveg') {
        categoryFoods = categoryFoods.filter(f => f.is_veg === false);
      }
      
      const itemCount = categoryFoods.length;
      
      // Calculate average price
      let avgPrice = 0;
      if (itemCount > 0) {
        const total = categoryFoods.reduce((sum, f) => sum + parseFloat(f.price), 0);
        avgPrice = Math.round(total / itemCount);
      }
      
      // Calculate rating
      const categoryReviews = reviewsByCategory.get(category.id) || [];
      let rating = 4.0;
      if (categoryReviews.length > 0) {
        const avg = categoryReviews.reduce((sum, r) => sum + r.rating, 0) / categoryReviews.length;
        rating = Math.round(avg * 10) / 10;
      }
      
      const reviewCount = categoryReviews.length;
      
      // Determine price tier
      let priceTier;
      if (avgPrice < 99) {
        priceTier = { label: 'Budget', color: 'text-green-400', bg: 'bg-green-500/10' };
      } else if (avgPrice < 299) {
        priceTier = { label: 'Moderate', color: 'text-blue-400', bg: 'bg-blue-500/10' };
      } else {
        priceTier = { label: 'Premium', color: 'text-purple-400', bg: 'bg-purple-500/10' };
      }
      
      // Get image URL
      const imageUrl = category.image 
        ? (category.image.startsWith('http') ? category.image : `http://127.0.0.1:8000${category.image}`)
        : null;
      
      stats.set(category.id, {
        itemCount,
        avgPrice,
        rating,
        reviewCount,
        priceTier,
        imageUrl,
        categoryFoods
      });
    });
    
    return stats;
  }, [categories, foodsByCategory, reviewsByCategory, activeDiet]);

  // ============= FILTER AND SORT CATEGORIES (OPTIMIZED) =============
  const filteredCategories = useMemo(() => {
    if (categoriesLoading || foodsLoading) return [];
    
    let filtered = [...categories];
    
    // Filter by search (using debounced value)
    if (debouncedSearchQuery) {
      const query = debouncedSearchQuery.toLowerCase();
      filtered = filtered.filter(cat =>
        cat.name.toLowerCase().includes(query)
      );
    }
    
    // Filter by price range
    if (priceRange !== 'all') {
      const range = priceRanges.find(r => r.id === priceRange);
      filtered = filtered.filter(cat => {
        const stats = categoryStats.get(cat.id);
        return stats && stats.avgPrice >= range.min && stats.avgPrice <= range.max;
      });
    }
    
    // Remove categories with 0 items
    filtered = filtered.filter(cat => {
      const stats = categoryStats.get(cat.id);
      return stats && stats.itemCount > 0;
    });
    
    // Sort categories
    if (sortBy === 'popular') {
      filtered.sort((a, b) => {
        const countA = categoryStats.get(a.id)?.itemCount || 0;
        const countB = categoryStats.get(b.id)?.itemCount || 0;
        return countB - countA;
      });
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => {
        const ratingA = categoryStats.get(a.id)?.rating || 0;
        const ratingB = categoryStats.get(b.id)?.rating || 0;
        return ratingB - ratingA;
      });
    } else if (sortBy === 'price_low') {
      filtered.sort((a, b) => {
        const priceA = categoryStats.get(a.id)?.avgPrice || 0;
        const priceB = categoryStats.get(b.id)?.avgPrice || 0;
        return priceA - priceB;
      });
    } else if (sortBy === 'price_high') {
      filtered.sort((a, b) => {
        const priceA = categoryStats.get(a.id)?.avgPrice || 0;
        const priceB = categoryStats.get(b.id)?.avgPrice || 0;
        return priceB - priceA;
      });
    } else if (sortBy === 'name_asc') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return filtered;
  }, [categories, categoryStats, debouncedSearchQuery, priceRange, sortBy, priceRanges, categoriesLoading, foodsLoading]);

  // ============= CLEAR ALL FILTERS =============
  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setDebouncedSearchQuery('');
    setPriceRange('all');
    setActiveDiet('all');
  }, []);

  // ============= LOADING STATE =============
  if (categoriesLoading || foodsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <div className="text-white/80 text-lg">Loading categories...</div>
        </div>
      </div>
    );
  }

  // ============= RENDER =============
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pt-28 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Explore Categories
          </h1>
          <p className="text-gray-400 text-sm mt-2">Discover delicious food from our curated collections</p>
        </motion.div>

        {/* Diet Filter - Veg/Non-Veg Toggle */}
        <div className="flex justify-center gap-3 mb-6">
          {[
            { id: 'all', label: 'All', icon: '🍽️' },
            { id: 'veg', label: 'Veg Only', icon: '🥬', color: 'green' },
            { id: 'nonveg', label: 'Non-Veg Only', icon: '🍖', color: 'red' }
          ].map(diet => (
            <button
              key={diet.id}
              onClick={() => setActiveDiet(diet.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                activeDiet === diet.id 
                  ? diet.id === 'veg' 
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                    : diet.id === 'nonveg'
                      ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg'
                      : 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <span className="flex items-center gap-1">
                {diet.icon} {diet.label}
              </span>
            </button>
          ))}
        </div>

        {/* Filters Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-4 mb-8"
        >
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden flex items-center justify-between">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-xl text-white text-sm font-medium"
            >
              <span className="material-symbols-outlined text-base">tune</span>
              Filters
              <span className="material-symbols-outlined text-base">{isFilterOpen ? 'expand_less' : 'expand_more'}</span>
            </button>
            {(searchQuery || priceRange !== 'all' || activeDiet !== 'all') && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-orange-400"
              >
                Clear all
              </button>
            )}
          </div>

          <div className={`${isFilterOpen ? 'block' : 'hidden'} lg:block transition-all duration-300`}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              
              {/* Search Bar */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                  <span className="material-symbols-outlined text-base">search</span>
                  Search Category
                </label>
                <div className="relative group">
                  <input
                    type="text"
                    placeholder="Search categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-800/50 text-white text-sm focus:ring-2 focus:ring-orange-500/40 outline-none border border-white/10 focus:border-orange-500"
                  />
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">search</span>
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                  <span className="material-symbols-outlined text-base">payments</span>
                  Cost for Two
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {priceRanges.map(range => (
                    <button
                      key={range.id}
                      onClick={() => setPriceRange(range.id)}
                      className={`group relative px-2 py-2 rounded-xl text-xs font-medium transition-all duration-300 ${
                        priceRange === range.id
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                          : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white border border-white/5'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        <span className="material-symbols-outlined text-sm">{range.icon}</span>
                        <span className="text-[11px]">{range.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Options */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                  <span className="material-symbols-outlined text-base">sort</span>
                  Sort by
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {sortOptions.map(option => (
                    <button
                      key={option.id}
                      onClick={() => setSortBy(option.id)}
                      className={`px-2 py-2 rounded-xl text-xs font-medium transition-all duration-300 flex items-center justify-center gap-1 ${
                        sortBy === option.id
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                          : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white border border-white/5'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{option.icon}</span>
                      <span className="text-[11px] hidden sm:inline">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Filters Display */}
            {(searchQuery || priceRange !== 'all' || activeDiet !== 'all') && (
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
                <span className="text-xs text-gray-500">Active filters:</span>
                {activeDiet !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-500/20 rounded-full text-xs text-orange-400">
                    {activeDiet === 'veg' ? '🥬 Veg Only' : '🍖 Non-Veg Only'}
                    <button onClick={() => setActiveDiet('all')} className="hover:text-orange-300">×</button>
                  </span>
                )}
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-500/20 rounded-full text-xs text-orange-400">
                    Search: {searchQuery}
                    <button onClick={() => setSearchQuery('')} className="hover:text-orange-300">×</button>
                  </span>
                )}
                {priceRange !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-500/20 rounded-full text-xs text-orange-400">
                    Price: {priceRanges.find(r => r.id === priceRange)?.label}
                    <button onClick={() => setPriceRange('all')} className="hover:text-orange-300">×</button>
                  </span>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* Results Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-500 text-sm">restaurant_menu</span>
            <p className="text-gray-400 text-sm">
              Found <span className="text-orange-500 font-bold">{filteredCategories.length}</span> categories
            </p>
          </div>
          {(searchQuery || priceRange !== 'all' || activeDiet !== 'all') && (
            <button
              onClick={clearAllFilters}
              className="text-sm text-orange-400 hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">refresh</span>
              Clear all filters
            </button>
          )}
        </div>

        {/* Categories Grid */}
        {filteredCategories.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center py-16 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10"
          >
            <span className="material-symbols-outlined text-6xl text-gray-600 mb-4">category</span>
            <p className="text-gray-400 text-lg">No categories found</p>
            <p className="text-gray-500 text-sm mt-2">Try adjusting your filters</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <AnimatePresence>
              {filteredCategories.map((category, index) => {
                const stats = categoryStats.get(category.id);
                return (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    index={index}
                    avgPrice={stats?.avgPrice || 0}
                    itemCount={stats?.itemCount || 0}
                    rating={stats?.rating || 4.0}
                    reviewCount={stats?.reviewCount || 0}
                    priceTier={stats?.priceTier || { label: 'Budget', color: 'text-green-400', bg: 'bg-green-500/10' }}
                    imageUrl={stats?.imageUrl || null}
                  />
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </main>
  )
}

export default RestaurantListingPage  