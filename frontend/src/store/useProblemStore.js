import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useProblemStore = create((set) => ({
  problems: [],
  problem: null,

  isProblemsLoading: false,
  isProblemLoading: false,

  // Get all problems
  getAllProblems: async () => {
    set({ isProblemsLoading: true });

    try {
      const res = await axiosInstance.get("/problems/");

      set({ problems: res.data });
    } catch (error) {
      console.log("Error fetching problems:", error);

      toast.error(error.response?.data?.detail || "Error fetching problems");
    } finally {
      set({ isProblemsLoading: false });
    }
  },

  // Get a single problem by ID
  getProblemById: async (problemId) => {
    set({ isProblemLoading: true, problem: null });

    try {
      const res = await axiosInstance.get(`/problems/${problemId}`);

      set({ problem: res.data });

      return res.data;
    } catch (error) {
      console.log("Error fetching problem:", error);

      toast.error(error.response?.data?.detail || "Error fetching problem");

      return null;
    } finally {
      set({ isProblemLoading: false });
    }
  },
}));
