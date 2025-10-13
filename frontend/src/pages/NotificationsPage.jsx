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
  const [activeTab, setActiveTab] = useState("all");
  const [processingRequestId, setProcessingRequestId] = useState(null);

  const { user } = useSelector((state) => state.auth);
  const userRole = user?.role;

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get("/users/requests");
      if (res.data.success) {
        const sorted = res.data.requests.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setRequests(sorted);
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

  const filteredRequests = requests.filter((r) => {
    if (activeTab === "all") return true;
    return r.status === activeTab;
  });

  if (loading) return <p className="text-center mt-20">Loading requests...</p>;
  if (requests.length === 0)
    return <p className="text-center mt-20">No requests found</p>;

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold mb-4">Requests</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar">
        {["all", "pending", "approved", "rejected"].map((tab) => (
          <button
            key={tab}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
              activeTab === tab
                ? "bg-blue-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Request List */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredRequests.map((request) => (
          <div
            key={request._id}
            className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">
                    Surveyor:{" "}
                    <span className="font-normal">
                      {request.surveyor?.name || request.surveyor}
                    </span>
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(request.createdAt).toLocaleString()}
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

              {/* Items */}
              <div className="space-y-1 mb-2">
                {request.items.map((item) => (
                  <p
                    key={item._id}
                    className="text-sm text-gray-700 dark:text-gray-300"
                  >
                    {item.gadget.name} × {item.quantity}
                  </p>
                ))}
              </div>
            </div>

            {/* Actions */}
            {userRole === "manager" && request.status === "pending" && (
              <div className="flex gap-2 mt-2">
                <button
                  disabled={processingRequestId === request._id}
                  className="flex-1 bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
                  onClick={() => handleAction(request._id, "approve")}
                >
                  Approve
                </button>
                <button
                  disabled={processingRequestId === request._id}
                  className="flex-1 bg-red-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-700 disabled:opacity-50"
                  onClick={() => {
                    const note = prompt("Enter a note for rejection:");
                    if (note !== null) {
                      handleAction(request._id, "reject", note);
                    }
                  }}
                >
                  Reject
                </button>
              </div>
            )}

            {/* Show note for rejected requests */}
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
        ))}
      </div>
    </div>
  );
}

export default NotificationsPage;
