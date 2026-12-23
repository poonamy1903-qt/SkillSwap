import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  PencilLine,
  Star,
  Target,
  Users,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingState from "../components/LoadingState";
import MatchCard from "../components/MatchCard";
import SendRequestModal from "../components/SendRequestModal";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

export default function DashboardPage() {
  const { user, reviewSummary, refreshProfile } = useAuth();
  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [success, setSuccess] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [matchesRes, requestsRes] = await Promise.all([
        api.get("/matches"),
        api.get("/requests"),
        refreshProfile(),
      ]);
      setMatches(matchesRes.data.matches || []);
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

  const firstName = user?.name?.split(" ")[0] || "there";
  const activeRequestsCount = requests.filter(
    (r) => r.status === "pending" || r.status === "accepted"
  ).length;
  const completedCount = requests.filter((r) => r.status === "completed").length;
  const teachCount = user?.teachSkills?.length || 0;
  const learnCount = user?.learnSkills?.length || 0;

  const milestones = [
    { label: "Add teaching skills", done: teachCount > 0 },
    { label: "Add learning skills", done: learnCount > 0 },
    { label: "Complete 1 exchange", done: completedCount > 0 },
    { label: "Receive 1 review", done: reviewSummary.totalReviews > 0 },
  ];
  const completedMilestones = milestones.filter((m) => m.done).length;
  const progressPercent = Math.round((completedMilestones / milestones.length) * 100);
  const circumference = 2 * Math.PI * 36;
  const strokeOffset = circumference - (progressPercent / 100) * circumference;

  const topMatches = matches.slice(0, 3);
  const recentRequests = requests.slice(0, 4);

  const statCards = [
    {
      label: "Skill Matches",
      value: matches.length,
      icon: Users,
      badgeBg: "bg-indigo-50 text-indigo-600",
      to: "/matches",
    },
    {
      label: "Active Requests",
      value: activeRequestsCount,
      icon: ArrowLeftRight,
      badgeBg: "bg-emerald-50 text-emerald-600",
      to: "/requests",
    },
    {
      label: "Skills Offered",
      value: teachCount,
      icon: GraduationCap,
      badgeBg: "bg-amber-50 text-amber-600",
      to: "/profile",
    },
    {
      label: "Skills to Learn",
      value: learnCount,
      icon: Bookmark,
      badgeBg: "bg-rose-50 text-rose-600",
      to: "/profile",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8">
      {/* Top Welcome + Banner Row */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Hi {firstName}! 👋
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Ready to learn, teach and swap skills today?
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/matches"
              className="inline-flex items-center gap-2 rounded-xl bg-[#272765] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1e1e52]"
            >
              Find a Skill Partner
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
            >
              <PencilLine className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Update My Skills
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-violet-50 to-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <div className="max-w-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 shadow-sm">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                {reviewSummary.totalReviews > 0
                  ? `${reviewSummary.averageRating.toFixed(1)} rating (${reviewSummary.totalReviews} reviews)`
                  : "Option B · Structured Swap"}
              </span>
              <h2 className="mt-2.5 text-xl font-bold text-slate-900">SkillSwap</h2>
              <p className="mt-1 text-sm text-slate-600">
                A peer-to-peer platform to exchange skills, build knowledge and grow together.
              </p>
            </div>
            <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md sm:flex">
              <ArrowLeftRight className="h-10 w-10" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {success && (
        <div
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="status"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{success}</span>
          </div>
          <Link to="/requests" className="text-xs font-semibold underline">
            View Requests
          </Link>
        </div>
      )}

      <div className="mt-5">
        <ErrorMessage message={error} onRetry={loadDashboard} />
      </div>

      {loading ? (
        <div className="mt-6">
          <LoadingState label="Loading your dashboard..." />
        </div>
      ) : (
        <>
          {/* 4 Real Stat Cards */}
          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map(({ label, value, icon: Icon, badgeBg, to }) => (
              <Link
                key={label}
                to={to}
                className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow"
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${badgeBg}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                    {value}
                  </p>
                  <p className="text-xs font-medium text-slate-500">{label}</p>
                </div>
              </Link>
            ))}
          </section>

          {/* Main 2-Column Content */}
          <section className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Recommended Matches */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-8">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Recommended Matches for You
                </h2>
                <Link
                  to="/matches"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
                >
                  View All
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {topMatches.length === 0 ? (
                <EmptyState
                  icon={Compass}
                  title="No compatible matches yet"
                  description="Add skills you can teach and want to learn in My Skills to unlock matches."
                  action={
                    <Link
                      to="/profile"
                      className="rounded-xl bg-[#272765] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e1e52]"
                    >
                      Add My Skills
                    </Link>
                  }
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {topMatches.map((match) => (
                    <MatchCard
                      key={match.candidate._id}
                      match={match}
                      compact
                      onSendRequest={(selected) => {
                        setSuccess("");
                        setSelectedMatch(selected);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right: My Progress + Recent Activity */}
            <div className="space-y-6 lg:col-span-4">
              {/* My Progress */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">My Progress</h2>
                <div className="mt-4 flex items-center gap-4">
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                    <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88">
                      <circle
                        cx="44"
                        cy="44"
                        r="36"
                        stroke="#eef2ff"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="44"
                        cy="44"
                        r="36"
                        stroke="#5b4fe9"
                        strokeWidth="8"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeOffset}
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-lg font-extrabold text-slate-900">
                        {progressPercent}%
                      </span>
                      <p className="text-[9px] font-medium text-slate-400">Goals</p>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs">
                    {milestones.map((item) => (
                      <li key={item.label} className="flex items-center gap-2 text-slate-700">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded ${
                            item.done
                              ? "bg-indigo-600 text-white"
                              : "border border-slate-300 bg-white"
                          }`}
                        >
                          {item.done && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                        </span>
                        <span className={item.done ? "font-medium text-slate-900" : "text-slate-500"}>
                          {item.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                    <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    Recent Activity
                  </h2>
                  <Link
                    to="/requests"
                    className="text-xs font-semibold text-indigo-700 hover:underline"
                  >
                    See all
                  </Link>
                </div>

                {recentRequests.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No exchange activity yet. Send a request to get started!
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {recentRequests.map((item) => {
                      const isSender =
                        (item.fromUser?._id || item.fromUser)?.toString() ===
                        user?._id?.toString();
                      const partner = isSender ? item.toUser : item.fromUser;
                      const dotColor =
                        item.status === "completed"
                          ? "bg-emerald-100 text-emerald-700"
                          : item.status === "accepted"
                            ? "bg-sky-100 text-sky-700"
                            : item.status === "rejected"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-indigo-100 text-indigo-700";

                      return (
                        <li
                          key={item._id}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${dotColor}`}
                            >
                              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <p className="truncate text-slate-700">
                              <strong className="font-semibold text-slate-900">
                                {partner?.name?.split(" ")[0] || "Peer"}
                              </strong>{" "}
                              · {item.offeredSkill} ↔ {item.wantedSkill}
                            </p>
                          </div>
                          <span className="shrink-0 capitalize text-slate-400">
                            {formatDate(item.createdAt)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Bottom CTA Banner */}
          <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50 px-6 py-5 shadow-sm">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                <Target className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Turn Your Skills into Opportunities
                </h3>
                <p className="text-xs text-slate-600">
                  Exchange knowledge, complete mutual swaps, and build verified peer reviews.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                How it Works
              </Link>
              <Link
                to="/matches"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#272765] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1e1e52]"
              >
                Explore Matches
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </>
      )}

      {selectedMatch && (
        <SendRequestModal
          match={selectedMatch}
          currentUser={user}
          onClose={() => setSelectedMatch(null)}
          onSent={(candidateName) => {
            setSelectedMatch(null);
            setSuccess(`Exchange request sent to ${candidateName}.`);
            loadDashboard();
          }}
        />
      )}
    </div>
  );
}
