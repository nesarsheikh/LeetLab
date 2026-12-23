import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ListVideo,
  ArrowLeft,
  Code,
  Trash2,
  Loader,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { axiosInstance } from "../lib/axios";

const PlaylistPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [playlist, setPlaylist] = useState(null);
  const [problems, setProblems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch playlist details and problems
  useEffect(() => {
    const fetchPlaylistDetails = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [playlistRes, problemsRes] = await Promise.all([
          axiosInstance.get(`/playlists/${id}`),
          axiosInstance.get(`/playlists/${id}/problems`),
        ]);

        setPlaylist(playlistRes.data);
        setProblems(problemsRes.data);
      } catch (err) {
        console.error("Error fetching playlist:", err);

        const message = err.response?.data?.detail || "Failed to load playlist";

        setError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchPlaylistDetails();
    }
  }, [id]);

  // Remove problem from playlist
  const handleRemoveProblem = async (problemId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this problem from playlist?",
    );

    if (!confirmed) return;

    try {
      await axiosInstance.delete(`/playlists/${id}/problems/${problemId}`);

      setProblems((prev) => prev.filter((problem) => problem.id !== problemId));

      toast.success("Problem removed from playlist");
    } catch (err) {
      console.error("Error removing problem:", err);

      toast.error(err.response?.data?.detail || "Failed to remove problem");
    }
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  // Error screen
  if (error || !playlist) {
    return (
      <div className="min-h-screen bg-base-200 p-6">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => navigate("/profile")}
            className="btn btn-ghost mb-6"
          >
            <ArrowLeft size={18} />
            Back to Profile
          </button>

          <div className="bg-base-100 rounded-xl shadow p-8 text-center">
            <AlertCircle size={45} className="mx-auto mb-3 text-error" />

            <h2 className="text-xl font-bold">Unable to load playlist</h2>

            <p className="text-base-content/60 mt-2">
              {error || "Playlist not found"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate("/profile")}
          className="btn btn-ghost mb-6"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </button>

        {/* Playlist Header */}
        <div className="bg-base-100 rounded-xl shadow p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 text-primary p-4 rounded-xl">
              <ListVideo size={35} />
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold wrap-break-word">
                {playlist.name}
              </h1>

              <p className="text-base-content/60 mt-1">
                {playlist.description || "No description available"}
              </p>

              <p className="text-sm text-base-content/50 mt-2">
                Created:{" "}
                {playlist.created_at
                  ? new Date(playlist.created_at).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="divider" />

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Playlist Problems</h2>

            <span className="badge badge-primary badge-lg">
              {problems.length} Problems
            </span>
          </div>
        </div>

        {/* Problems List */}
        <div className="bg-base-100 rounded-xl shadow p-6">
          {problems.length === 0 ? (
            <div className="text-center py-12">
              <Code size={50} className="mx-auto mb-4 text-base-content/40" />

              <h3 className="text-xl font-bold">
                No Problems in this Playlist
              </h3>

              <p className="text-base-content/60 mt-2">
                Open a problem and use Add to Playlist to save it here.
              </p>

              <button
                onClick={() => navigate("/")}
                className="btn btn-primary mt-5"
              >
                Explore Problems
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {problems.map((problem, index) => (
                <div
                  key={problem.id}
                  className="border border-base-300 rounded-xl p-4 hover:border-primary transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <span className="text-base-content/50 font-semibold mt-1">
                        {index + 1}.
                      </span>

                      <div className="min-w-0">
                        <h3 className="font-bold text-lg wrap-break-word">
                          {problem.title}
                        </h3>

                        <p className="text-sm text-base-content/60 mt-1">
                          {problem.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <span
                            className={`badge ${
                              problem.difficulty === "EASY"
                                ? "badge-success"
                                : problem.difficulty === "MEDIUM"
                                  ? "badge-warning"
                                  : "badge-error"
                            }`}
                          >
                            {problem.difficulty}
                          </span>

                          {problem.tags?.map((tag) => (
                            <span key={tag} className="badge badge-outline">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => navigate(`/problem/${problem.id}`)}
                        className="btn btn-primary btn-sm"
                      >
                        <Code size={16} />
                        Solve
                      </button>

                      <button
                        onClick={() => handleRemoveProblem(problem.id)}
                        className="btn btn-ghost btn-sm text-error"
                        title="Remove Problem"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaylistPage;
