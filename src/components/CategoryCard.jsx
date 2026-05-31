import React from 'react';
import { motion } from 'framer-motion';

const CategoryCard = ({ category, onClick, isSelected }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onClick(category.id)}
      className={`flex flex-col items-center p-3 rounded-2xl transition-all ${
        isSelected
          ? `bg-gradient-to-r ${category.color} text-white shadow-lg`
          : 'bg-white text-gray-700 shadow-md hover:shadow-lg'
      }`}
    >
      <span className="text-3xl mb-2">{category.icon}</span>
      <span className="text-xs font-semibold">{category.name}</span>
      <span className="text-[10px] mt-1 opacity-75">{category.count} items</span>
    </motion.button>
  );
};

export default React.memo(CategoryCard);