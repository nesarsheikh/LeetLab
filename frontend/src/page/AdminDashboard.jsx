import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { axiosInstance } from "../lib/axios";
import {
  Users,
  ShieldCheck,
  Trash2,
  RefreshCw,
  Search,
  User,
  UserCog,
  Eye,
  Code,
  FileText,
  CheckCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/useAuthStore";
import ProblemManagement from "../components/ProblemManagement";

const AdminDashboard = () => {
  const { authUser } = useAuthStore();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total_users: 0,
    total_admins: 0,
    total_problems: 0,
    total_submissions: 0,
    total_solved: 0,
  });

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/admin/users");
      setUsers(res.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error(error.response?.data?.detail || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await axiosInstance.get("/admin/stats");
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching statistics:", error);
      toast.error(
        error.response?.data?.detail || "Failed to load platform statistics",
      );
    } finally {
      setStatsLoading(false);
    }
  };

  const refreshDashboard = () => {
    fetchUsers();
    fetchStats();
  };

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  const handleRoleChange = async (user) => {
    const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";

    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;

    setUpdatingId(user.id);
    try {
      const res = await axiosInstance.put(`/admin/users/${user.id}/role`, {
        role: newRole,
      });

      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, role: res.data.role } : item,
        ),
      );

      await fetchStats();
      toast.success(`Role changed to ${newRole}`);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to update role");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    setDeletingId(userId);
    try {
      await axiosInstance.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((user) => user.id !== userId));

      await fetchStats();
      toast.success("User deleted successfully");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const value = search.toLowerCase();
    return (
      (user.name || "").toLowerCase().includes(value) ||
      (user.email || "").toLowerCase().includes(value)
    );
  });

  const statCards = [
    {
      title: "Total Users",
      value: stats.total_users,
      icon: Users,
      color: "text-primary",
    },
    {
      title: "Total Admins",
      value: stats.total_admins,
      icon: ShieldCheck,
      color: "text-success",
    },
    {
      title: "Total Problems",
      value: stats.total_problems,
      icon: Code,
      color: "text-info",
    },
    {
      title: "Total Submissions",
      value: stats.total_submissions,
      icon: FileText,
      color: "text-warning",
    },
    {
      title: "Solved Records",
      value: stats.total_solved,
      icon: CheckCircle,
      color: "text-secondary",
    },
  ];

  return (
    <div className="min-h-screen bg-base-200 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <ShieldCheck className="text-primary" size={32} />
              Admin Dashboard
            </h1>
            <p className="text-base-content/60 mt-2">
              Manage users and monitor your LeetLab platform.
            </p>
          </div>

          <button
            onClick={refreshDashboard}
            disabled={loading || statsLoading}
            className="btn btn-primary"
          >
            <RefreshCw
              size={18}
              className={loading || statsLoading ? "animate-spin" : ""}
            />
            Refresh Dashboard
          </button>
        </div>

        {/* Platform Statistics */}
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">Platform Statistics</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div key={card.title} className="card bg-base-100 shadow">
                  <div className="card-body">
                    <div className="flex justify-between items-center gap-3">
                      <div>
                        <p className="text-sm text-base-content/60">
                          {card.title}
                        </p>
                        <h2 className="text-3xl font-bold mt-2">
                          {statsLoading ? (
                            <span className="loading loading-dots loading-md" />
                          ) : (
                            card.value
                          )}
                        </h2>
                      </div>
                      <Icon size={35} className={card.color} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Manage Users */}
        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <div className="flex flex-col md:flex-row justify-between gap-4 mb-5">
              <div>
                <h2 className="text-xl font-bold">Manage Users</h2>
                <p className="text-sm text-base-content/60">
                  View and manage registered users.
                </p>
              </div>

              <label className="input input-bordered flex items-center gap-2 w-full md:w-72">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <span className="loading loading-spinner loading-lg" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12 text-base-content/60">
                <User size={40} className="mx-auto mb-3" />
                No users found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table table-zebra">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Details</th>
                      <th>Change Role</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="avatar placeholder">
                              <div className="bg-neutral text-neutral-content rounded-full w-10">
                                {user.image ? (
                                  <img src={user.image} alt={user.name} />
                                ) : (
                                  <span>
                                    {(user.name || "U").charAt(0).toUpperCase()}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="font-semibold">{user.name}</span>
                          </div>
                        </td>

                        <td>{user.email}</td>

                        <td>
                          <span
                            className={`badge ${
                              user.role === "ADMIN"
                                ? "badge-success"
                                : "badge-ghost"
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td>
                          {user.created_at
                            ? new Date(user.created_at).toLocaleDateString()
                            : "N/A"}
                        </td>

                        <td>
                          <button
                            onClick={() => navigate(`/admin/users/${user.id}`)}
                            className="btn btn-sm btn-outline btn-primary"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>

                        <td>
                          {user.id === authUser?.id ? (
                            <span className="text-xs text-base-content/50">
                              Your account
                            </span>
                          ) : (
                            <button
                              onClick={() => handleRoleChange(user)}
                              disabled={updatingId === user.id}
                              className="btn btn-sm btn-outline btn-info"
                            >
                              {updatingId === user.id ? (
                                <span className="loading loading-spinner loading-xs" />
                              ) : (
                                <UserCog size={15} />
                              )}
                              {user.role === "ADMIN"
                                ? "Make User"
                                : "Make Admin"}
                            </button>
                          )}
                        </td>

                        <td>
                          {user.id === authUser?.id ? (
                            <span className="text-xs text-base-content/50">
                              Admin
                            </span>
                          ) : (
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={deletingId === user.id}
                              className="btn btn-error btn-sm btn-outline"
                            >
                              {deletingId === user.id ? (
                                <span className="loading loading-spinner loading-xs" />
                              ) : (
                                <Trash2 size={15} />
                              )}
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Manage Problems */}
        <ProblemManagement />
      </div>
    </div>
  );
};

export default AdminDashboard;
