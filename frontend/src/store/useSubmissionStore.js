import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useSubmissionStore = create((set, get) => ({
  isLoading: false,
  submissions: [],
  submissionCount: 0,
  successRate: 0,
  latestSubmission: null,

  createSubmission: async (submissionData) => {
    try {
      set({ isLoading: true });

      const res = await axiosInstance.post("/submissions/", submissionData);

      set({ latestSubmission: res.data });

      toast.success("Solution submitted successfully!");

      await get().getSubmissionForProblem(submissionData.problem_id);
      await get().getSubmissionCountForProblem(submissionData.problem_id);

      return res.data;
    } catch (error) {
      console.error("Submission error:", error);

      toast.error(error.response?.data?.detail || "Submission failed");

      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  getAllSubmissions: async () => {
    try {
      set({ isLoading: true });

      const res = await axiosInstance.get("/submissions/my-submissions");

      set({ submissions: res.data });
    } catch (error) {
      console.error("Error fetching submissions:", error);
      toast.error("Unable to fetch submissions");
    } finally {
      set({ isLoading: false });
    }
  },

  getSubmissionForProblem: async (problemId) => {
    try {
      set({ isLoading: true });

      const res = await axiosInstance.get(`/submissions/problem/${problemId}`);

      set({ submissions: res.data });

      return res.data;
    } catch (error) {
      console.error("Error fetching problem submissions:", error);
      toast.error("Unable to fetch problem submissions");
      return [];
    } finally {
      set({ isLoading: false });
    }
  },

  getSubmissionCountForProblem: async (problemId) => {
    try {
      const res = await axiosInstance.get(
        `/submissions/problem/${problemId}/stats`,
      );

      set({
        submissionCount: res.data.total,
        successRate: res.data.success_rate,
      });
    } catch (error) {
      console.error("Error fetching submission statistics:", error);
    }
  },

  clearLatestSubmission: () => {
    set({ latestSubmission: null });
  },
}));
