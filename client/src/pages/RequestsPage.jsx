import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Inbox } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingState from "../components/LoadingState";
import RequestCard from "../components/RequestCard";
import { useAuth } from "../context/AuthContext";

const TYPE_TABS = [
  { id: "all", label: "All" },
  { id: "incoming", label: "Incoming" },
  { id: "outgoing", label: "Outgoing" },
];

const STATUS_FILTERS = ["all", "pending", "accepted", "completed", "rejected"];

const ACTION_MESSAGES = {
  accept: "Request accepted. Coordinate your exchange and propose completion once finished.",
  reject: "Request rejected.",
  propose_complete: "Completion proposed. Waiting for your partner to confirm.",
  confirm_complete: "Exchange marked completed! Both participants can now leave a review.",
};

export default function RequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyState, setBusyState] = useState({});

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (typeFilter !== "all") params.type = typeFilter;
      if (statusFilter !== "all") params.status = statusFilter;
      const { data } = await api.get("/requests", { params });
      setRequests(data.requests || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load exchange requests."));
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleAction = async (requestId, action) => {
    if (action === "reject" && !window.confirm("Are you sure you want to reject this request?")) {
      return;
    }

    setError("");
    setSuccess("");
    setBusyState((prev) => ({ ...prev, [requestId]: action }));

    try {
      const { data } = await api.patch(`/requests/${requestId}`, { action });
      setRequests((prev) =>
        prev.map((item) => (item._id === requestId ? data.request : item))
      );
      setSuccess(ACTION_MESSAGES[action] || "Request updated.");
    } catch (err) {
      setError(getErrorMessage(err, "Could not update request."));
    } finally {
      setBusyState((prev) => {
        const next = { ...prev };
        delete next[requestId];
        return next;
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#292936]">My Exchanges</h1>
        <p className="mt-1 text-sm text-[#777782]">
          Manage incoming and outgoing requests through the mutual completion workflow.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#E9E7E2] bg-white p-1">
          {TYPE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                typeFilter === tab.id
                  ? "bg-[#6257C8] text-white"
                  : "text-[#777782] hover:text-[#292936]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full border px-3 py-1 text-xs font-medium capitalize transition ${
                statusFilter === status
                  ? "border-[#252638] bg-[#252638] text-white"
                  : "border-[#E9E7E2] bg-white text-[#777782] hover:text-[#292936]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {success && (
        <div
          className="mt-5 flex items-center gap-2 rounded-xl border border-[#DCD5F4] bg-[#E9E5F8] px-4 py-3 text-sm text-[#453B9E]"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      <div className="mt-5">
        <ErrorMessage message={error} onRetry={loadRequests} />
      </div>

      {loading ? (
        <div className="mt-6">
          <LoadingState label="Loading exchanges..." />
        </div>
      ) : requests.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Inbox}
            title="No requests match your filters"
            description="Send a request to a compatible peer from Discover People or clear your filters."
            action={
              <Link
                to="/matches"
                className="rounded-lg bg-[#6257C8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5146B5]"
              >
                Discover People
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((reqItem) => (
            <RequestCard
              key={reqItem._id}
              request={reqItem}
              currentUserId={user?._id}
              onAction={handleAction}
              busyAction={busyState[reqItem._id]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
