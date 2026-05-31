import { useState } from "react";

import { registerUser, loginUser, verifyOtpApi } from "../api/userApi";

export const useUser = () => {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);

  // =========================================
  // REGISTER
  // =========================================

  const register = async (data) => {
    setLoading(true);
    setError(null);

    try {
      const res = await registerUser(data);

      console.log("Register response:", res.data);

      setLoading(false);

      return {
        success: true,

        message: res.data.message,
      };
    } catch (err) {
      console.error("Registration error:", err.response?.data);

      setError(err.response?.data?.error || "Registration failed");

      setLoading(false);

      return {
        success: false,

        error: err.response?.data?.error,
      };
    }
  };

  // =========================================
  // VERIFY OTP
  // =========================================

  const verifyOtp = async (phone, otp) => {
    setLoading(true);
    setError(null);

    try {
      const res = await verifyOtpApi(phone, otp);

      console.log("Verify OTP response:", res.data);

      // =====================================
      // USER DATA
      // =====================================

      if (res.data.user) {
        const userData = {
          id: res.data.user.id,

          phone: res.data.user.phone,

          name: res.data.user.name,

          email: res.data.user.email,

          user_type: res.data.user.user_type || "customer",
        };

        // =====================================
        // SAVE USER
        // =====================================

        localStorage.setItem("user", JSON.stringify(userData));

        // =====================================
        // SAVE TOKEN IF EXISTS
        // =====================================

        if (res.data.access) {
          localStorage.setItem("token", res.data.access);
        }

        if (res.data.refresh) {
          localStorage.setItem("refresh", res.data.refresh);
        }

        console.log("OTP User Saved:", userData);

        // =====================================
        // EVENTS
        // =====================================

        window.dispatchEvent(new Event("userLoggedIn"));

        window.dispatchEvent(new Event("storage"));
      }

      setLoading(false);

      return {
        success: true,

        user: res.data.user,
      };
    } catch (err) {
      console.error("OTP verification error:", err.response?.data);

      setError(err.response?.data?.error || "Invalid OTP");

      setLoading(false);

      return {
        success: false,

        error: err.response?.data?.error,
      };
    }
  };

  // =========================================
  // LOGIN
  // =========================================

  const login = async (phone, password) => {
    setLoading(true);
    setError(null);

    try {
      const res = await loginUser(phone, password);

      console.log("Login response:", res.data);

      // =====================================
      // USER DATA
      // =====================================

      const userData = res.data.user;

      // =====================================
      // SAVE USER
      // =====================================

      localStorage.setItem("user", JSON.stringify(userData));

      // =====================================
      // SAVE JWT TOKENS
      // =====================================

      localStorage.setItem("token", res.data.access);

      localStorage.setItem("refresh", res.data.refresh);

      console.log("Saved user:", userData);

      console.log("Saved token:", res.data.access);

      // =====================================
      // EVENTS
      // =====================================

      window.dispatchEvent(new Event("userLoggedIn"));

      window.dispatchEvent(new Event("storage"));

      setLoading(false);

      return {
        success: true,

        user: userData,
      };
    } catch (err) {
      console.error("Login error:", err.response?.data);

      setError(err.response?.data?.error || "Invalid credentials");

      setLoading(false);

      return {
        success: false,

        error: err.response?.data?.error,
      };
    }
  };

  // =========================================
  // LOGOUT
  // =========================================

  const logout = () => {
    localStorage.removeItem("user");

    localStorage.removeItem("token");

    localStorage.removeItem("refresh");

    localStorage.removeItem("auth-storage");

    window.dispatchEvent(new Event("userLoggedOut"));

    window.dispatchEvent(new Event("storage"));

    window.location.href = "/";
  };

  // =========================================
  // GET USER
  // =========================================

  const getUser = () => {
    const user = localStorage.getItem("user");

    return user ? JSON.parse(user) : null;
  };

  // =========================================
  // AUTH CHECK
  // =========================================

  const user = getUser();

  const isAuthenticated = !!localStorage.getItem("token");

  return {
    register,

    verifyOtp,

    login,

    logout,

    getUser,

    loading,

    error,

    user,

    isAuthenticated,
  };
};
