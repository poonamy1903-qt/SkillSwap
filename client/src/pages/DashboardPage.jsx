import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Handshake,
  Star,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingState from "../components/LoadingState";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

export default function DashboardPage() {
  const { user, reviewSummary, refreshProfile } = useAuth();
  const [matchesCount, setMatchesCount] = useState(0);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [matchesRes, requestsRes] = await Promise.all([
        api.get("/matches"),
        api.get("/requests"),
        refreshProfile(),
      ]);
      setMatchesCount(matchesRes.data.matches?.length || 0);
      setRequests(requestsRes.data.requests || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const acceptedCount = requests.filter((r) => r.status === "accepted").length;
  const completedCount = requests.filter((r) => r.status === "completed").length;
  const recentRequests = requests.slice(0, 5);
  const hasSkills =
    (user?.teachSkills?.length || 0) > 0 || (user?.learnSkills?.length || 0) > 0;

  const stats = [
    {
      label: "Compatible Matches",
      value: matchesCount,
      icon: Compass,
      color: "text-brand-700 bg-brand-50",
      to: "/matches",
    },
    {
      label: "Pending Requests",
      value: pendingCount,
      icon: Clock,
      color: "text-amber-700 bg-amber-50",
      to: "/requests",
    },
    {
      label: "Accepted Exchanges",
      value: acceptedCount,
      icon: Handshake,
      color: "text-sky-700 bg-sky-50",
      to: "/requests",
    },
    {
      label: "Completed Swaps",
      value: completedCount,
      icon: CheckCircle2,
      color: "text-emerald-700 bg-emerald-50",
      to: "/requests",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Hi, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live overview of your matches, exchange requests, and completed swaps.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
          <span className="font-semibold text-slate-900">
            {reviewSummary.totalReviews > 0 ? reviewSummary.averageRating.toFixed(1) : "—"}
          </span>
          <span className="text-slate-500">
            ({reviewSummary.totalReviews}{" "}
            {reviewSummary.totalReviews === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      {!hasSkills && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900">
          <span>
            Add skills you can <strong>teach</strong> and want to <strong>learn</strong> to unlock
            personalized matches.
          </span>
          <Link
            to="/profile"
            className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            Update Profile
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <div className="mt-6">
        <ErrorMessage message={error} onRetry={loadDashboard} />
      </div>

      {loading ? (
        <div className="mt-6">
          <LoadingState label="Loading your dashboard..." />
        </div>
      ) : (
        <>
          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(({ label, value, icon: Icon, color, to }) => (
              <Link
                key={label}
                to={to}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">{label}</span>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
              </Link>
            ))}
          </section>

          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Recent Exchange Activity</h2>
              <Link
                to="/requests"
                className="text-sm font-semibold text-brand-700 hover:underline"
              >
                View all
              </Link>
            </div>

            {recentRequests.length === 0 ? (
              <EmptyState
                icon={Handshake}
                title="No exchange requests yet"
                description="Once you find a compatible learner, send your first skill-exchange request."
                action={
                  <Link
                    to="/matches"
                    className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
                  >
                    Find Matches
                  </Link>
                }
              />
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <ul className="divide-y divide-slate-100">
                  {recentRequests.map((reqItem) => {
                    const isSender =
                      (reqItem.fromUser?._id || reqItem.fromUser)?.toString() ===
                      user?._id?.toString();
                    const otherUser = isSender ? reqItem.toUser : reqItem.fromUser;
                    return (
                      <li
                        key={reqItem._id}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {isSender ? "Sent to" : "Received from"} {otherUser?.name || "User"}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            {reqItem.offeredSkill} ↔ {reqItem.wantedSkill} ·{" "}
                            {formatDate(reqItem.createdAt)}
                          </p>
                        </div>
                        <StatusBadge status={reqItem.status} />
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
