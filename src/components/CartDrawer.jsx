import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';

// Simple fallback image
const FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23333'/%3E%3Ctext x='50' y='50' text-anchor='middle' fill='%23666' font-size='12'%3EFood%3C/text%3E%3C/svg%3E";

// Helper function to get image URL
const getImageUrl = (imagePath) => {
  if (!imagePath) return FALLBACK_IMG;
  if (imagePath.startsWith('http')) return imagePath;
  if (imagePath.startsWith('data:')) return imagePath;
  if (imagePath.startsWith('/media/')) {
    return `http://127.0.0.1:8000${imagePath}`;
  }
  return `http://127.0.0.1:8000/media/${imagePath}`;
};

const CartDrawer = ({ isOpen, onClose }) => {
  const { items, updateQuantity, removeFromCart, totalAmount } = useCartStore();

  const handleUpdateQuantity = (item, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(item.id, item.restaurantId);
    } else {
      updateQuantity(item.id, item.restaurantId, newQuantity);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-gray-900 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <h2 className="text-2xl font-bold text-white">Your Cart</h2>
              <button 
                onClick={onClose} 
                className="p-2 rounded-full hover:bg-gray-800 transition-all"
              >
                <span className="material-symbols-outlined text-white">close</span>
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <span className="material-symbols-outlined text-6xl text-gray-600 mb-4">shopping_cart</span>
                  <p className="text-gray-400">Your cart is empty</p>
                  <button 
                    onClick={onClose} 
                    className="mt-4 text-orange-500 font-bold hover:underline"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={`${item.id}-${item.restaurantId}`} className="flex gap-4 p-4 bg-gray-800 rounded-2xl">
                    {/* Product Image */}
                    <img 
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover bg-gray-700"
                      onError={(e) => { e.target.src = FALLBACK_IMG; }}
                    />
                    
                    {/* Product Details */}
                    <div className="flex-1">
                      <h3 className="font-bold text-white">{item.name}</h3>
                      <p className="text-sm text-gray-400">{item.restaurantName}</p>
                      
                      <div className="flex items-center justify-between mt-2">
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2 bg-gray-700 rounded-full px-2 py-1">
                          <button 
                            onClick={() => handleUpdateQuantity(item, item.quantity - 1)} 
                            className="w-6 h-6 rounded-full hover:bg-gray-600 flex items-center justify-center transition-all"
                          >
                            <span className="material-symbols-outlined text-sm text-white">remove</span>
                          </button>
                          <span className="text-sm font-bold text-white w-6 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => handleUpdateQuantity(item, item.quantity + 1)} 
                            className="w-6 h-6 rounded-full hover:bg-gray-600 flex items-center justify-center transition-all"
                          >
                            <span className="material-symbols-outlined text-sm text-white">add</span>
                          </button>
                        </div>
                        
                        {/* Price - ₹ symbol */}
                        <span className="font-bold text-orange-500">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                    
                    {/* Delete Button */}
                    <button 
                      onClick={() => removeFromCart(item.id, item.restaurantId)} 
                      className="text-gray-500 hover:text-red-500 transition-all"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer - Total and Checkout */}
            {items.length > 0 && (
              <div className="p-6 border-t border-gray-800 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Total</span>
                  <span className="text-2xl font-bold text-orange-500">₹{totalAmount.toFixed(2)}</span>
                </div>
                <Link to="/cart" onClick={onClose}>
                  <button className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-full hover:shadow-lg transition-all">
                    Proceed to Checkout
                  </button>
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;