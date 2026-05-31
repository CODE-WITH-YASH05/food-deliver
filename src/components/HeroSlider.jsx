import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'

const HeroSlider = ({ slides }) => {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (!slides || slides.length === 0) return
    
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides])

  if (!slides || slides.length === 0) {
    return (
      <div className="relative h-[500px] bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-4xl font-bold mb-4">Welcome to Foodie</h1>
          <p className="text-lg">Delicious food delivered to your doorstep</p>
        </div>
      </div>
    )
  }

  const currentSlide = slides[currentIndex]

  return (
    <div className="relative h-[500px] md:h-[550px] lg:h-[600px] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <img 
            src={currentSlide?.image?.startsWith('http') 
              ? currentSlide.image 
              : `http://127.0.0.1:8000${currentSlide?.image}`}
            alt={currentSlide?.title || 'Food Banner'}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/1200x600?text=Food+Banner'
            }}
          />
          
          {/* Dark Overlay for better text visibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
          
          {/* Content */}
          <div className="absolute inset-0 flex items-center">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="max-w-2xl"
              >
                {/* Subtitle */}
                {currentSlide?.subtitle && (
                  <p className="text-orange-400 text-sm md:text-base uppercase tracking-wider mb-3 font-semibold">
                    {currentSlide.subtitle}
                  </p>
                )}
                
                {/* Title */}
                {currentSlide?.title && (
                  <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-4 leading-tight">
                    {currentSlide.title}
                  </h1>
                )}
                
                {/* Description (if any) */}
                {currentSlide?.description && (
                  <p className="text-gray-200 text-base md:text-lg mb-6 max-w-xl">
                    {currentSlide.description}
                  </p>
                )}
                
                {/* Button */}
                <Link to={currentSlide?.button_link || '/restaurants'}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 md:px-8 py-2.5 md:py-3 rounded-full font-bold text-sm md:text-base shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    {currentSlide?.button_text || 'Explore Now'}
                  </motion.button>
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Dots Navigation */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2 z-20">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`transition-all duration-300 rounded-full ${
                currentIndex === index 
                  ? 'w-8 h-2 bg-orange-500' 
                  : 'w-2 h-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default HeroSlider