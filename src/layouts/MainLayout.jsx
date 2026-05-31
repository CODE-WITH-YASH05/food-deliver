import React from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BottomNav from "../components/BottomNav";
import CartDrawer from "../components/CartDrawer";

import { useCartStore } from "../store/cartStore";

const MainLayout = () => {
  const { isCartOpen, closeCart } = useCartStore();

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      
      {/* Navbar */}
      <Navbar />

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />

      {/* Main Content */}
      <div className="flex-1">
        <Outlet />
      </div>

      {/* Footer */}
      <Footer />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default MainLayout;