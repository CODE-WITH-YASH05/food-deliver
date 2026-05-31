// pages/LoginPage.jsx
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "../../service/users/hook/useUser";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";
  const { login, loading, error } = useUser();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();

    console.log("Attempting login with:", { phone, password });

    const result = await login(phone, password);

    console.log("Login result:", result);

    if (result.success) {
      const userType = result.user?.user_type;
      console.log("User Type:", userType);

      // Dispatch events
      window.dispatchEvent(new Event("userLoggedIn"));
      window.dispatchEvent(new Event("storage"));

      // Small delay to ensure storage is updated
      setTimeout(() => {
        // Redirect based on user type
        if (userType === "delivery") {
          // Delivery boy goes to delivery dashboard
          navigate("/delivery/dashboard", { replace: true });
        } else {
          // Customer goes to home page or previous page
          navigate(from, { replace: true });
        }
      }, 100);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 pb-20 px-6 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-md w-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 md:p-10 shadow-2xl border border-white/20"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-orange-500 to-purple-600 rounded-2xl mb-5 shadow-lg"
            >
              <span className="material-symbols-outlined text-4xl text-white">
                restaurant
              </span>
            </motion.div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 to-purple-400 bg-clip-text text-transparent">
              Welcome Back
            </h1>
            <p className="text-white/50 mt-2">
              Sign in to continue your culinary journey
            </p>
          </div>

          <form onSubmit={handlePasswordLogin} className="space-y-5">
            {/* Phone Input */}
            <div className="group">
              <label className="block text-sm font-semibold mb-2 text-white/80">
                Phone Number
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-orange-400 transition-colors">
                  phone
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:bg-white/10 transition-all outline-none text-white placeholder:text-white/30"
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="group">
              <label className="block text-sm font-semibold mb-2 text-white/80">
                Password
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-orange-400 transition-colors">
                  lock
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:bg-white/10 transition-all outline-none text-white placeholder:text-white/30"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-orange-400 transition-colors"
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-transparent text-orange-500 focus:ring-orange-500"
                />
                <span className="text-sm text-white/60">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-sm text-orange-400 font-semibold hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">
                    error
                  </span>
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Login Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing In...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined">login</span>
                  Sign In
                </div>
              )}
            </motion.button>
          </form>

          {/* Role Info */}
          <div className="mt-6 text-center">
            <p className="text-xs text-white/30">
              👤 Customer or 🚚 Delivery Partner? Both login here
            </p>
          </div>

          {/* Sign Up Link */}
          <p className="text-center mt-6 text-white/50">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-orange-400 font-bold hover:underline transition-all"
            >
              Sign Up
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
