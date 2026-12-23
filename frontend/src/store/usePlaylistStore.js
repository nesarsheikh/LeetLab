import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const usePlaylistStore = create((set, get) => ({
  playlists: [],
  isPlaylistsLoading: false,
  isCreatingPlaylist: false,
  isAddingProblem: false,
  isUpdatingPlaylist: false,

  getAllPlaylists: async () => {
    set({ isPlaylistsLoading: true });

    try {
      const res = await axiosInstance.get("/playlists/");
      set({ playlists: res.data });
    } catch (error) {
      console.log("Error fetching playlists:", error);
      toast.error(error.response?.data?.detail || "Error fetching playlists");
    } finally {
      set({ isPlaylistsLoading: false });
    }
  },

  createPlaylist: async (data) => {
    set({ isCreatingPlaylist: true });

    try {
      const res = await axiosInstance.post("/playlists/", {
        name: data.name,
        description: data.description || null,
      });

      set({ playlists: [res.data, ...get().playlists] });
      toast.success("Playlist created successfully");
      return res.data;
    } catch (error) {
      console.log("Error creating playlist:", error);
      toast.error(error.response?.data?.detail || "Error creating playlist");
      return null;
    } finally {
      set({ isCreatingPlaylist: false });
    }
  },

  updatePlaylist: async (playlistId, data) => {
    set({ isUpdatingPlaylist: true });

    try {
      const res = await axiosInstance.put(`/playlists/${playlistId}`, {
        name: data.name,
        description: data.description || null,
      });

      set({
        playlists: get().playlists.map((playlist) =>
          playlist.id === playlistId ? res.data : playlist,
        ),
      });

      toast.success("Playlist updated successfully");
      return res.data;
    } catch (error) {
      console.log("Error updating playlist:", error);
      toast.error(error.response?.data?.detail || "Error updating playlist");
      return null;
    } finally {
      set({ isUpdatingPlaylist: false });
    }
  },

  addProblemToPlaylist: async (playlistId, problemIds) => {
    set({ isAddingProblem: true });

    try {
      for (const problemId of problemIds) {
        await axiosInstance.post(`/playlists/${playlistId}/problems`, {
          problem_id: problemId,
        });
      }

      toast.success("Problem added to playlist successfully");
      return true;
    } catch (error) {
      console.log("Error adding problem to playlist:", error);
      toast.error(
        error.response?.data?.detail || "Error adding problem to playlist",
      );
      return false;
    } finally {
      set({ isAddingProblem: false });
    }
  },

  deletePlaylist: async (playlistId) => {
    try {
      await axiosInstance.delete(`/playlists/${playlistId}`);

      set({
        playlists: get().playlists.filter(
          (playlist) => playlist.id !== playlistId,
        ),
      });

      toast.success("Playlist deleted successfully");
      return true;
    } catch (error) {
      console.log("Error deleting playlist:", error);
      toast.error(error.response?.data?.detail || "Error deleting playlist");
      return false;
    }
  },
}));
