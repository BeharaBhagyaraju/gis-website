import { useEffect, useState } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import api from "../api/axios";
import { toast } from "sonner";
import { useSelector } from "react-redux";

function NotificationsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedProjects, setExpandedProjects] = useState({});
  const [processingRequestId, setProcessingRequestId] = useState(null);
  const { user } = useSelector((state) => state.auth);
  const userRole = user?.role;

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get("/users/requests");
      if (res.data.success) {
        if (userRole === "manager") {
          setRequests(res.data.projects || []);
        } else {
          setRequests(res.data.requests || []);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const toggleProject = (projectId) => {
    setExpandedProjects((prev) => ({
      ...prev,
      [projectId]: !prev[projectId],
    }));
  };

  const handleAction = async (requestId, action, note = "") => {
    try {
      setProcessingRequestId(requestId);
      const res = await api.post(`/users/requests/handle/${requestId}`, {
        action,
        note,
      });
      if (res.data.success) {
        toast.success(`Request ${action}ed successfully`);
        fetchRequests();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${action} request`);
    } finally {
      setProcessingRequestId(null);
    }
  };

  // ✅ Handle project actions (approve, pending, resume)
  const handleProjectAction = async (projectId, action) => {
    try {
      setProcessingRequestId(projectId);

      let endpoint = "";
      if (action === "approve") endpoint = `/projects/${projectId}/approve`;
      else if (action === "pending") endpoint = `/projects/${projectId}/pending`;
      else if (action === "resume") endpoint = `/projects/${projectId}/resume`;

      const res = await api.put(endpoint);

      if (res.data.success) {
        toast.success(`Project ${action}d successfully`);
        await fetchRequests();
      } else {
        toast.error(res.data.message || "Something went wrong");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${action} project`);
    } finally {
      setProcessingRequestId(null);
    }
  };

  if (loading) return <p className="text-center mt-20">Loading requests...</p>;
  if (requests.length === 0)
    return <p className="text-center mt-20">No requests found</p>;

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold mb-4">Requests</h1>

      {userRole === "manager" ? (
        requests.map((project) => (
          <div
            key={project.projectId}
            className="border rounded-xl p-4 bg-gray-50 dark:bg-gray-800 mb-4"
          >
            <div
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleProject(project.projectId)}
            >
              <div>
                <h2 className="font-semibold text-lg text-gray-800 dark:text-gray-200">
                  {project.projectName}
                </h2>
                <p
                  className={`text-sm mt-1 ${
                    project.approvalStatus === "approved"
                      ? "text-green-600"
                      : project.approvalStatus === "on_hold"
                      ? "text-yellow-600"
                      : "text-gray-600"
                  }`}
                >
                  Status: {project.approvalStatus || "pending"}
                </p>
              </div>
              <button className="text-sm text-blue-500">
                {expandedProjects[project.projectId] ? "Hide" : "View"}
              </button>
            </div>

            {expandedProjects[project.projectId] && (
              <>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {project.requests.map((request) => (
                    <RequestCard
                      key={request.requestId}
                      request={request}
                      userRole={userRole}
                      processingRequestId={processingRequestId}
                      handleAction={handleAction}
                    />
                  ))}
                </div>

                {/* ✅ Project Action Buttons */}
                <div className="flex gap-2 mt-4">
                  {/* Show Approve button ONLY ONCE (first time) */}
                  {(project.approvalStatus === "pending" ||
                    project.status === "not_started") && (
                    <button
                      disabled={processingRequestId === project.projectId}
                      className="flex-1 bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
                      onClick={() =>
                        handleProjectAction(project.projectId, "approve")
                      }
                    >
                      Approve Project
                    </button>
                  )}

                  {/* Show Pending button only after approved */}
                  {project.approvalStatus === "approved" &&
                    project.status === "in_progress" && (
                      <button
                        disabled={processingRequestId === project.projectId}
                        className="flex-1 bg-yellow-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-yellow-700 disabled:opacity-50"
                        onClick={() =>
                          handleProjectAction(project.projectId, "pending")
                        }
                      >
                        Mark Pending
                      </button>
                    )}

                  {/* Show Resume button when project is on hold */}
                  {project.approvalStatus === "on_hold" &&
                    (project.status === "on_hold" && (
                      <button
                        disabled={processingRequestId === project.projectId}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
                        onClick={() =>
                          handleProjectAction(project.projectId, "resume")
                        }
                      >
                        Resume Project
                      </button>
                    ))}
                </div>
              </>
            )}
          </div>
        ))
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {requests.map((request) => (
            <RequestCard
              key={request._id}
              request={request}
              userRole={userRole}
              processingRequestId={processingRequestId}
              handleAction={handleAction}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RequestCard({ request, userRole, processingRequestId, handleAction }) {
  const handleResubmit = async () => {
    try {
      const res = await api.post(`/users/requests/resubmit/${request._id}`);
      if (res.data.success) toast.success("Request resubmitted successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resubmit");
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="font-semibold text-gray-800 dark:text-gray-200">
              {userRole === "manager" ? "Surveyor" : "Manager"}:{" "}
              <span className="font-normal">
                {userRole === "manager"
                  ? request.surveyorName || request.surveyor?.name || "Unknown"
                  : request.managerName || "Unknown"}
              </span>
            </p>
            <p className="text-sm text-gray-500">
              {request.createdAt
                ? new Date(request.createdAt).toLocaleString()
                : ""}
            </p>
          </div>
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${
              request.status === "approved"
                ? "bg-green-100 text-green-700"
                : request.status === "rejected"
                ? "bg-red-100 text-red-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {request.status}
          </span>
        </div>

        <div className="space-y-1 mb-2">
          {request.items?.map((item) => (
            <p
              key={item.gadgetName || item.gadget?._id}
              className="text-sm text-gray-700 dark:text-gray-300"
            >
              {item.gadgetName || item.gadget?.name || "Unknown"} ×{" "}
              {item.quantity}
            </p>
          ))}
        </div>
      </div>

      {userRole === "manager" && request.status === "pending" && (
        <div className="flex gap-2 mt-2">
          <button
            disabled={processingRequestId === request.requestId}
            className="flex-1 bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
            onClick={() => handleAction(request.requestId, "approve")}
          >
            Approve
          </button>
          <button
            disabled={processingRequestId === request.requestId}
            className="flex-1 bg-red-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-700 disabled:opacity-50"
            onClick={() => {
              const note = prompt("Enter a note for rejection:");
              if (note !== null)
                handleAction(request.requestId, "reject", note);
            }}
          >
            Reject
          </button>
        </div>
      )}

      {userRole === "surveyor" && request.status === "rejected" && (
        <button
          className="mt-3 w-full bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700"
          onClick={handleResubmit}
        >
          Resubmit Request
        </button>
      )}

      {request.status === "rejected" && request.managerNote && (
        <div className="mt-3 flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <button className="w-7 h-7 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold hover:bg-red-600">
                i
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3 text-sm bg-white dark:bg-gray-800 shadow-lg rounded-lg">
              <p className="text-gray-700 dark:text-gray-300">
                {request.managerNote}
              </p>
            </PopoverContent>
          </Popover>
          <span className="text-xs text-gray-500">
            Manager’s note available
          </span>
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
