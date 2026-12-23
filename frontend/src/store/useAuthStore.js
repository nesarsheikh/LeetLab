import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useAuthStore = create((set) => ({
  authUser: null,
  isSigninUp: false,
  isLoggingIn: false,

  // Wait until authentication check completes
  isCheckingAuth: true,

  checkAuth: async () => {
    set({ isCheckingAuth: true });

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        set({ authUser: null });
        return;
      }

      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;

      const res = await axiosInstance.get("/users/me");

      set({ authUser: res.data });
    } catch (error) {
      console.log("Error checking authentication:", error);

      localStorage.removeItem("token");
      delete axiosInstance.defaults.headers.common.Authorization;

      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigninUp: true });

    try {
      await axiosInstance.post("/auth/register", data);

      const loginRes = await axiosInstance.post("/auth/login", {
        email: data.email,
        password: data.password,
      });

      const token = loginRes.data.access_token;

      localStorage.setItem("token", token);

      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;

      const userRes = await axiosInstance.get("/users/me");

      set({ authUser: userRes.data });

      toast.success("Account created successfully");
    } catch (error) {
      console.log("Error signing up:", error);
      toast.error(error.response?.data?.detail || "Error signing up");
    } finally {
      set({ isSigninUp: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });

    try {
      const res = await axiosInstance.post("/auth/login", data);

      const token = res.data.access_token;

      localStorage.setItem("token", token);

      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;

      const userRes = await axiosInstance.get("/users/me");

      set({ authUser: userRes.data });

      toast.success("Login successful");
    } catch (error) {
      console.log("Error logging in:", error);

      localStorage.removeItem("token");
      delete axiosInstance.defaults.headers.common.Authorization;

      set({ authUser: null });

      toast.error(error.response?.data?.detail || "Error logging in");
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    localStorage.removeItem("token");

    delete axiosInstance.defaults.headers.common.Authorization;

    set({ authUser: null });

    toast.success("Logout successful");
  },
}));
