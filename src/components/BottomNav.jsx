import React from "react";
import { Link, useLocation } from "react-router-dom";

const BottomNav = () => {
  const location = useLocation();

  const navItems = [
    { icon: "home", label: "Home", path: "/" },
    { icon: "explore", label: "Explore", path: "/restaurants" },
    { icon: "shopping_cart", label: "Cart", path: "/cart" },
    { icon: "person", label: "Profile", path: "/profile" },
  ];

  return (
    <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-md">
      <div className="flex justify-around items-center px-4 py-2 bg-surface-container/80 backdrop-blur-2xl rounded-full shadow-2xl border border-primary/10">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path}>
              <div
                className={`flex flex-col items-center justify-center p-2 transition-all duration-300 ${
                  isActive
                    ? "text-primary-container"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                <span className="material-symbols-outlined text-2xl">
                  {item.icon}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider mt-1">
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
