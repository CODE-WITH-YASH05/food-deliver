import { useState, useEffect } from "react";
import { adminSystemApi } from "../api/systemApi";

export const useAdminSystem = () => {
  const [systemStatus, setSystemStatus] = useState({
    is_open: true,
    is_holiday: false,
    open_time: "10:00",
    close_time: "23:00",
    message: "Service available",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSystemStatus = async () => {
    setLoading(true);
    try {
      const response = await adminSystemApi.getStatus();
      setSystemStatus(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch system status");
    } finally {
      setLoading(false);
    }
  };

  const updateSystem = async (data) => {
    setLoading(true);
    try {
      const response = await adminSystemApi.update(data);
      await fetchSystemStatus();
      return { success: true, data: response.data };
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update system");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemStatus();
  }, []);

  return {
    systemStatus,
    loading,
    error,
    fetchSystemStatus,
    updateSystem,
  };
};

export default useAdminSystem;