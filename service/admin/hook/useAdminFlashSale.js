import { useState, useEffect } from "react";
import { adminFlashSaleApi } from "../api/flashSaleApi";

export const useAdminFlashSale = () => {
  const [flashSales, setFlashSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

const fetchFlashSales = async () => {
  setLoading(true);

  try {
    const response = await adminFlashSaleApi.getAll();

    console.log("FLASH RESPONSE:", response.data);

    let flashSalesData = [];

    // ✅ correct response parsing
    if (response.data?.data) {
      flashSalesData = response.data.data;
    } else if (Array.isArray(response.data)) {
      flashSalesData = response.data;
    }

    setFlashSales(flashSalesData);
    setError(null);

  } catch (err) {
    console.error(err);
    setError("Failed to fetch flash sales");
    setFlashSales([]);
  } finally {
    setLoading(false);
  }
};

  const addFlashSale = async (saleData) => {
    setLoading(true);
    try {
      const response = await adminFlashSaleApi.create(saleData);
      await fetchFlashSales(); // Refresh the list
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Add error:", err);
      setError(err.response?.data?.error || "Failed to add flash sale");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  const updateFlashSale = async (id, saleData) => {
    setLoading(true);
    try {
      const response = await adminFlashSaleApi.update(id, saleData);
      await fetchFlashSales(); // Refresh the list
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update error:", err);
      setError(err.response?.data?.error || "Failed to update flash sale");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  const deleteFlashSale = async (id) => {
    setLoading(true);
    try {
      await adminFlashSaleApi.delete(id);
      await fetchFlashSales(); // Refresh the list
      return { success: true };
    } catch (err) {
      console.error("Delete error:", err);
      setError(err.response?.data?.error || "Failed to delete flash sale");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  const toggleFlashSale = async (id, isActive) => {
    setLoading(true);
    try {
      const response = await adminFlashSaleApi.toggle(id, isActive);
      await fetchFlashSales(); // Refresh the list to show updated status
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Toggle error:", err);
      setError(err.response?.data?.error || "Failed to toggle flash sale");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashSales();
  }, []);

  return {
    flashSales,
    loading,
    error,
    fetchFlashSales,
    addFlashSale,
    updateFlashSale,
    deleteFlashSale,
    toggleFlashSale,
  };
};

export default useAdminFlashSale;