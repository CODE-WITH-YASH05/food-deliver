// service/admin/hook/useAdminCategory.js
import { useState, useEffect } from "react";
import { adminCategoryApi } from "../api/categoryApi";

export const useAdminCategory = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await adminCategoryApi.getAll();
      console.log("Categories API Response:", response.data);
      
      // Handle different response structures
      let data = [];
      if (response.data && response.data.data) {
        data = response.data.data;
      } else if (response.data && response.data.categories) {
        data = response.data.categories;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      }
      
      setCategories(data);
      setError(null);
    } catch (err) {
      console.error("Fetch categories error:", err);
      setError(err.response?.data?.error || "Failed to fetch categories");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const addCategory = async (categoryData) => {
    setLoading(true);
    try {
      const response = await adminCategoryApi.create(categoryData);
      await fetchCategories();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Add category error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to add category";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const updateCategory = async (id, categoryData) => {
    setLoading(true);
    try {
      const response = await adminCategoryApi.update(id, categoryData);
      await fetchCategories();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update category error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to update category";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id) => {
    setLoading(true);
    try {
      await adminCategoryApi.delete(id);
      await fetchCategories();
      return { success: true };
    } catch (err) {
      console.error("Delete category error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to delete category";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = async (id, isActive) => {
    setLoading(true);
    try {
      // Fix: Pass category_id correctly
      const response = await adminCategoryApi.toggle(id, isActive);
      await fetchCategories();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Toggle category error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to toggle category";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    categories,
    loading,
    error,
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategory,
  };
};

export default useAdminCategory;