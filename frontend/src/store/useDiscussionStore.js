import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useDiscussionStore = create((set, get) => ({
  discussions: [],
  isLoading: false,

  // Get all comments for a problem
  getDiscussions: async (problemId) => {
    try {
      set({ isLoading: true });

      const res = await axiosInstance.get(`/discussions/${problemId}`);

      set({ discussions: res.data });

      return res.data;
    } catch (error) {
      console.error("Error fetching discussions:", error);
      toast.error(
        error.response?.data?.detail || "Unable to fetch discussions",
      );
      return [];
    } finally {
      set({ isLoading: false });
    }
  },

  // Add a new comment
  createDiscussion: async (discussionData) => {
    try {
      set({ isLoading: true });

      const res = await axiosInstance.post("/discussions/", discussionData);

      toast.success("Comment added successfully!");

      await get().getDiscussions(discussionData.problem_id);

      return res.data;
    } catch (error) {
      console.error("Discussion error:", error);
      toast.error(error.response?.data?.detail || "Unable to add comment");
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  // Update your own comment
  updateDiscussion: async (discussionId, content, problemId) => {
    try {
      set({ isLoading: true });

      const res = await axiosInstance.put(`/discussions/${discussionId}`, {
        content,
      });

      toast.success("Comment updated successfully!");

      await get().getDiscussions(problemId);

      return res.data;
    } catch (error) {
      console.error("Update discussion error:", error);
      toast.error(error.response?.data?.detail || "Unable to update comment");
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  // Delete your own comment
  deleteDiscussion: async (discussionId, problemId) => {
    try {
      set({ isLoading: true });

      await axiosInstance.delete(`/discussions/${discussionId}`);

      toast.success("Comment deleted successfully!");

      await get().getDiscussions(problemId);

      return true;
    } catch (error) {
      console.error("Delete discussion error:", error);
      toast.error(error.response?.data?.detail || "Unable to delete comment");
      return false;
    } finally {
      set({ isLoading: false });
    }
  },
}));
