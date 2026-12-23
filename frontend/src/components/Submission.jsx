import React from "react";
import { CheckCircle, XCircle, Clock, HardDrive, Terminal } from "lucide-react";

const Submission = ({ submission }) => {
  if (!submission) {
    return <div className="p-4">No submission available.</div>;
  }

  const isAccepted = submission.status === "ACCEPTED";

  return (
    <div className="space-y-5 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isAccepted ? (
            <CheckCircle className="text-success w-8 h-8" />
          ) : (
            <XCircle className="text-error w-8 h-8" />
          )}

          <div>
            <h2
              className={`text-2xl font-bold ${
                isAccepted ? "text-success" : "text-error"
              }`}
            >
              {submission.status.replaceAll("_", " ")}
            </h2>
            <p className="text-sm opacity-60">Submission Result</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-base-200 rounded-xl p-4">
          <div className="flex items-center gap-2 opacity-70">
            <Clock size={17} />
            Runtime
          </div>
          <p className="text-xl font-bold mt-2">{submission.time || "N/A"}</p>
        </div>

        <div className="bg-base-200 rounded-xl p-4">
          <div className="flex items-center gap-2 opacity-70">
            <HardDrive size={17} />
            Memory
          </div>
          <p className="text-xl font-bold mt-2">
            {submission.memory || "Not measured"}
          </p>
        </div>
      </div>

      {submission.test_results?.length > 0 && (
        <div>
          <h3 className="font-bold text-lg mb-3">Test Cases</h3>

          <div className="space-y-3">
            {submission.test_results.map((test, index) => (
              <div
                key={index}
                className="border border-base-300 rounded-lg p-4"
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold">
                    Test Case {test.test_case}
                  </span>

                  <span
                    className={
                      test.passed
                        ? "text-success font-semibold"
                        : "text-error font-semibold"
                    }
                  >
                    {test.passed ? "Passed" : test.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <p className="opacity-60">Input</p>
                    <pre className="bg-base-200 p-3 rounded-md overflow-x-auto">
                      {test.input}
                    </pre>
                  </div>

                  <div>
                    <p className="opacity-60">Expected Output</p>
                    <pre className="bg-base-200 p-3 rounded-md overflow-x-auto">
                      {test.expected_output}
                    </pre>
                  </div>

                  <div>
                    <p className="opacity-60">Your Output</p>
                    <pre className="bg-base-200 p-3 rounded-md overflow-x-auto">
                      {test.actual_output || "No output"}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {submission.stdout && (
        <div>
          <h3 className="font-semibold flex items-center gap-2 mb-2">
            <Terminal size={17} />
            Output
          </h3>
          <pre className="bg-base-200 p-4 rounded-lg overflow-x-auto">
            {submission.stdout}
          </pre>
        </div>
      )}

      {submission.stderr && (
        <div>
          <h3 className="text-error font-semibold mb-2">Error Details</h3>
          <pre className="bg-base-200 p-4 rounded-lg text-error overflow-x-auto">
            {submission.stderr}
          </pre>
        </div>
      )}
    </div>
  );
};

export default Submission;
