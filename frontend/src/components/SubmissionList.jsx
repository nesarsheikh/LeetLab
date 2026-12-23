import React from "react";

const SubmissionList = ({ submissions = [], isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (!submissions.length) {
    return (
      <div className="text-center p-8 opacity-60">
        No submissions found yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="table table-zebra w-full">
        <thead>
          <tr>
            <th>Status</th>
            <th>Language</th>
            <th>Runtime</th>
            <th>Memory</th>
            <th>Submitted At</th>
          </tr>
        </thead>

        <tbody>
          {submissions.map((item) => (
            <tr key={item.id}>
              <td>
                <span
                  className={
                    item.status === "ACCEPTED"
                      ? "text-success font-semibold"
                      : "text-error font-semibold"
                  }
                >
                  {item.status.replaceAll("_", " ")}
                </span>
              </td>

              <td>{item.language}</td>
              <td>{item.time || "N/A"}</td>
              <td>{item.memory || "N/A"}</td>

              <td>
                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : "N/A"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SubmissionList;
