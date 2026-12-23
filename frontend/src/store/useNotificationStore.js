import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  getNotifications: async () => {
    try {
      set({ isLoading: true });

      const res = await axiosInstance.get("/notifications/");

      set({ notifications: res.data });
    } catch (error) {
      console.error("Get notifications error:", error);
      toast.error("Unable to fetch notifications");
    } finally {
      set({ isLoading: false });
    }
  },

  getUnreadCount: async () => {
    try {
      const res = await axiosInstance.get("/notifications/unread-count");

      set({ unreadCount: res.data.unread_count });
    } catch (error) {
      console.error("Unread count error:", error);
    }
  },

  markAsRead: async (notificationId) => {
    try {
      await axiosInstance.put(`/notifications/${notificationId}/read`);

      await get().getNotifications();
      await get().getUnreadCount();
    } catch (error) {
      console.error("Mark as read error:", error);
      toast.error("Unable to mark notification as read");
    }
  },

  markAllAsRead: async () => {
    try {
      await axiosInstance.put("/notifications/read-all");

      await get().getNotifications();
      await get().getUnreadCount();

      toast.success("All notifications marked as read");
    } catch (error) {
      console.error("Mark all as read error:", error);
      toast.error("Unable to mark all as read");
    }
  },
}));
