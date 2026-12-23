import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import LoginPage from "./page/LoginPage";
import SignUpPage from "./page/SignUpPage";
import HomePage from "./page/HomePage";
import ProblemPage from "./page/ProblemPage";
import ProfilePage from "./page/ProfilePage";
import PlaylistPage from "./page/PlaylistPage";
import AdminDashboard from "./page/AdminDashboard";
import UserDetailsPage from "./page/UserDetailsPage";

import Layout from "./layout/Layout";
import { useAuthStore } from "./store/useAuthStore";

function App() {
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />

      <Routes>
        <Route
          path="/login"
          element={!authUser ? <LoginPage /> : <Navigate to="/" />}
        />

        <Route
          path="/signup"
          element={!authUser ? <SignUpPage /> : <Navigate to="/" />}
        />

        <Route element={authUser ? <Layout /> : <Navigate to="/login" />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/problem/:id" element={<ProblemPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/playlist/:id" element={<PlaylistPage />} />

          <Route
            path="/admin"
            element={
              authUser?.role === "ADMIN" ? (
                <AdminDashboard />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route
            path="/admin/users/:id"
            element={
              authUser?.role === "ADMIN" ? (
                <UserDetailsPage />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;
