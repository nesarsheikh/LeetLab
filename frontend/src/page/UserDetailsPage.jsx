import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  ShieldCheck,
  Calendar,
  ArrowLeft,
  Fingerprint,
} from "lucide-react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

const UserDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const res = await axiosInstance.get(`/admin/users/${id}`);
        setUser(res.data);
      } catch (error) {
        console.error("Error fetching user:", error);
        toast.error(
          error.response?.data?.detail || "Failed to load user details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">User not found</h2>
        <button onClick={() => navigate("/admin")} className="btn btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate("/admin")}
          className="btn btn-ghost mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <div className="flex flex-col sm:flex-row items-center gap-5 mb-6">
              <div className="avatar placeholder">
                <div className="w-24 rounded-full bg-neutral text-neutral-content">
                  {user.image ? (
                    <img src={user.image} alt={user.name} />
                  ) : (
                    <span className="text-4xl">
                      {(user.name || "U").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-center sm:text-left">
                <h1 className="text-3xl font-bold">{user.name}</h1>
                <p className="text-base-content/60">{user.email}</p>
                <span
                  className={`badge mt-3 ${
                    user.role === "ADMIN" ? "badge-success" : "badge-ghost"
                  }`}
                >
                  {user.role}
                </span>
              </div>
            </div>

            <div className="divider">User Information</div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-base-200 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-2">
                  <User className="text-primary" size={20} />
                  <span className="font-semibold">Full Name</span>
                </div>
                <p>{user.name || "N/A"}</p>
              </div>

              <div className="bg-base-200 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-2">
                  <Mail className="text-primary" size={20} />
                  <span className="font-semibold">Email Address</span>
                </div>
                <p className="break-all">{user.email}</p>
              </div>

              <div className="bg-base-200 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="text-primary" size={20} />
                  <span className="font-semibold">Account Role</span>
                </div>
                <p>{user.role}</p>
              </div>

              <div className="bg-base-200 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="text-primary" size={20} />
                  <span className="font-semibold">Joined Date</span>
                </div>
                <p>
                  {user.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>

              <div className="bg-base-200 rounded-xl p-5 md:col-span-2">
                <div className="flex items-center gap-3 mb-2">
                  <Fingerprint className="text-primary" size={20} />
                  <span className="font-semibold">User ID</span>
                </div>
                <p className="break-all text-sm">{user.id}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetailsPage;
