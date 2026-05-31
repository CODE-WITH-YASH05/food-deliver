import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { FaStar,  FaPlus, FaMinus, FaLeaf, FaFire } from 'react-icons/fa';

const Foods = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [quantities, setQuantities] = useState({});

  useEffect(() => {
    // Mock data
    const mockRestaurant = {
      id: parseInt(id),
      name: id === '1' ? 'Burger King' : id === '2' ? 'Pizza Hut' : 'KFC',
      cuisine: id === '1' ? 'American' : id === '2' ? 'Italian' : 'American',
      rating: id === '1' ? 4.5 : id === '2' ? 4.3 : 4.4,
      image: id === '1' ? '🍔' : id === '2' ? '🍕' : '🍗',
    };

    const mockMenu = [
      { id: 1, name: 'Whopper Burger', description: 'Flame-grilled beef with fresh veggies', price: 249, category: 'Burgers', image: '🍔', popular: true, veg: false },
      { id: 2, name: 'French Fries', description: 'Crispy golden fries', price: 99, category: 'Sides', image: '🍟', popular: true, veg: true },
      { id: 3, name: 'Chicken Wings', description: 'Spicy chicken wings', price: 299, category: 'Starters', image: '🍗', popular: false, veg: false },
      { id: 4, name: 'Veg Burger', description: 'Delicious veg patty', price: 149, category: 'Burgers', image: '🥬', popular: true, veg: true },
      { id: 5, name: 'Soft Drink', description: 'Coke, Sprite, Fanta', price: 49, category: 'Beverages', image: '🥤', popular: true, veg: true },
      { id: 6, name: 'Chocolate Shake', description: 'Creamy chocolate shake', price: 149, category: 'Beverages', image: '🥛', popular: true, veg: true },
      { id: 7, name: 'Chicken Burger', description: 'Grilled chicken patty', price: 199, category: 'Burgers', image: '🍔', popular: false, veg: false },
      { id: 8, name: 'Onion Rings', description: 'Crispy onion rings', price: 129, category: 'Sides', image: '🧅', popular: false, veg: true },
    ];

    setRestaurant(mockRestaurant);
    setMenuItems(mockMenu);
  }, [id]);

  const categories = ['all', ...new Set(menuItems.map(item => item.category))];
  const filteredItems = selectedCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === selectedCategory);

  const handleAddToCart = (item) => {
    const quantity = quantities[item.id] || 1;
    addToCart({ ...item, quantity }, restaurant);
    setQuantities({ ...quantities, [item.id]: 0 });
  };

  const updateQuantity = (itemId, delta) => {
    setQuantities(prev => ({
      ...prev,
      [itemId]: Math.max(0, (prev[itemId] || 0) + delta)
    }));
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      {/* Restaurant Header */}
      {restaurant && (
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-orange-500 to-red-500 text-white"
        >
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row items-center md:items-start md:space-x-8">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-8xl mb-4 md:mb-0"
              >
                {restaurant.image}
              </motion.div>
              <div className="text-center md:text-left">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">{restaurant.name}</h1>
                <p className="text-xl mb-4">{restaurant.cuisine} Cuisine</p>
                <div className="flex items-center justify-center md:justify-start space-x-4">
                  <div className="flex items-center bg-white/20 px-4 py-2 rounded-full">
                    <FaStar className="mr-2" />
                    {restaurant.rating}
                  </div>
                  <div className="bg-white/20 px-4 py-2 rounded-full">
                    30-35 min
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 overflow-x-auto"
        >
          <div className="flex space-x-2 pb-2">
            {categories.map((category) => (
              <motion.button
                key={category}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-full whitespace-nowrap font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-orange-100'
                }`}
              >
                {category === 'all' ? 'All Items' : category}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all"
              >
                <div className="flex p-4">
                  <div className="flex-1 pr-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-bold">{item.name}</h3>
                      {item.popular && (
                        <motion.span
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full flex items-center"
                        >
                          <FaFire className="mr-1" /> Popular
                        </motion.span>
                      )}
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                    
                    <div className="flex items-center mb-3">
                      {item.veg ? (
                        <span className="text-green-600 border border-green-600 px-2 py-1 rounded-full text-xs flex items-center">
                          <FaLeaf className="mr-1" /> Vegetarian
                        </span>
                      ) : (
                        <span className="text-red-600 border border-red-600 px-2 py-1 rounded-full text-xs">
                          Non-veg
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-orange-500">₹{item.price}</span>
                      
                      {quantities[item.id] > 0 ? (
                        <div className="flex items-center space-x-3 bg-orange-100 rounded-full px-2 py-1">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center"
                          >
                            <FaMinus size={12} />
                          </motion.button>
                          <span className="font-bold text-orange-600 w-8 text-center">
                            {quantities[item.id]}
                          </span>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center"
                          >
                            <FaPlus size={12} />
                          </motion.button>
                        </div>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            updateQuantity(item.id, 1);
                            handleAddToCart(item);
                          }}
                          className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:shadow-lg"
                        >
                          Add to Cart
                        </motion.button>
                      )}
                    </div>
                  </div>
                  
                  <motion.div
                    whileHover={{ rotate: 5, scale: 1.1 }}
                    className="w-24 h-24 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl flex items-center justify-center text-5xl"
                  >
                    {item.image}
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Foods;