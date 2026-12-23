import React, { useEffect, useState } from "react";
import { User, Code, LogOut, Bell, CheckCheck, Check } from "lucide-react";

import { useAuthStore } from "../store/useAuthStore";
import { useNotificationStore } from "../store/useNotificationStore";
import { Link } from "react-router-dom";
import LogoutButton from "./LogoutButton";

const Navbar = () => {
  const { authUser } = useAuthStore();

  const {
    notifications,
    unreadCount,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  useEffect(() => {
    if (authUser) {
      getUnreadCount();
    }
  }, [authUser, getUnreadCount]);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const toggleNotifications = async () => {
    const willOpen = !isNotificationOpen;

    setIsNotificationOpen(willOpen);
    setIsMenuOpen(false);

    if (willOpen) {
      await getNotifications();
      await getUnreadCount();
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full py-5">
      <div className="flex w-full justify-between mx-auto max-w-[90%] bg-black/15 shadow-lg shadow-neutral-600/5 backdrop-blur-lg border border-gray-200/10 p-4 rounded-2xl">
        {/* Logo Section */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-3 cursor-pointer"
        >
          <img
            src="/leetlab_img2.png"
            alt="LeetLab Logo"
            className="h-14 w-auto max-w-80 object-contain rounded-lg"
          />

          <span className="text-lg md:text-2xl font-bold tracking-tight text-white hidden md:block">
            Leetlab
          </span>
        </Link>

        {/* Notification and User Section */}
        <div className="flex items-center gap-5">
          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={toggleNotifications}
              className="btn btn-ghost btn-circle text-white relative"
              title="Notifications"
            >
              <Bell className="w-6 h-6" />

              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold min-w-5 h-5 rounded-full flex items-center justify-center px-1">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {/* Notification Panel */}
            {isNotificationOpen && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 max-h-96 overflow-hidden bg-base-100 text-base-content shadow-2xl rounded-xl border border-base-300 z-50">
                {/* Panel Header */}
                <div className="flex items-center justify-between p-4 border-b border-base-300">
                  <h3 className="font-bold text-lg">Notifications</h3>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-xs text-primary flex items-center gap-1 hover:underline"
                    >
                      <CheckCheck className="w-4 h-4" />
                      Mark all as read
                    </button>
                  )}
                </div>

                {/* Notification List */}
                <div className="overflow-y-auto max-h-80">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />

                      <p className="font-semibold">No notifications yet</p>

                      <p className="text-sm opacity-60 mt-1">
                        You're all caught up!
                      </p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        className={`p-4 border-b border-base-300 cursor-pointer hover:bg-base-200 transition ${
                          !notification.is_read ? "bg-primary/10" : ""
                        }`}
                      >
                        <div className="flex justify-between items-start gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-sm">
                                {notification.title}
                              </p>

                              {!notification.is_read && (
                                <span className="w-2 h-2 rounded-full bg-primary"></span>
                              )}
                            </div>

                            <p className="text-sm opacity-70 mt-1">
                              {notification.message}
                            </p>

                            <p className="text-xs opacity-50 mt-2">
                              {new Date(
                                notification.created_at,
                              ).toLocaleString()}
                            </p>
                          </div>

                          {notification.is_read && (
                            <Check className="w-4 h-4 text-success" />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile and Dropdown */}
          <div className="dropdown dropdown-end">
            {/* Avatar Button */}
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen((prev) => !prev);
                setIsNotificationOpen(false);
              }}
              className="btn btn-ghost btn-circle avatar flex flex-row"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden">
                <img
                  src={authUser?.image || "/default-avatar.svg"}
                  alt="User Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isMenuOpen && (
              <ul className="menu menu-sm dropdown-content mt-3 z-10 p-2 shadow bg-base-100 rounded-box w-52 space-y-3">
                {/* User Name */}
                <li>
                  <p className="text-base font-semibold">{authUser?.name}</p>
                  <hr className="border-gray-200/10" />
                </li>

                {/* Profile */}
                <li>
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="hover:bg-primary hover:text-white text-base font-semibold"
                  >
                    <User className="w-4 h-4 mr-2" />
                    My Profile
                  </Link>
                </li>

                {/* Admin Option */}
                {authUser?.role === "ADMIN" && (
                  <li>
                    <Link
                      to="/add-problem"
                      onClick={closeMenu}
                      className="hover:bg-primary hover:text-white text-base font-semibold"
                    >
                      <Code className="w-4 h-4 mr-1" />
                      Add Problem
                    </Link>
                  </li>
                )}

                {/* Logout */}
                <li onClick={closeMenu}>
                  <LogoutButton className="hover:bg-primary hover:text-white">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </LogoutButton>
                </li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
