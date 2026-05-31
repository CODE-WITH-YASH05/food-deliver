import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useCartStore } from '../store/cartStore'

const FoodCard = ({ item, index }) => {
  const addToCart = useCartStore((state) => state.addToCart)
  const [added, setAdded] = useState(false)
  const [quantity, setQuantity] = useState(1)

  if (!item) return null

  const discountPercent = item.discount_percent || 
    (item.original_price > item.price ? 
      Math.round(((item.original_price - item.price) / item.original_price) * 100) : 0)

  const imageUrl = item.image ? `http://127.0.0.1:8000${item.image}` : null

  const handleAddToCart = () => {
    const product = {
      id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      original_price: item.original_price,
      image: item.image,
      category: item.category_name,
      isVeg: item.is_veg,
      preparation_time: item.preparation_time,
      rating: item.rating
    }
    
    for (let i = 0; i < quantity; i++) {
      addToCart(product, null, null)
    }
    
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
    setQuantity(1)
  }

  const updateQuantity = (change) => {
    const newQuantity = quantity + change
    if (newQuantity >= 1) {
      setQuantity(newQuantity)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -5 }}
      className="group relative bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-orange-500/30 transition-all duration-300"
    >
      <div className="relative h-40 overflow-hidden bg-gray-700">
        {imageUrl ? (
          <img 
            src={imageUrl}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => e.target.src = 'https://via.placeholder.com/300x200?text=Food'}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-orange-500 to-red-500">
            <span className="text-3xl">🍽️</span>
          </div>
        )}
        <div className={`absolute top-2 left-2 w-5 h-5 rounded-full flex items-center justify-center ${item.is_veg ? 'bg-green-500' : 'bg-red-500'}`}>
          <span className="text-white text-[10px]">{item.is_veg ? '🥬' : '🍖'}</span>
        </div>
        {discountPercent > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {discountPercent}% OFF
          </div>
        )}
      </div>
      
      <div className="p-3">
        <h3 className="font-bold text-white text-sm line-clamp-1 group-hover:text-orange-400 transition-colors">
          {item.name}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <div>
            {item.original_price > item.price ? (
              <div className="flex items-center gap-1">
                <span className="font-bold text-orange-500 text-sm">₹{parseFloat(item.price).toFixed(2)}</span>
                <span className="text-xs text-gray-500 line-through">₹{parseFloat(item.original_price).toFixed(2)}</span>
              </div>
            ) : (
              <span className="font-bold text-orange-500 text-sm">₹{parseFloat(item.price).toFixed(2)}</span>
            )}
          </div>
          
          {added ? (
            <div className="px-2 py-1 rounded-full bg-green-500 text-white text-xs font-bold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-sm">check</span>
              Added
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-0.5 bg-gray-700 rounded-full">
                <button onClick={() => updateQuantity(-1)} className="w-5 h-5 rounded-full hover:bg-gray-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-xs text-white">remove</span>
                </button>
                <span className="text-xs font-bold text-white min-w-[20px] text-center">{quantity}</span>
                <button onClick={() => updateQuantity(1)} className="w-5 h-5 rounded-full hover:bg-gray-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-xs text-white">add</span>
                </button>
              </div>
              <button onClick={handleAddToCart} className="px-2 py-1 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold">
                Add
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default FoodCard