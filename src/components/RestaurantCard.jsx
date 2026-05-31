import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const RestaurantCard = ({ category, index }) => {
  if (!category) return null;

  const imageUrl = category.image 
    ? (category.image.startsWith('http') ? category.image : `http://127.0.0.1:8000${category.image}`)
    : null;

  // Calculate average price (this would come from API ideally)
  const avgPrice = category.avgPrice || 450;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      className="group relative bg-gray-800 rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-orange-500/20 cursor-pointer"
    >
      <Link to={`/category/${category.id}`}>
        <div className="h-48 overflow-hidden relative">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={category.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400x300?text=Category'
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
              <span className="text-6xl">🍽️</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Item Count Badge */}
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md rounded-full px-3 py-1">
            <span className="text-xs text-white font-medium">
              {category.itemCount || 0} items
            </span>
          </div>
        </div>
        
        <div className="p-5">
          <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors mb-2">
            {category.name}
          </h3>
          
          <p className="text-gray-400 text-sm line-clamp-2 mb-3">
            {category.description || `Explore delicious ${category.name} items`}
          </p>

          {/* Price Range Indicator */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700">
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-500">Avg. cost for two:</span>
              <span className="text-sm font-semibold text-orange-400">
                ₹{avgPrice}
              </span>
            </div>
            <div className="flex items-center gap-1 text-orange-400 text-sm font-medium">
              <span>Explore</span>
              <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>
        </div>

        {/* Hover Border Effect */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
      </Link>
    </motion.div>
  )
}

export default RestaurantCard