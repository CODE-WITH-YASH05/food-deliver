import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "../../service/users/hook/useUser";

const SignupPage = () => {
  const navigate = useNavigate();
  const { register, verifyOtp, loading, error } = useUser();

  const [step, setStep] = useState("form");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [localError, setLocalError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setLocalError("");
  };

  const handleOtpChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 3) {
        document.getElementById(`otp-${index + 1}`)?.focus();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      setLocalError("Please enter your full name");
      return;
    }
    if (!formData.phone || formData.phone.length < 10) {
      setLocalError("Please enter a valid phone number");
      return;
    }
    if (!formData.email) {
      setLocalError("Please enter your email address");
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      setLocalError("Password must be at least 6 characters");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setLocalError("Passwords do not match");
      return;
    }
    if (!agreeTerms) {
      setLocalError("Please agree to the Terms & Conditions");
      return;
    }

    const res = await register({
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      password: formData.password,
    });

    if (res.success) {
      setStep("otp");
    }
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join("");
    if (otpCode.length !== 4) {
      setLocalError("Please enter complete OTP");
      return;
    }

    const res = await verifyOtp(formData.phone, otpCode);
    if (res.success) {
      navigate("/");
    }
  };

  const resendOtp = async () => {
    // Implement resend OTP logic
    alert("OTP resent to your phone");
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 pb-20 px-6 bg-gradient-to-br from-background via-surface to-surface-container-low">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary-container/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary-container/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-tertiary-container/5 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-md w-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-surface-container/60 backdrop-blur-xl rounded-3xl p-8 md:p-10 shadow-2xl border border-white/10"
        >
          {/* Logo Section */}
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
            <h1 className="text-3xl md:text-4xl font-headline font-bold bg-gradient-to-r from-orange-400 to-purple-400 bg-clip-text text-transparent">
              {step === "form" ? "Create Account" : "Verify Your Identity"}
            </h1>
            <p className="text-white/50 mt-2">
              {step === "form"
                ? "Join the gastronomy community"
                : `Enter the OTP sent to ${formData.phone}`}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {/* Registration Form */}
            {step === "form" && (
              <motion.form
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {/* Full Name */}
                <div className="group">
                  <label className="block text-sm font-semibold mb-2 text-white/80">
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-orange-400 transition-colors">
                      person
                    </span>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:bg-white/10 transition-all outline-none text-white placeholder:text-white/30"
                      placeholder="Alex Sterling"
                    />
                  </div>
                </div>

                {/* Phone Number */}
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
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:bg-white/10 transition-all outline-none text-white placeholder:text-white/30"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="group">
                  <label className="block text-sm font-semibold mb-2 text-white/80">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-orange-400 transition-colors">
                      mail
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:bg-white/10 transition-all outline-none text-white placeholder:text-white/30"
                      placeholder="alex@example.com"
                    />
                  </div>
                </div>

                {/* Password */}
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
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:bg-white/10 transition-all outline-none text-white placeholder:text-white/30"
                      placeholder="••••••••"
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

                {/* Confirm Password */}
                <div className="group">
                  <label className="block text-sm font-semibold mb-2 text-white/80">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-orange-400 transition-colors">
                      lock
                    </span>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:bg-white/10 transition-all outline-none text-white placeholder:text-white/30"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-orange-400 transition-colors"
                    >
                      <span className="material-symbols-outlined text-xl">
                        {showConfirmPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Terms & Conditions */}
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-transparent text-orange-500 focus:ring-orange-500"
                  />
                  <span className="text-sm text-white/60">
                    I agree to the{" "}
                    <a href="#" className="text-orange-400 hover:underline">
                      Terms & Conditions
                    </a>{" "}
                    and{" "}
                    <a href="#" className="text-orange-400 hover:underline">
                      Privacy Policy
                    </a>
                  </span>
                </label>

                {/* Error Message */}
                {(localError || error) && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">
                      error
                    </span>
                    {localError || error}
                  </motion.p>
                )}

                {/* Submit Button */}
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
                      Creating Account...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <span className="material-symbols-outlined">
                        person_add
                      </span>
                      Create Account
                    </div>
                  )}
                </motion.button>
              </motion.form>
            )}

            {/* OTP Verification Step */}
            {step === "otp" && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* OTP Input Boxes */}
                <div className="flex justify-center gap-3">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      className="w-14 h-14 text-center text-2xl font-bold rounded-xl bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:bg-white/10 transition-all outline-none text-white"
                    />
                  ))}
                </div>

                {/* Timer / Resend */}
                <div className="text-center">
                  <p className="text-white/50 text-sm">
                    Didn't receive the code?{" "}
                    <button
                      type="button"
                      onClick={resendOtp}
                      className="text-orange-400 font-semibold hover:underline"
                    >
                      Resend OTP
                    </button>
                  </p>
                </div>

                {/* Error Message */}
                {(localError || error) && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">
                      error
                    </span>
                    {localError || error}
                  </motion.p>
                )}

                {/* Verify Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleVerifyOtp}
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Verifying...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <span className="material-symbols-outlined">
                        verified
                      </span>
                      Verify & Continue
                    </div>
                  )}
                </motion.button>

                {/* Back Button */}
                <button
                  onClick={() => setStep("form")}
                  className="w-full text-center text-white/50 hover:text-white transition-colors text-sm flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">
                    arrow_back
                  </span>
                  Back to registration
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Link */}
          {step === "form" && (
            <p className="text-center mt-8 text-white/50">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-orange-400 font-bold hover:underline transition-all"
              >
                Sign In
              </Link>
            </p>
          )}
        </motion.div>

        {/* Security Note */}
        <div className="text-center mt-6">
          <p className="text-xs text-white/30 flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-sm">verified</span>
            Secure SSL Encrypted Connection
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
