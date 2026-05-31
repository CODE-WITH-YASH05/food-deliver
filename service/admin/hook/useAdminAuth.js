import { useState, useEffect } from "react";
import { adminAuthApi } from "../api/authApi";

export const useAdminAuth = () => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if admin is logged in
  const checkAuth = () => {
    const token = localStorage.getItem("adminToken");
    const user = localStorage.getItem("adminUser");
    if (token && user) {
      try {
        setAdmin(JSON.parse(user));
        setIsAuthenticated(true);
        return true;
      } catch (e) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
      }
    }
    return false;
  };

  // Admin login
const login = async (username, password) => {

  setLoading(true);
  setError(null);

  try {

    const response = await adminAuthApi.login({
      username,
      password
    });

    console.log("LOGIN RESPONSE:", response.data);

    if (response.data.success) {

      // ✅ save JWT access token
      localStorage.setItem(
        "adminToken",
        response.data.access
      );

      localStorage.setItem(
        "adminUser",
        JSON.stringify(response.data.user)
      );

      setAdmin(response.data.user);

      setIsAuthenticated(true);

      return { success: true };

    } else {

      setError(
        response.data.message || "Login failed"
      );

      return {
        success: false,
        error: response.data.message
      };
    }

  } catch (err) {

    console.error(err);

    const msg =
      err.response?.data?.message ||
      "Login failed";

    setError(msg);

    return {
      success: false,
      error: msg
    };

  } finally {

    setLoading(false);
  }
};

  // Admin logout
  const logout = async () => {
    try {
      await adminAuthApi.logout();
    } catch (e) {
      console.error("Logout error:", e);
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUser");
      setAdmin(null);
      setIsAuthenticated(false);
      window.location.href = "/admin/login";
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return {
    admin,
    loading,
    error,
    isAuthenticated,
    login,
    logout,
    checkAuth,
  };
};

export default useAdminAuth;