import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  let user = null;

  try {
    const userData = localStorage.getItem("user");
    if (userData) {
      user = JSON.parse(userData);
    }
  } catch (e) {
    console.error("Error parsing user data:", e);
    user = null;
  }

  // Also check if user is authenticated via auth-storage (for zustand persist)
  if (!user) {
    try {
      const authStorage = localStorage.getItem("auth-storage");
      if (authStorage) {
        const authData = JSON.parse(authStorage);
        if (authData.state?.isAuthenticated) {
          user = authData.state?.user;
        }
      }
    } catch (e) {
      console.error("Error parsing auth storage:", e);
    }
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;