// service/admin/hook/useAdminRestaurant.js
import { useState, useEffect } from "react";
import { adminRestaurantApi } from "../api/restaurantApi";

export const useAdminRestaurant = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const response = await adminRestaurantApi.getAll();
      console.log("Restaurants API Response:", response.data);

      // Handle different response structures
      let restaurantsData = [];
      if (response.data?.restaurants) {
        restaurantsData = response.data.restaurants;
      } else if (response.data?.data?.restaurants) {
        restaurantsData = response.data.data.restaurants;
      } else if (Array.isArray(response.data)) {
        restaurantsData = response.data;
      } else if (Array.isArray(response.data?.data)) {
        restaurantsData = response.data.data;
      }

      setRestaurants(restaurantsData);
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.response?.data?.error || "Failed to fetch restaurants");
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  const addRestaurant = async (restaurantData) => {
    setLoading(true);
    try {
      const response = await adminRestaurantApi.create(restaurantData);
      await fetchRestaurants();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Add error:", err);
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to add restaurant";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const updateRestaurant = async (id, restaurantData) => {
    setLoading(true);
    try {
      const response = await adminRestaurantApi.update(id, restaurantData);
      await fetchRestaurants();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update error:", err);
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to update restaurant";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const deleteRestaurant = async (id) => {
    setLoading(true);
    try {
      await adminRestaurantApi.delete(id);
      await fetchRestaurants();
      return { success: true };
    } catch (err) {
      console.error("Delete error:", err);
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to delete restaurant";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };
  const toggleRestaurant = async (id, isActive) => {
    setLoading(true);

    try {
      const response = await adminRestaurantApi.toggle(id, isActive);

      // Update UI instantly
      setRestaurants((prev) =>
        prev.map((restaurant) =>
          restaurant.id === id
            ? {
                ...restaurant,
                is_active: isActive,
              }
            : restaurant,
        ),
      );

      return {
        success: true,
        data: response.data,
      };
    } catch (err) {
      console.error("Toggle error:", err);

      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to toggle restaurant";

      setError(errorMsg);

      return {
        success: false,
        error: errorMsg,
      };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  return {
    restaurants,
    loading,
    error,
    fetchRestaurants,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant,
    toggleRestaurant,
  };
};

export default useAdminRestaurant;
