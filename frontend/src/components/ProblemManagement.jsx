import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  Code,
  BookOpen,
} from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";

const emptyForm = {
  title: "",
  description: "",
  difficulty: "EASY",
  tags: "Math, Basic",
  examples: JSON.stringify(
    [{ input: "5 3", output: "8", explanation: "5 + 3 = 8" }],
    null,
    2,
  ),
  constraints: "",
  hints: "",
  editorial: "",
  testcases: JSON.stringify([{ input: "5 3", output: "8" }], null, 2),
  code_snippets: JSON.stringify(
    { python: "a, b = map(int, input().split())\nprint(a + b)" },
    null,
    2,
  ),
  reference_solutions: JSON.stringify(
    { python: "a, b = map(int, input().split())\nprint(a + b)" },
    null,
    2,
  ),
};

const ProblemManagement = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/problems/");
      setProblems(response.data);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to load problems");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
  };

  const openEditForm = (problem) => {
    setEditingId(problem.id);
    setForm({
      title: problem.title || "",
      description: problem.description || "",
      difficulty: problem.difficulty || "EASY",
      tags: (problem.tags || []).join(", "),
      examples: JSON.stringify(problem.examples || [], null, 2),
      constraints: problem.constraints || "",
      hints: problem.hints || "",
      editorial: problem.editorial || "",
      testcases: JSON.stringify(problem.testcases || [], null, 2),
      code_snippets: JSON.stringify(problem.code_snippets || {}, null, 2),
      reference_solutions: JSON.stringify(
        problem.reference_solutions || {},
        null,
        2,
      ),
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let parsedData;

    try {
      parsedData = {
        title: form.title.trim(),
        description: form.description.trim(),
        difficulty: form.difficulty,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        examples: JSON.parse(form.examples),
        constraints: form.constraints.trim(),
        hints: form.hints.trim() || null,
        editorial: form.editorial.trim() || null,
        testcases: JSON.parse(form.testcases),
        code_snippets: JSON.parse(form.code_snippets),
        reference_solutions: JSON.parse(form.reference_solutions),
      };

      if (
        !Array.isArray(parsedData.examples) ||
        !Array.isArray(parsedData.testcases) ||
        typeof parsedData.code_snippets !== "object" ||
        parsedData.code_snippets === null ||
        Array.isArray(parsedData.code_snippets) ||
        typeof parsedData.reference_solutions !== "object" ||
        parsedData.reference_solutions === null ||
        Array.isArray(parsedData.reference_solutions)
      ) {
        throw new Error(
          "Examples/Testcases must be arrays and code fields must be JSON objects.",
        );
      }
    } catch (error) {
      toast.error(`Invalid JSON: ${error.message}`);
      return;
    }

    if (
      !parsedData.title ||
      !parsedData.description ||
      !parsedData.constraints
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        await axiosInstance.put(`/problems/${editingId}`, parsedData);
        toast.success("Problem updated successfully");
      } else {
        await axiosInstance.post("/problems/", parsedData);
        toast.success("Problem created successfully");
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyForm });
      await fetchProblems();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to save problem");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (problem) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${problem.title}"?`,
    );

    if (!confirmed) return;

    try {
      await axiosInstance.delete(`/problems/${problem.id}`);
      toast.success("Problem deleted successfully");
      await fetchProblems();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to delete problem");
    }
  };

  return (
    <section className="mt-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Code className="text-primary" size={25} />
            Manage Problems
          </h2>
          <p className="text-base-content/60 mt-1">
            Create, edit and delete coding problems.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchProblems}
            className="btn btn-outline btn-sm"
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button onClick={openCreateForm} className="btn btn-primary btn-sm">
            <Plus size={17} />
            Add Problem
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-base-100 border border-base-300 rounded-2xl p-5 mb-8 shadow-sm">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-xl font-bold">
              {editingId ? "Edit Problem" : "Create New Problem"}
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="btn btn-ghost btn-sm btn-circle"
              type="button"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="form-control">
                <span className="label-text mb-2">Problem Title *</span>
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  className="input input-bordered w-full"
                  required
                />
              </label>

              <label className="form-control">
                <span className="label-text mb-2">Difficulty *</span>
                <select
                  name="difficulty"
                  value={form.difficulty}
                  onChange={updateField}
                  className="select select-bordered w-full"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </label>
            </div>

            <label className="form-control">
              <span className="label-text mb-2">Description *</span>
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                className="textarea textarea-bordered w-full"
                rows={3}
                required
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2">Tags (comma separated)</span>
              <input
                name="tags"
                value={form.tags}
                onChange={updateField}
                className="input input-bordered w-full"
                placeholder="Math, Array, String"
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2">Examples (JSON array) *</span>
              <textarea
                name="examples"
                value={form.examples}
                onChange={updateField}
                className="textarea textarea-bordered w-full font-mono text-sm"
                rows={7}
                required
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2">Constraints *</span>
              <textarea
                name="constraints"
                value={form.constraints}
                onChange={updateField}
                className="textarea textarea-bordered w-full"
                rows={2}
                required
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2">Hints</span>
              <textarea
                name="hints"
                value={form.hints}
                onChange={updateField}
                className="textarea textarea-bordered w-full"
                rows={2}
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2">Editorial</span>
              <textarea
                name="editorial"
                value={form.editorial}
                onChange={updateField}
                className="textarea textarea-bordered w-full"
                rows={3}
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2">Test Cases (JSON array) *</span>
              <textarea
                name="testcases"
                value={form.testcases}
                onChange={updateField}
                className="textarea textarea-bordered w-full font-mono text-sm"
                rows={7}
                required
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2">
                Code Snippets (JSON object) *
              </span>
              <textarea
                name="code_snippets"
                value={form.code_snippets}
                onChange={updateField}
                className="textarea textarea-bordered w-full font-mono text-sm"
                rows={7}
                required
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2">
                Reference Solutions (JSON object) *
              </span>
              <textarea
                name="reference_solutions"
                value={form.reference_solutions}
                onChange={updateField}
                className="textarea textarea-bordered w-full font-mono text-sm"
                rows={7}
                required
              />
            </label>

            <div className="flex flex-wrap gap-3 justify-end pt-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-ghost"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Problem"
                    : "Create Problem"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-base-100 rounded-2xl border border-base-300 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <span className="loading loading-spinner loading-lg text-primary" />
            <p className="mt-3 text-base-content/60">Loading problems...</p>
          </div>
        ) : problems.length === 0 ? (
          <div className="p-10 text-center">
            <BookOpen size={40} className="mx-auto text-base-content/40" />
            <p className="mt-3 font-semibold">No problems found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Difficulty</th>
                  <th>Tags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {problems.map((problem) => (
                  <tr key={problem.id}>
                    <td>
                      <div className="font-semibold">{problem.title}</div>
                      <div className="text-xs text-base-content/60">
                        {problem.description}
                      </div>
                    </td>
                    <td>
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
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {(problem.tags || []).map((tag) => (
                          <span key={tag} className="badge badge-outline">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditForm(problem)}
                          className="btn btn-square btn-sm btn-ghost text-info"
                          title="Edit problem"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => handleDelete(problem)}
                          className="btn btn-square btn-sm btn-ghost text-error"
                          title="Delete problem"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProblemManagement;
