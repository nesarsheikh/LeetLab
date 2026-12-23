import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useExecutionStore = create((set) => ({
  submission: null,
  isExecuting: false,

  executeCode: async (code, language, stdin, expectedOutputs, problemId) => {
    set({ isExecuting: true, submission: null });

    try {
      const res = await axiosInstance.post("/submissions/", {
        problem_id: problemId,
        source_code: code,
        language: language.toLowerCase(),
        stdin: stdin?.[0] || "",
      });

      set({ submission: res.data });

      if (res.data.status === "ACCEPTED") {
        toast.success("All test cases passed!");
      } else {
        toast.error(`Execution result: ${res.data.status}`);
      }

      return res.data;
    } catch (error) {
      console.log("Code execution error:", error);

      toast.error(error.response?.data?.detail || "Code execution failed");

      return null;
    } finally {
      set({ isExecuting: false });
    }
  },
}));
