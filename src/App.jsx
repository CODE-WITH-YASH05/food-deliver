import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Layouts aur Protected Components ko normal rakhein
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// ================= USER PAGES (Lazy Loaded) =================
const HomePage = lazy(() => import("./pages/HomePage"));
const RestaurantListingPage = lazy(
  () => import("./pages/RestaurantListingPage"),
);
const RestaurantDetailPage = lazy(() => import("./pages/RestaurantDetailPage"));
const CartPage = lazy(() => import("./pages/CartPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const DeliveryDashboardPage = lazy(
  () => import("./pages/delivery/DeliveryDashboardPage"),
);
const AddressPage = lazy(() => import("./pages/AddressPage"));
const OrderTracking = lazy(() => import("./pages/OrderTracking"));

// ================= ADMIN PAGES (Lazy Loaded) =================
const AdminLoginPage = lazy(() => import("./pages/admin/AdminLoginPage"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminFoodItems = lazy(() => import("./pages/admin/AdminFoodItems"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminBanners = lazy(() => import("./pages/admin/AdminBanners"));
const AdminFlashSales = lazy(() => import("./pages/admin/AdminFlashSales"));
const AdminSystemControl = lazy(
  () => import("./pages/admin/AdminSystemControl"),
);
const AdminDeliveryBoys = lazy(() => import("./pages/admin/AdminDeliveryBoys"));
const AdminRestaurants = lazy(() => import("./pages/admin/AdminRestaurants"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminDeliveryCharges = lazy(
  () => import("./pages/admin/AdminDeliveryCharges"),
);
const AdminReviews = lazy(() => import("./pages/admin/AdminReviews"));

// ================= ADMIN ROUTE GUARD =================
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem("adminToken");
  return token ? children : <Navigate to="/admin/login" replace />;
};

// ================= LOADING FALLBACK =================
const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-background">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
  </div>
);

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* USER ROUTES */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/restaurants" element={<RestaurantListingPage />} />
          <Route path="/category/:id" element={<RestaurantDetailPage />} />
          <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />

          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/addresses"
            element={
              <ProtectedRoute>
                <AddressPage />
              </ProtectedRoute>
            }
          />
          <Route path="/track-order/:orderId" element={<OrderTracking />} />
        </Route>

        <Route path="/delivery/dashboard" element={<DeliveryDashboardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="foods" element={<AdminFoodItems />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route path="flash-sales" element={<AdminFlashSales />} />
          <Route path="system" element={<AdminSystemControl />} />
          <Route path="delivery-boys" element={<AdminDeliveryBoys />} />
          <Route path="AdminRestaurants" element={<AdminRestaurants />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="delivery-charges" element={<AdminDeliveryCharges />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default App;
