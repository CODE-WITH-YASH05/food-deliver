// service/admin/hook/useAdminDelivery.js
import { useState, useEffect, useCallback, useRef } from "react";
import { adminDeliveryApi } from "../api/deliveryBoyApi";

export const useAdminDelivery = () => {
  const [deliveryCharges, setDeliveryCharges] = useState([]);
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const hasFetched = useRef(false);

  // ================= DELIVERY CHARGE MANAGEMENT =================

  const fetchDeliveryCharges = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminDeliveryApi.getDeliveryCharges();
      let data = [];
      if (response.data && response.data.delivery_charges) {
        data = response.data.delivery_charges;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      }
      setDeliveryCharges(data);
      setError(null);
    } catch (err) {
      console.error("Fetch delivery charges error:", err);
      setError(err.response?.data?.error || "Failed to fetch delivery charges");
    } finally {
      setLoading(false);
    }
  }, []);

  const createDeliveryCharge = useCallback(
    async (chargeData) => {
      setLoading(true);
      try {
        const response =
          await adminDeliveryApi.createDeliveryCharge(chargeData);
        await fetchDeliveryCharges();
        return { success: true, data: response.data };
      } catch (err) {
        console.error("Create delivery charge error:", err);
        const errorMsg =
          err.response?.data?.error || "Failed to create delivery charge";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchDeliveryCharges],
  );

  const updateDeliveryCharge = useCallback(
    async (id, chargeData) => {
      setLoading(true);
      try {
        const response = await adminDeliveryApi.updateDeliveryCharge(
          id,
          chargeData,
        );
        await fetchDeliveryCharges();
        return { success: true, data: response.data };
      } catch (err) {
        console.error("Update delivery charge error:", err);
        const errorMsg =
          err.response?.data?.error || "Failed to update delivery charge";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchDeliveryCharges],
  );

  const deleteDeliveryCharge = useCallback(
    async (id) => {
      setLoading(true);
      try {
        await adminDeliveryApi.deleteDeliveryCharge(id);
        await fetchDeliveryCharges();
        return { success: true };
      } catch (err) {
        console.error("Delete delivery charge error:", err);
        const errorMsg =
          err.response?.data?.error || "Failed to delete delivery charge";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchDeliveryCharges],
  );

  // ================= DELIVERY BOY MANAGEMENT =================

  const fetchDeliveryBoys = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminDeliveryApi.getDeliveryBoys();
      let data = [];
      if (response.data && response.data.delivery_boys) {
        data = response.data.delivery_boys;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      }
      setDeliveryBoys(data);
      setError(null);
    } catch (err) {
      console.error("Fetch delivery boys error:", err);
      setError(err.response?.data?.error || "Failed to fetch delivery boys");
      setDeliveryBoys([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createDeliveryBoy = useCallback(
    async (boyData) => {
      setLoading(true);
      try {
        const response = await adminDeliveryApi.createDeliveryBoy(boyData);
        await fetchDeliveryBoys();
        return { success: true, data: response.data };
      } catch (err) {
        console.error("Create delivery boy error:", err);
        const errorMsg =
          err.response?.data?.error || "Failed to create delivery boy";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchDeliveryBoys],
  );

  // NEW: Update Delivery Boy
  const updateDeliveryBoy = useCallback(
    async (id, boyData) => {
      setLoading(true);
      try {
        const response = await adminDeliveryApi.updateDeliveryBoy(id, boyData);
        await fetchDeliveryBoys();
        return { success: true, data: response.data };
      } catch (err) {
        console.error("Update delivery boy error:", err);
        const errorMsg =
          err.response?.data?.error || "Failed to update delivery boy";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchDeliveryBoys],
  );

  // NEW: Toggle Delivery Boy Status
  const toggleDeliveryBoyStatus = useCallback(
    async (id, isActive) => {
      setLoading(true);
      try {
        const response = await adminDeliveryApi.toggleDeliveryBoyStatus(
          id,
          isActive,
        );
        await fetchDeliveryBoys();
        return { success: true, data: response.data };
      } catch (err) {
        console.error("Toggle delivery boy status error:", err);
        const errorMsg = err.response?.data?.error || "Failed to toggle status";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchDeliveryBoys],
  );

  // NEW: Delete Delivery Boy
  const deleteDeliveryBoy = useCallback(
    async (id) => {
      setLoading(true);
      try {
        await adminDeliveryApi.deleteDeliveryBoy(id);
        await fetchDeliveryBoys();
        return { success: true };
      } catch (err) {
        console.error("Delete delivery boy error:", err);
        const errorMsg =
          err.response?.data?.error || "Failed to delete delivery boy";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchDeliveryBoys],
  );

  const assignDeliveryBoyToOrder = useCallback(
    async (orderId, deliveryBoyId) => {
      setLoading(true);
      try {
        const response = await adminDeliveryApi.assignDeliveryBoy(
          orderId,
          deliveryBoyId,
        );
        return { success: true, data: response.data };
      } catch (err) {
        console.error("Assign delivery boy error:", err);
        const errorMsg =
          err.response?.data?.error || "Failed to assign delivery boy";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchDeliveryCharges();
      fetchDeliveryBoys();
    }
  }, [fetchDeliveryCharges, fetchDeliveryBoys]);

  return {
    deliveryCharges,
    deliveryBoys,
    loading,
    error,
    fetchDeliveryCharges,
    createDeliveryCharge,
    updateDeliveryCharge,
    deleteDeliveryCharge,
    fetchDeliveryBoys,
    createDeliveryBoy,
    updateDeliveryBoy,
    toggleDeliveryBoyStatus,
    deleteDeliveryBoy,
    assignDeliveryBoyToOrder,
  };
};

export default useAdminDelivery;
