import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useActions = create((set) => ({
  isDeleting: false,

  onDeleteProblem: async (problemId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this problem?",
    );

    if (!confirmDelete) return;

    set({ isDeleting: true });

    try {
      await axiosInstance.delete(`/problems/${problemId}`);

      toast.success("Problem deleted successfully");

      return true;
    } catch (error) {
      console.log("Error deleting problem:", error);

      toast.error(error.response?.data?.detail || "Error deleting problem");

      return false;
    } finally {
      set({ isDeleting: false });
    }
  },
}));
