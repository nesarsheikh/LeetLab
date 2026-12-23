import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { X, Save } from "lucide-react";

const EditPlaylistModal = ({
  isOpen,
  onClose,
  onSubmit,
  playlist,
  isUpdating,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (isOpen && playlist) {
      reset({
        name: playlist.name || "",
        description: playlist.description || "",
      });
    }
  }, [isOpen, playlist, reset]);

  const handleFormSubmit = async (data) => {
    const result = await onSubmit(data);

    if (result) {
      reset();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-lg">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-xl font-bold">Edit Playlist</h3>

          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost"
            disabled={isUpdating}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="form-control mb-4">
            <label className="label">
              <span className="label-text font-semibold">Playlist Name</span>
            </label>

            <input
              type="text"
              placeholder="Enter playlist name"
              className={`input input-bordered w-full ${
                errors.name ? "input-error" : ""
              }`}
              {...register("name", {
                required: "Playlist name is required",
                minLength: {
                  value: 2,
                  message: "Name must be at least 2 characters",
                },
              })}
            />

            {errors.name && (
              <span className="text-error text-sm mt-1">
                {errors.name.message}
              </span>
            )}
          </div>

          <div className="form-control mb-6">
            <label className="label">
              <span className="label-text font-semibold">Description</span>
            </label>

            <textarea
              placeholder="Enter playlist description"
              className="textarea textarea-bordered w-full"
              rows={4}
              {...register("description")}
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
              disabled={isUpdating}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isUpdating}
            >
              {isUpdating ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Updating...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <button
        type="button"
        className="modal-backdrop"
        onClick={onClose}
        aria-label="Close modal"
        disabled={isUpdating}
      />
    </div>
  );
};

export default EditPlaylistModal;
