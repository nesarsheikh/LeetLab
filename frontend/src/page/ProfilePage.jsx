import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Code,
  CheckCircle,
  Pencil,
  Camera,
  Save,
  X,
  Upload,
  ListVideo,
  Trash2,
  Loader,
  Edit,
} from "lucide-react";
import toast from "react-hot-toast";

import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "../store/useAuthStore";
import { usePlaylistStore } from "../store/usePlaylistStore";
import EditPlaylistModal from "../components/EditPlaylistModal";

const DEFAULT_AVATAR = "/default-avatar.svg";

const ProfilePage = () => {
  const navigate = useNavigate();

  const { authUser } = useAuthStore();

  const {
    playlists,
    getAllPlaylists,
    deletePlaylist,
    updatePlaylist,
    isPlaylistsLoading,
    isUpdatingPlaylist,
  } = usePlaylistStore();

  const [solvedCount, setSolvedCount] = useState(0);
  const [submissionCount, setSubmissionCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Edit Playlist states
  const [isEditPlaylistOpen, setIsEditPlaylistOpen] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    image: "",
  });

  // Initialize profile data
  useEffect(() => {
    setFormData({
      name: authUser?.name || "",
      email: authUser?.email || "",
      image: authUser?.image || "",
    });
  }, [authUser]);

  // Fetch playlists
  useEffect(() => {
    getAllPlaylists();
  }, [getAllPlaylists]);

  // Image preview
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  // Fetch statistics
  useEffect(() => {
    const fetchProfileStats = async () => {
      try {
        const [solvedRes, submissionsRes] = await Promise.all([
          axiosInstance.get("/problems-solved/count"),
          axiosInstance.get("/submissions/my-submissions"),
        ]);

        setSolvedCount(solvedRes.data.total_solved ?? 0);

        setSubmissionCount(
          Array.isArray(submissionsRes.data) ? submissionsRes.data.length : 0,
        );
      } catch (error) {
        console.error("Error fetching profile stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileStats();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Select image
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2 MB");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // Upload image
  const handleUploadImage = async () => {
    if (!selectedFile) {
      toast.error("Please select an image first");
      return;
    }

    try {
      setIsUploading(true);

      const uploadData = new FormData();
      uploadData.append("file", selectedFile);

      const res = await axiosInstance.post("/users/me/image", uploadData);

      const uploadedImage = res.data.image;

      useAuthStore.setState((state) => ({
        authUser: {
          ...state.authUser,
          image: uploadedImage,
        },
      }));

      setFormData((prev) => ({
        ...prev,
        image: uploadedImage,
      }));

      setSelectedFile(null);

      toast.success("Profile image uploaded successfully");
    } catch (error) {
      console.error("Image upload error:", error);

      toast.error(
        error.response?.data?.detail || "Failed to upload profile image",
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Save profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Name and email are required");
      return;
    }

    try {
      setIsSaving(true);

      const res = await axiosInstance.put("/users/me", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        image: formData.image.trim() || null,
      });

      useAuthStore.setState({
        authUser: res.data,
      });

      setIsEditing(false);

      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);

      toast.error(error.response?.data?.detail || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel profile editing
  const handleCancel = () => {
    setFormData({
      name: authUser?.name || "",
      email: authUser?.email || "",
      image: authUser?.image || "",
    });

    setIsEditing(false);
  };

  // Delete playlist
  const handleDeletePlaylist = async (playlistId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this playlist?",
    );

    if (!confirmed) return;

    await deletePlaylist(playlistId);
  };

  // Open playlist details
  const handleOpenPlaylist = (playlistId) => {
    navigate(`/playlist/${playlistId}`);
  };

  // Open Edit Playlist Modal
  const handleOpenEditPlaylist = (playlist) => {
    setSelectedPlaylist(playlist);
    setIsEditPlaylistOpen(true);
  };

  // Close Edit Playlist Modal
  const handleCloseEditPlaylist = () => {
    setIsEditPlaylistOpen(false);
    setSelectedPlaylist(null);
  };

  // Update playlist
  const handleUpdatePlaylist = async (data) => {
    if (!selectedPlaylist) return null;

    const result = await updatePlaylist(selectedPlaylist.id, data);

    if (result) {
      setSelectedPlaylist(null);
      return result;
    }

    return null;
  };

  const profileImage = previewUrl || authUser?.image || DEFAULT_AVATAR;

  return (
    <div className="min-h-screen bg-base-200 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">My Profile</h1>

        {/* Profile Information */}
        <div className="bg-base-100 rounded-xl shadow p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-base-300 shrink-0">
                <img
                  src={profileImage}
                  alt="Profile"
                  className="block w-full h-full object-cover"
                />
              </div>

              <div>
                <h2 className="text-2xl font-bold">
                  {authUser?.name || "User"}
                </h2>

                <p className="text-base-content/60">LeetLab Member</p>
              </div>
            </div>

            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-primary"
              >
                <Pencil size={18} />
                Edit Profile
              </button>
            )}
          </div>

          {/* Change Profile Photo */}
          <div className="border border-base-300 rounded-xl p-4 mb-5">
            <h3 className="font-semibold mb-3">
              <Camera size={18} className="inline mr-2" />
              Change Profile Photo
            </h3>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              id="profile-image"
              className="hidden"
              onChange={handleFileChange}
              disabled={isUploading}
            />

            <div className="flex flex-wrap gap-3">
              <label
                htmlFor="profile-image"
                className={`btn btn-outline ${
                  isUploading ? "btn-disabled" : ""
                }`}
              >
                <Camera size={18} />
                Choose Photo
              </label>

              {selectedFile && (
                <button
                  type="button"
                  onClick={handleUploadImage}
                  disabled={isUploading}
                  className="btn btn-primary"
                >
                  {isUploading ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    <Upload size={18} />
                  )}

                  {isUploading ? "Uploading..." : "Upload Photo"}
                </button>
              )}

              {selectedFile && (
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  disabled={isUploading}
                  className="btn btn-ghost"
                >
                  <X size={18} />
                  Cancel
                </button>
              )}
            </div>

            <p className="text-xs text-base-content/60 mt-3">
              Supported formats: JPG, PNG, WEBP. Maximum size: 2 MB.
            </p>

            {selectedFile && (
              <p className="text-sm text-success mt-2">
                Selected: {selectedFile.name}
              </p>
            )}
          </div>

          <div className="divider" />

          {/* Edit Profile Form */}
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label className="label">
                  <span className="label-text font-semibold">
                    <Camera size={16} className="inline mr-2" />
                    Profile Image URL
                  </span>
                </label>

                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/my-image.jpg"
                  className="input input-bordered w-full"
                />
              </div>

              <div>
                <label className="label">
                  <span className="label-text font-semibold">Full Name</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="input input-bordered w-full"
                  required
                />
              </div>

              <div>
                <label className="label">
                  <span className="label-text font-semibold">
                    Email Address
                  </span>
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="input input-bordered w-full"
                  required
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn btn-primary"
                >
                  {isSaving ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    <Save size={18} />
                  )}

                  {isSaving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="btn btn-ghost"
                >
                  <X size={18} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <User className="text-primary" />

                <div>
                  <p className="text-sm text-base-content/60">Name</p>
                  <p className="font-semibold">{authUser?.name || "N/A"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="text-primary" />

                <div>
                  <p className="text-sm text-base-content/60">Email</p>
                  <p className="font-semibold">{authUser?.email || "N/A"}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Statistics */}
        <h2 className="text-2xl font-bold mb-4">My Statistics</h2>

        {isLoading ? (
          <div className="flex justify-center p-8">
            <span className="loading loading-spinner loading-lg" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="stat bg-base-100 rounded-xl shadow">
              <div className="stat-figure text-success">
                <CheckCircle size={32} />
              </div>

              <div className="stat-title">Problems Solved</div>
              <div className="stat-value text-success">{solvedCount}</div>
            </div>

            <div className="stat bg-base-100 rounded-xl shadow">
              <div className="stat-figure text-primary">
                <Code size={32} />
              </div>

              <div className="stat-title">Total Submissions</div>
              <div className="stat-value text-primary">{submissionCount}</div>
            </div>
          </div>
        )}

        {/* My Playlists */}
        <div className="bg-base-100 rounded-xl shadow p-6">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <ListVideo className="text-primary" />
              My Playlists
            </h2>

            <span className="badge badge-primary badge-lg">
              {playlists.length} Playlists
            </span>
          </div>

          {isPlaylistsLoading ? (
            <div className="flex justify-center p-8">
              <Loader className="animate-spin" size={28} />
            </div>
          ) : playlists.length === 0 ? (
            <div className="text-center py-10">
              <ListVideo
                size={45}
                className="mx-auto mb-3 text-base-content/40"
              />

              <h3 className="font-semibold text-lg">No Playlists Yet</h3>

              <p className="text-base-content/60 mt-2">
                Create a playlist from any problem page to get started.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  onClick={() => handleOpenPlaylist(playlist.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenPlaylist(playlist.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="border border-base-300 rounded-xl p-5 hover:border-primary hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="bg-primary/10 text-primary p-3 rounded-lg">
                        <ListVideo size={24} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-lg break-normal">
                          {playlist.name}
                        </h3>

                        <p className="text-xs text-base-content/50">
                          Created:{" "}
                          {playlist.created_at
                            ? new Date(playlist.created_at).toLocaleDateString()
                            : "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* Edit Playlist Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEditPlaylist(playlist);
                        }}
                        className="btn btn-ghost btn-sm text-primary"
                        title="Edit Playlist"
                      >
                        <Edit size={18} />
                      </button>

                      {/* Delete Playlist Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePlaylist(playlist.id);
                        }}
                        className="btn btn-ghost btn-sm text-error"
                        title="Delete Playlist"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-base-content/70 mt-4 break-normal">
                    {playlist.description || "No description available"}
                  </p>

                  <div className="flex items-center justify-between mt-5 pt-3 border-t border-base-300">
                    <span className="text-sm text-primary font-medium">
                      View Playlist
                    </span>

                    <span className="text-primary">→</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit Playlist Modal */}
        <EditPlaylistModal
          isOpen={isEditPlaylistOpen}
          onClose={handleCloseEditPlaylist}
          onSubmit={handleUpdatePlaylist}
          playlist={selectedPlaylist}
          isUpdating={isUpdatingPlaylist}
        />
      </div>
    </div>
  );
};

export default ProfilePage;
