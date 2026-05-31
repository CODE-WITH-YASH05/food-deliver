import { useState, useEffect } from "react";
import { adminBannerApi } from "../api/bannerApi";

export const useAdminBanner = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

const fetchBanners = async () => {
  setLoading(true);

  try {
    const response = await adminBannerApi.getAll();

    console.log("BANNER RESPONSE:", response.data);

    let bannersData = [];

    // ✅ correct parsing
    if (response.data?.banners) {
      bannersData = response.data.banners;
    } else if (response.data?.data) {
      bannersData = response.data.data;
    } else if (Array.isArray(response.data)) {
      bannersData = response.data;
    }

    setBanners(bannersData);
    setError(null);

  } catch (err) {
    console.error(err);
    setError("Failed to fetch banners");
    setBanners([]);
  } finally {
    setLoading(false);
  }
};

  const addBanner = async (bannerData) => {
    setLoading(true);
    try {
      const response = await adminBannerApi.create(bannerData);
      await fetchBanners();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Add error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to add banner";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const updateBanner = async (id, bannerData) => {
    setLoading(true);
    try {
      const response = await adminBannerApi.update(id, bannerData);
      await fetchBanners();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update error:", err);
      setError(err.response?.data?.error || "Failed to update banner");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  const deleteBanner = async (id) => {
    setLoading(true);
    try {
      await adminBannerApi.delete(id);
      await fetchBanners();
      return { success: true };
    } catch (err) {
      console.error("Delete error:", err);
      setError(err.response?.data?.error || "Failed to delete banner");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  const toggleBanner = async (id, isActive) => {
    setLoading(true);
    try {
      const response = await adminBannerApi.toggle(id, isActive);
      await fetchBanners();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Toggle error:", err);
      setError(err.response?.data?.error || "Failed to toggle banner");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  return {
    banners,
    loading,
    error,
    fetchBanners,
    addBanner,
    updateBanner,
    deleteBanner,
    toggleBanner,
  };
};

export default useAdminBanner;