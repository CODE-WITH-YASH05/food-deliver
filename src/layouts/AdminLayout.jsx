import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

import { useAdminAuth } from "../../service/admin/hook/useAdminAuth";

const AdminLayout = () => {
  const location = useLocation();

  const { admin, logout } = useAdminAuth();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [openMenu, setOpenMenu] = useState(null);

  const toggleMenu = (menu) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  const menuGroups = [
    {
      title: "Management",
      icon: "dashboard",
      children: [
        {
          path: "/admin/dashboard",
          icon: "dashboard",
          label: "Dashboard",
        },
        {
          path: "/admin/users",
          icon: "people",
          label: "Users",
        },
        {
          path: "/admin/reviews",
          icon: "",
          label: "Reviews",
        },
      ],
    },

    {
      title: "Food Management",
      icon: "restaurant",
      children: [
        {
          path: "/admin/categories",
          icon: "category",
          label: "Categories",
        },
        {
          path: "/admin/foods",
          icon: "restaurant_menu",
          label: "Food Items",
        },
        {
          path: "/admin/AdminRestaurants",
          icon: "storefront",
          label: "Restaurants",
        },
      ],
    },

    {
      title: "Orders",
      icon: "receipt_long",
      children: [
        {
          path: "/admin/orders",
          icon: "receipt_long",
          label: "All Orders",
        },
      ],
    },

    {
      title: "Marketing",
      icon: "campaign",
      children: [
        {
          path: "/admin/banners",
          icon: "image",
          label: "Banners",
        },
        {
          path: "/admin/flash-sales",
          icon: "local_offer",
          label: "Flash Sales",
        },
      ],
    },

    {
      title: "Delivery",
      icon: "delivery_dining",
      children: [
        {
          path: "/admin/delivery-boys",
          icon: "delivery_dining",
          label: "Delivery Boys",
        },
        {
          path: "/admin/delivery-charges",
          icon: "",
          label: "delivery charges",
        },
      ],
    },

    {
      title: "System",
      icon: "settings",
      children: [
        {
          path: "/admin/system",
          icon: "settings",
          label: "System Control",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      {/* ================= SIDEBAR ================= */}

      <aside
        className={`
          fixed
          left-0
          top-0
          h-full
          bg-gray-800/95
          backdrop-blur-xl
          z-50
          transition-all
          duration-300
          border-r
          border-gray-700
          ${sidebarOpen ? "w-64" : "w-20"}
        `}
      >
        {/* LOGO */}

        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div
              className="
                w-10
                h-10
                rounded-xl
                bg-gradient-to-r
                from-orange-500
                to-red-500
                flex
                items-center
                justify-center
              "
            >
              <span className="material-symbols-outlined text-white">
                restaurant
              </span>
            </div>

            {sidebarOpen && (
              <span className="text-white font-bold text-lg">Foodie Admin</span>
            )}
          </div>
        </div>

        {/* MENU */}

        <nav className="p-4 space-y-2">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <button
                onClick={() => toggleMenu(group.title)}
                className="
          w-full
          flex
          items-center
          justify-between
          px-3
          py-3
          rounded-xl
          text-gray-300
          hover:bg-white/10
          transition
        "
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined">
                    {group.icon}
                  </span>

                  {sidebarOpen && (
                    <span className="font-medium">{group.title}</span>
                  )}
                </div>

                {sidebarOpen && (
                  <span className="material-symbols-outlined text-sm">
                    {openMenu === group.title ? "expand_less" : "expand_more"}
                  </span>
                )}
              </button>

              {openMenu === group.title && (
                <div className="ml-4 mt-2 space-y-1">
                  {group.children.map((item) => {
                    const active = location.pathname === item.path;

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`
                  flex
                  items-center
                  gap-3
                  px-3
                  py-2
                  rounded-lg
                  transition
                  ${
                    active
                      ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
                      : "text-gray-400 hover:bg-white/10 hover:text-white"
                  }
                `}
                      >
                        <span className="material-symbols-outlined text-lg">
                          {item.icon}
                        </span>

                        {sidebarOpen && <span>{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* LOGOUT */}

        <div className="absolute bottom-4 left-0 right-0 p-4 border-t border-gray-700">
          <button
            onClick={logout}
            className="
              flex
              items-center
              gap-3
              px-3
              py-3
              rounded-xl
              text-red-400
              hover:bg-red-500/10
              hover:text-red-300
              transition-all
              w-full
            "
          >
            <span className="material-symbols-outlined text-xl">logout</span>

            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>

        {/* TOGGLE */}

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="
            absolute
            -right-3
            top-20
            bg-orange-500
            rounded-full
            p-1
          "
        >
          <span className="material-symbols-outlined text-sm text-white">
            {sidebarOpen ? "chevron_left" : "chevron_right"}
          </span>
        </button>
      </aside>

      {/* ================= MAIN ================= */}

      <div
        className={`
          transition-all
          duration-300
          ${sidebarOpen ? "ml-64" : "ml-20"}
        `}
      >
        {/* HEADER */}

        <header
          className="
            bg-gray-800/50
            backdrop-blur-xl
            border-b
            border-gray-700
            sticky
            top-0
            z-40
          "
        >
          <div className="flex justify-between items-center px-6 py-4">
            <h1 className="text-xl font-bold text-white">Admin Panel</h1>

            <div className="flex items-center gap-4">
              <span className="text-gray-400 text-sm">
                Welcome, {admin?.name || "Admin"}
              </span>

              <motion.div
                whileHover={{ scale: 1.1 }}
                className="
                  w-10
                  h-10
                  rounded-full
                  bg-gradient-to-r
                  from-orange-500
                  to-red-500
                  flex
                  items-center
                  justify-center
                "
              >
                <span className="text-white font-bold">
                  {admin?.name?.charAt(0) || "A"}
                </span>
              </motion.div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
