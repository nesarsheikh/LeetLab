import React, { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Send,
  Loader,
  FileText,
  History,
  ListPlus,
  MessageSquare,
  Trash2,
  Pencil,
  Save,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import { useProblemStore } from "../store/useProblemStore";
import { useExecutionStore } from "../store/useExecutionStore";
import { useSubmissionStore } from "../store/useSubmissionStore";
import { useDiscussionStore } from "../store/useDiscussionStore";
import { useAuthStore } from "../store/useAuthStore";

import Submission from "../components/Submission";
import SubmissionList from "../components/SubmissionList";
import CreatePlaylistModal from "../components/CreatePlaylistModal";
import AddToPlaylistModal from "../components/AddToPlaylist";
import { usePlaylistStore } from "../store/usePlaylistStore";
import { SUPPORTED_LANGUAGES } from "../lib/lang";

const starterCodes = {
  python: "# Write your solution here\n",
  cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    return 0;
}`,
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Write your solution here
    }
}`,
  javascript: `const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();

// Write your solution here
`,
  c: `#include <stdio.h>

int main() {
    // Write your solution here
    return 0;
}`,
};

const ProblemPage = () => {
  const { id } = useParams();

  const { problem, getProblemById, isProblemLoading } = useProblemStore();

  const { executeCode, submission, isExecuting } = useExecutionStore();

  const {
    submissions,
    getSubmissionForProblem,
    getSubmissionCountForProblem,
    createSubmission,
    submissionCount,
    successRate,
    latestSubmission,
    isLoading: isSubmissionsLoading,
  } = useSubmissionStore();

  const {
    discussions,
    getDiscussions,
    createDiscussion,
    updateDiscussion,
    deleteDiscussion,
    isLoading: isDiscussionLoading,
  } = useDiscussionStore();

  const { authUser } = useAuthStore();

  const { createPlaylist } = usePlaylistStore();

  const [code, setCode] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [selectedLanguage, setSelectedLanguage] = useState("python");
  const [comment, setComment] = useState("");

  const [editingDiscussionId, setEditingDiscussionId] = useState(null);
  const [editingContent, setEditingContent] = useState("");

  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [isAddPlaylistOpen, setIsAddPlaylistOpen] = useState(false);

  useEffect(() => {
    getProblemById(id);
    getSubmissionForProblem(id);
    getSubmissionCountForProblem(id);
    getDiscussions(id);
  }, [id]);

  useEffect(() => {
    if (problem) {
      const initialCode =
        problem.code_snippets?.[selectedLanguage] ||
        problem.code_snippets?.python ||
        starterCodes[selectedLanguage];

      setCode(initialCode);
    }
  }, [problem]);

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);

    const languageCode =
      problem.code_snippets?.[language] || starterCodes[language];

    setCode(languageCode);
  };

  const handleRunCode = async () => {
    if (!problem) return;

    if (!code.trim()) {
      toast.error("Please write your code first");
      return;
    }

    const testcases = problem.testcases || [];

    if (testcases.length === 0) {
      toast.error("No test cases available for this problem");
      return;
    }

    const stdin = testcases.map((testcase) => testcase.input);
    const expectedOutputs = testcases.map((testcase) => testcase.output);

    await executeCode(code, selectedLanguage, stdin, expectedOutputs, id);
  };

  const handleSubmit = async () => {
    if (!problem) return;

    if (!code.trim()) {
      toast.error("Please write your code first");
      return;
    }

    await createSubmission({
      problem_id: id,
      source_code: code,
      language: selectedLanguage,
      stdin: null,
    });
  };

  const handleCreatePlaylist = async (data) => {
    await createPlaylist(data);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!comment.trim()) {
      toast.error("Please write a comment first");
      return;
    }

    const result = await createDiscussion({
      problem_id: id,
      content: comment.trim(),
    });

    if (result) {
      setComment("");
    }
  };

  // Start editing a comment
  const handleStartEdit = (item) => {
    setEditingDiscussionId(item.id);
    setEditingContent(item.content);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingDiscussionId(null);
    setEditingContent("");
  };

  // Save updated comment
  const handleUpdateComment = async (discussionId) => {
    if (!editingContent.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }

    const result = await updateDiscussion(
      discussionId,
      editingContent.trim(),
      id,
    );

    if (result) {
      setEditingDiscussionId(null);
      setEditingContent("");
    }
  };

  const handleDeleteComment = async (discussionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?",
    );

    if (!confirmed) return;

    await deleteDiscussion(discussionId, id);
  };

  if (isProblemLoading || !problem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="size-10 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 p-4">
      <div className="max-w-7xl mx-auto">
        <Link to="/" className="btn btn-ghost mb-4">
          <ArrowLeft size={18} />
          Back to Problems
        </Link>

        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <h1 className="text-3xl font-bold">{problem.title}</h1>

          <div className="flex flex-wrap gap-3 items-center">
            <span className="badge badge-primary">{problem.difficulty}</span>

            <span className="text-sm text-success font-medium">
              {successRate ?? 0}% Success Rate
            </span>

            <button
              onClick={() => setIsAddPlaylistOpen(true)}
              className="btn btn-outline btn-secondary btn-sm"
            >
              <ListPlus size={18} />
              Add to Playlist
            </button>

            <button
              onClick={() => setIsCreatePlaylistOpen(true)}
              className="btn btn-primary btn-sm"
            >
              Create Playlist
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div className="bg-base-100 rounded-xl shadow p-5">
            <div className="flex flex-wrap gap-4 border-b border-base-300 mb-5 pb-3">
              <button
                onClick={() => setActiveTab("description")}
                className={`flex items-center gap-2 ${
                  activeTab === "description" ? "text-primary font-bold" : ""
                }`}
              >
                <FileText size={18} />
                Description
              </button>

              <button
                onClick={() => setActiveTab("submissions")}
                className={`flex items-center gap-2 ${
                  activeTab === "submissions" ? "text-primary font-bold" : ""
                }`}
              >
                <History size={18} />
                Submissions ({submissionCount ?? 0})
              </button>

              <button
                onClick={() => setActiveTab("discussion")}
                className={`flex items-center gap-2 ${
                  activeTab === "discussion" ? "text-primary font-bold" : ""
                }`}
              >
                <MessageSquare size={18} />
                Discussion ({discussions?.length ?? 0})
              </button>
            </div>

            {activeTab === "description" ? (
              <div className="space-y-5">
                <div className="whitespace-pre-wrap">{problem.description}</div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Examples</h3>

                  {(problem.examples || []).map((example, index) => (
                    <div
                      key={index}
                      className="bg-base-200 p-4 rounded-lg mb-3"
                    >
                      <p>
                        <strong>Input:</strong> {example.input}
                      </p>
                      <p>
                        <strong>Output:</strong> {example.output}
                      </p>

                      {example.explanation && (
                        <p>
                          <strong>Explanation:</strong> {example.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Constraints</h3>
                  <p className="whitespace-pre-wrap">{problem.constraints}</p>
                </div>

                {problem.hints && (
                  <div>
                    <h3 className="font-bold text-lg mb-2">Hint</h3>
                    <p>{problem.hints}</p>
                  </div>
                )}
              </div>
            ) : activeTab === "submissions" ? (
              <SubmissionList
                submissions={submissions || []}
                isLoading={isSubmissionsLoading}
              />
            ) : (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold mb-2">Problem Discussion</h2>
                  <p className="text-sm text-base-content/60">
                    Share your thoughts, ask questions, and help other
                    developers.
                  </p>
                </div>

                <form onSubmit={handleAddComment} className="space-y-3">
                  <textarea
                    className="textarea textarea-bordered w-full min-h-28"
                    placeholder="Write your comment here..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    maxLength={2000}
                  />

                  <div className="flex justify-between items-center">
                    <span className="text-xs text-base-content/50">
                      {comment.length}/2000 characters
                    </span>

                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={isDiscussionLoading || !comment.trim()}
                    >
                      {isDiscussionLoading ? (
                        <Loader size={16} className="animate-spin" />
                      ) : (
                        <Send size={16} />
                      )}
                      Post Comment
                    </button>
                  </div>
                </form>

                <div className="divider">Comments</div>

                {isDiscussionLoading && discussions.length === 0 ? (
                  <div className="flex justify-center py-6">
                    <Loader className="animate-spin" size={28} />
                  </div>
                ) : discussions.length === 0 ? (
                  <div className="text-center py-10 bg-base-200 rounded-xl">
                    <MessageSquare
                      size={35}
                      className="mx-auto mb-3 opacity-40"
                    />
                    <p className="font-semibold">No comments yet</p>
                    <p className="text-sm text-base-content/60">
                      Be the first to start the discussion!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {discussions.map((item) => (
                      <div key={item.id} className="bg-base-200 rounded-xl p-4">
                        <div className="flex justify-between items-center gap-2 mb-3">
                          <span className="font-semibold text-sm">
                            User: {item.user_id?.slice(0, 8) || "Unknown"}
                          </span>

                          <div className="flex items-center gap-3">
                            <span className="text-xs text-base-content/50">
                              {item.created_at
                                ? new Date(item.created_at).toLocaleString()
                                : ""}
                            </span>

                            {authUser?.id === item.user_id && (
                              <>
                                <button
                                  onClick={() => handleStartEdit(item)}
                                  disabled={
                                    isDiscussionLoading ||
                                    editingDiscussionId !== null
                                  }
                                  className="btn btn-ghost btn-xs text-primary"
                                  title="Edit comment"
                                >
                                  <Pencil size={16} />
                                </button>

                                <button
                                  onClick={() => handleDeleteComment(item.id)}
                                  disabled={
                                    isDiscussionLoading ||
                                    editingDiscussionId !== null
                                  }
                                  className="btn btn-ghost btn-xs text-error"
                                  title="Delete comment"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {editingDiscussionId === item.id ? (
                          <div className="space-y-3">
                            <textarea
                              className="textarea textarea-bordered w-full min-h-24"
                              value={editingContent}
                              onChange={(e) =>
                                setEditingContent(e.target.value)
                              }
                              maxLength={2000}
                            />

                            <div className="flex justify-between items-center">
                              <span className="text-xs text-base-content/50">
                                {editingContent.length}/2000 characters
                              </span>

                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={handleCancelEdit}
                                  disabled={isDiscussionLoading}
                                  className="btn btn-ghost btn-sm"
                                >
                                  <X size={16} />
                                  Cancel
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleUpdateComment(item.id)}
                                  disabled={
                                    isDiscussionLoading ||
                                    !editingContent.trim()
                                  }
                                  className="btn btn-primary btn-sm"
                                >
                                  {isDiscussionLoading ? (
                                    <Loader
                                      size={16}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Save size={16} />
                                  )}
                                  Update
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p
                            className="whitespace-pre-wrap"
                            style={{ overflowWrap: "anywhere" }}
                          >
                            {item.content}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:sticky lg:top-4 lg:self-start bg-base-100 rounded-xl shadow overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-base-300">
              <select
                className="select select-bordered select-sm"
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
              >
                {SUPPORTED_LANGUAGES.map((language) => (
                  <option key={language.id} value={language.id}>
                    {language.name}
                  </option>
                ))}
              </select>

              <span className="text-sm text-gray-500">
                {
                  SUPPORTED_LANGUAGES.find(
                    (language) => language.id === selectedLanguage,
                  )?.name
                }{" "}
                Editor
              </span>
            </div>

            <Editor
              height="450px"
              language={selectedLanguage}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                automaticLayout: true,
                scrollBeyondLastLine: false,
              }}
            />

            <div className="flex justify-end gap-3 p-4">
              <button
                onClick={handleRunCode}
                disabled={isExecuting || isSubmissionsLoading}
                className="btn btn-outline btn-primary"
              >
                {isExecuting ? (
                  <Loader className="animate-spin" size={18} />
                ) : (
                  <Play size={18} />
                )}
                Run Code
              </button>

              <button
                onClick={handleSubmit}
                disabled={isExecuting || isSubmissionsLoading}
                className="btn btn-primary"
              >
                {isSubmissionsLoading ? (
                  <Loader className="animate-spin" size={18} />
                ) : (
                  <Send size={18} />
                )}
                Submit Solution
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 bg-base-100 rounded-xl shadow p-5">
          <h2 className="font-bold text-xl mb-4">Execution Result</h2>

          {isExecuting || isSubmissionsLoading ? (
            <div className="flex items-center gap-2">
              <Loader className="animate-spin" size={18} />
              Processing your code...
            </div>
          ) : (
            <Submission submission={latestSubmission || submission} />
          )}
        </div>
      </div>

      <CreatePlaylistModal
        isOpen={isCreatePlaylistOpen}
        onClose={() => setIsCreatePlaylistOpen(false)}
        onSubmit={handleCreatePlaylist}
      />

      <AddToPlaylistModal
        isOpen={isAddPlaylistOpen}
        onClose={() => setIsAddPlaylistOpen(false)}
        problemId={id}
      />
    </div>
  );
};

export default ProblemPage;
