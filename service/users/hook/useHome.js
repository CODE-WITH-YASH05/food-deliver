import { useEffect, useState } from "react";
import { getHomeData } from "../api/homeApi";

const useHome = () => {
  const [banners, setBanners] = useState([]);
  const [flashSales, setFlashSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHomeData = async () => {
    setLoading(true);
    try {
      const response = await getHomeData();
      const data = response.data;
      
      setBanners(data.banners || []);
      setFlashSales(data.flash_sale || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching home data:", err);
      setError(err.response?.data?.error || "Failed to fetch home data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  return { banners, flashSales, loading, error, fetchHomeData };
};

export default useHome;