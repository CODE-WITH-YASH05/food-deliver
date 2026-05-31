// service/admin/hook/useAdminFood.js
import { useState, useEffect } from "react";
import { adminFoodApi } from "../api/foodApi";

export const useAdminFood = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchFoods = async (filters = {}) => {
    setLoading(true);
    try {
      const response = await adminFoodApi.getAll(filters);
      console.log("Food API Response:", response.data);
      
      let data = [];
      if (response.data && response.data.data) {
        data = response.data.data;
      } else if (response.data && response.data.foods) {
        data = response.data.foods;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      }
      console.log("FOODS DATA =>", data);
      setFoods(data);
      
      setError(null);
    } catch (err) {
      console.error("Fetch foods error:", err);
      setError(err.response?.data?.error || "Failed to fetch foods");
      setFoods([]);
    } finally {
      setLoading(false);
    }
  };

  const addFood = async (foodData) => {
    setLoading(true);
    try {
      const response = await adminFoodApi.create(foodData);
      console.log("Add food response:", response.data);
      await fetchFoods();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Add food error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to add food";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const updateFood = async (id, foodData) => {
    setLoading(true);
    try {
      const response = await adminFoodApi.update(id, foodData);
      console.log("Update food response:", response.data);
      await fetchFoods();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update food error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to update food";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const deleteFood = async (id) => {
    setLoading(true);
    try {
      await adminFoodApi.delete(id);
      await fetchFoods();
      return { success: true };
    } catch (err) {
      console.error("Delete food error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to delete food";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const toggleFood = async (id, isAvailable) => {
    setLoading(true);
    try {
      const response = await adminFoodApi.toggle(id, isAvailable);
      console.log("Toggle food response:", response.data);
      await fetchFoods();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Toggle food error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to toggle food";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  return {
    foods,
    loading,
    error,
    fetchFoods,
    addFood,
    updateFood,
    deleteFood,
    toggleFood,
  };
};

export default useAdminFood;