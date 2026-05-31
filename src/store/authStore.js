import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  registerUser,
  loginUser,
  sendOtpApi,
  verifyOtpApi,
} from "../../service/users/api/userApi";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // ================= REGISTER =================
      register: async (data) => {
        set({ isLoading: true, error: null });

        try {
          await registerUser(data);
          await sendOtpApi(data.phone);

          set({ isLoading: false });
          return { success: true };
        } catch (err) {
          set({
            error: err.response?.data?.error || "Registration failed",
            isLoading: false,
          });
          return { success: false };
        }
      },

      // ================= VERIFY OTP =================
      verifyOtp: async (phone, otp) => {
        set({ isLoading: true, error: null });

        try {
          const res = await verifyOtpApi(phone, otp);

          set({
            user: res.data.user,
            isAuthenticated: true,
            isLoading: false,
          });

          return { success: true };
        } catch (err) {
          set({
            error: "Invalid OTP",
            isLoading: false,
          });
          return { success: false };
        }
      },

      // ================= LOGIN =================
      loginWithPassword: async (phone, password) => {
        set({ isLoading: true, error: null });

        try {
          const res = await loginUser(phone, password);

          set({
            user: res.data.user,
            isAuthenticated: true,
            isLoading: false,
          });

          return { success: true };
        } catch (err) {
          set({
            error: err.response?.data?.error || "Login failed",
            isLoading: false,
          });
          return { success: false };
        }
      },

      // ================= LOGOUT =================
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "auth-storage",
    }
  )
);