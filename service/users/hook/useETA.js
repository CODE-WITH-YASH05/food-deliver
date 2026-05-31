// service/users/hook/useETA.js

import { useState, useCallback, useRef } from "react";
import { etaApi } from "../api/etaApi";
import baseApi from "../api/baseApi";

export const useETA = () => {
  const [eta, setEta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [slots, setSlots] = useState([]);
  const [deliveryFee, setDeliveryFee] = useState(null);

  const etaCache = useRef({});

  // =========================
  // ORDER ETA
  // =========================
  const fetchOrderETA = useCallback(async (orderId) => {
    const cacheKey = `${orderId}`;

    if (
      etaCache.current[cacheKey] &&
      Date.now() - etaCache.current[cacheKey].timestamp < 30000
    ) {
      return {
        success: true,
        data: etaCache.current[cacheKey].data,
      };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await etaApi.getOrderETA(orderId);

      if (response.data?.success) {
        const data = response.data.data;

        etaCache.current[cacheKey] = {
          data,
          timestamp: Date.now(),
        };

        setEta(data);

        return {
          success: true,
          data,
        };
      }

      return {
        success: false,
        error: response.data?.message,
      };
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Failed to fetch ETA";

      setError(errorMsg);

      return {
        success: false,
        error: errorMsg,
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================
  // DELIVERY SLOTS
  // =========================
  const fetchDeliverySlots = useCallback(async () => {
    setLoading(true);

    try {
      const response = await etaApi.getDeliverySlots();

      if (response.data?.success) {
        setSlots(response.data.slots || []);

        return {
          success: true,
          slots: response.data.slots,
        };
      }

      return { success: false };
    } catch (err) {
      console.error("Fetch slots error:", err);

      return { success: false };
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================
  // DELIVERY FEE BY ORDER
  // =========================
  const fetchDeliveryFee = useCallback(async (orderId) => {
    setLoading(true);

    try {
      const response = await etaApi.calculateDeliveryFee(orderId);

      if (response.data?.success) {
        setDeliveryFee(response.data.data?.total_fee || 0);

        return {
          success: true,
          data: response.data.data,
        };
      }

      return { success: false };
    } catch (err) {
      console.error("Fetch delivery fee error:", err);

      return { success: false };
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================
  // DEFAULT DELIVERY CHARGE
  // =========================
  const fetchDefaultDeliveryCharge = useCallback(async () => {
    try {
      setLoading(true);

      const response = await baseApi.get("/delivery-charges/");

      if (
        response.data?.success &&
        response.data?.delivery_charges?.length > 0
      ) {
        const activeCharges = response.data.delivery_charges.filter(
          (item) => item.is_active,
        );

        if (activeCharges.length > 0) {
          const charge = activeCharges[0];

          const fee = charge.is_free ? 0 : Number(charge.charge);

          setDeliveryFee(fee);

          return {
            success: true,
            fee,
          };
        }
      }

      setDeliveryFee(40);

      return {
        success: false,
        fee: 40,
      };
    } catch (err) {
      console.error("Default delivery charge error:", err);

      setDeliveryFee(40);

      return {
        success: false,
        fee: 40,
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================
  // CLEAR CACHE
  // =========================
  const clearCache = useCallback(() => {
    etaCache.current = {};
  }, []);

  return {
    eta,
    slots,
    deliveryFee,
    loading,
    error,

    fetchOrderETA,
    fetchDeliverySlots,
    fetchDeliveryFee,
    fetchDefaultDeliveryCharge,

    clearCache,
  };
};

export default useETA;
