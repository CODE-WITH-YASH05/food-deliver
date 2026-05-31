// src/service/hook/useSystem.js
import { useState, useEffect } from "react";
import { systemApi } from "../api/systemApi";

export const useSystem = () => {
  const [systemStatus, setSystemStatus] = useState({
    is_open: true,
    is_holiday: false,
    message: "Service available"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch system status
  const fetchSystemStatus = async () => {
    setLoading(true);
    try {
      const response = await systemApi.getStatus();
      setSystemStatus(response.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching system status:", err);
      setError(err.response?.data?.error || "Failed to fetch system status");
    } finally {
      setLoading(false);
    }
  };

  // Update system (ON/OFF)
  const updateSystem = async (data) => {
    setLoading(true);
    try {
      const response = await systemApi.updateSystem(data);
      await fetchSystemStatus(); // Refresh status
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Error updating system:", err);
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

export default useSystem;