import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// ================= LAYOUTS =================

import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";

// ================= PROTECTED ROUTES =================

import ProtectedRoute from "./components/ProtectedRoute";

// ================= USER PAGES =================

import HomePage from "./pages/HomePage";
import RestaurantListingPage from "./pages/RestaurantListingPage";
import RestaurantDetailPage from "./pages/RestaurantDetailPage";
import CartPage from "./pages/CartPage";
import ProfilePage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import OrdersPage from "./pages/OrdersPage";
import NotFoundPage from "./pages/NotFoundPage";
import DeliveryDashboardPage from "./pages/delivery/DeliveryDashboardPage";
import AddressPage from "./pages/AddressPage";
import OrderTracking from "./pages/OrderTracking";
// ================= ADMIN PAGES =================

import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminFoodItems from "./pages/admin/AdminFoodItems";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminBanners from "./pages/admin/AdminBanners";
import AdminFlashSales from "./pages/admin/AdminFlashSales";
import AdminSystemControl from "./pages/admin/AdminSystemControl";
import AdminDeliveryBoys from "./pages/admin/AdminDeliveryBoys";
import AdminRestaurants from "./pages/admin/AdminRestaurants";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminDeliveryCharges from "./pages/admin/AdminDeliveryCharges";
// ================= ADMIN ROUTE =================

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem("adminToken");

  return token ? children : <Navigate to="/admin/login" replace />;
};

// ================= APP =================

function App() {
  return (
    <Routes>
      {/* ================================================= */}
      {/* USER ROUTES */}
      {/* ================================================= */}

      <Route element={<MainLayout />}>
        {/* HOME */}
        <Route path="/" element={<HomePage />} />
        {/* RESTAURANTS */}
        <Route path="/restaurants" element={<RestaurantListingPage />} />
        {/* CATEGORY DETAILS */}
        <Route path="/category/:id" element={<RestaurantDetailPage />} />
        {/* OLD RESTAURANT ROUTE */}
        <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
        {/* CART */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          }
        />
        {/* PROFILE */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        {/* ORDERS */}
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        {/* addresses */}
        <Route
          path="/addresses"
          element={
            <ProtectedRoute>
              <AddressPage />
            </ProtectedRoute>
          }
        />
        // OrderTracking
        <Route path="/track-order/:orderId" element={<OrderTracking />} />
      </Route>

      <Route path="/delivery/dashboard" element={<DeliveryDashboardPage />} />

      {/* ================================================= */}
      {/* AUTH ROUTES */}
      {/* ================================================= */}

      <Route path="/login" element={<LoginPage />} />

      <Route path="/signup" element={<SignupPage />} />

      {/* ================================================= */}
      {/* ADMIN LOGIN */}
      {/* ================================================= */}

      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* ================================================= */}
      {/* ADMIN PANEL LAYOUT */}
      {/* ================================================= */}

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        {/* DASHBOARD */}

        <Route path="dashboard" element={<AdminDashboard />} />

        {/* CATEGORIES */}

        <Route path="categories" element={<AdminCategories />} />

        {/* FOOD ITEMS */}

        <Route path="foods" element={<AdminFoodItems />} />

        {/* ORDERS */}

        <Route path="orders" element={<AdminOrders />} />

        {/* BANNERS */}

        <Route path="banners" element={<AdminBanners />} />

        {/* FLASH SALES */}

        <Route path="flash-sales" element={<AdminFlashSales />} />

        {/* SYSTEM */}

        <Route path="system" element={<AdminSystemControl />} />

        {/* AdminDeliveryBoys */}

        <Route path="delivery-boys" element={<AdminDeliveryBoys />} />

        {/* AdminRestaurants */}

        <Route path="AdminRestaurants" element={<AdminRestaurants />} />

        {/* AdminUsers */}

        <Route path="users" element={<AdminUsers />} />

        {/* AdminDeliveryCharges */}

        <Route
          path="/admin/delivery-charges"
          element={<AdminDeliveryCharges />}
        />
      </Route>

      {/* ================================================= */}
      {/* ADMIN ROOT REDIRECT */}
      {/* ================================================= */}

      <Route
        path="/admin"
        element={<Navigate to="/admin/dashboard" replace />}
      />

      {/* ================================================= */}
      {/* 404 */}
      {/* ================================================= */}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
