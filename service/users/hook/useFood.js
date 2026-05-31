// service/users/hook/useFood.js
import { useEffect, useState } from "react";
import { getFoods, getSystemStatus } from "../api/food";

const useFood = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [systemOpen, setSystemOpen] = useState(true);
  const [systemMessage, setSystemMessage] = useState(null);

  const fetchFoods = async (filters = {}) => {
    setLoading(true);
    try {
      // Fetch system status first
      try {
        const systemRes = await getSystemStatus();
        setSystemOpen(systemRes.data.is_open);
        setSystemMessage(systemRes.data.message);
        
        // If system is closed, return empty foods
        if (!systemRes.data.is_open) {
          setFoods([]);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error("Error fetching system status:", err);
      }
      
      // Fetch foods
      const response = await getFoods(filters);
      const data = response.data.data || response.data;
      
      // Filter only available items (system open, category active, item available)
      const availableFoods = Array.isArray(data) ? data.filter(item => {
        // Check if item can be ordered
        const canOrder = item.can_order !== undefined ? item.can_order : item.is_available;
        return canOrder === true;
      }) : [];
      
      setFoods(availableFoods);
      setError(null);
    } catch (err) {
      console.error("Error fetching foods:", err);
      setError(err.response?.data?.error || "Failed to fetch foods");
      setFoods([]);
    } finally {
      setLoading(false);
    }
  };

  // Get foods by category
  const getFoodsByCategory = (categoryId) => {
    return foods.filter(food => food.category === categoryId);
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  return { 
    foods, 
    loading, 
    error, 
    systemOpen,
    systemMessage,
    fetchFoods, 
    getFoodsByCategory 
  };
};

export default useFood;