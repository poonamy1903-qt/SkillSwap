import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  PencilLine,
  Search,
  Star,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingState from "../components/LoadingState";
import MatchCard from "../components/MatchCard";
import ProfilePreviewModal from "../components/ProfilePreviewModal";
import SendRequestModal from "../components/SendRequestModal";
import SkillTag from "../components/SkillTag";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { formatDate, getInitials } from "../utils/format";

const CATEGORIES = [
  { id: "all", label: "All", keywords: [] },
  {
    id: "dev",
    label: "Development",
    keywords: ["react", "node", "express", "javascript", "typescript", "java", "c++", "next", "tailwind", "docker", "git", "dsa", "data structures"],
  },
  {
    id: "data",
    label: "Data & AI",
    keywords: ["python", "sql", "mongodb", "machine learning", "excel", "data"],
  },
  {
    id: "design",
    label: "Design",
    keywords: ["ui/ux", "figma", "design"],
  },
  {
    id: "productivity",
    label: "Productivity",
    keywords: ["public speaking", "excel", "communication"],
  },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export default function DashboardPage() {
  const { user, reviewSummary, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState([]);
  const [category, setCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [previewMatch, setPreviewMatch] = useState(null);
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

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/matches?q=${encodeURIComponent(trimmed)}` : "/matches");
  };

  const activeCategory = CATEGORIES.find((c) => c.id === category);
  const filteredMatches =
    category === "all"
      ? matches
      : matches.filter((m) => {
          const allSkills = [
            ...(m.candidate.teachSkills || []),
            ...(m.candidate.learnSkills || []),
          ].map((s) => s.toLowerCase());
          return activeCategory.keywords.some((kw) =>
            allSkills.some((skill) => skill.includes(kw))
          );
        });

  const recommendedMatches = filteredMatches.slice(0, 3);
  const ongoingExchanges = requests
    .filter((r) => r.status === "pending" || r.status === "accepted")
    .slice(0, 3);
  const recentActivity = requests.slice(0, 4);
  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8">
      {success && (
        <div
          className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#DCD5F4] bg-[#E9E5F8] px-4 py-3 text-sm text-[#453B9E]"
          role="status"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{success}</span>
          </div>
          <Link to="/requests" className="text-xs font-semibold underline">
            View Exchanges
          </Link>
        </div>
      )}

      <div className="mb-5">
        <ErrorMessage message={error} onRetry={loadDashboard} />
      </div>

      <div className="grid gap-7 lg:grid-cols-12">
        {/* Left Main Editorial Column */}
        <div className="space-y-7 lg:col-span-8">
          {/* Greeting + Large Search + Category Pills */}
          <section>
            <h1 className="text-3xl font-bold tracking-tight text-[#292936] sm:text-[32px]">
              {getGreeting()},{" "}
              <span className="text-[#6257C8]">{firstName}!</span>
            </h1>
            <p className="mt-1 text-sm text-[#777782]">
              Find peers, exchange skills and grow together.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-5 flex items-center gap-2 rounded-xl border border-[#E9E7E2] bg-white p-1.5 shadow-[0_1px_2px_rgba(41,41,54,0.04)]"
            >
              <div className="flex flex-1 items-center gap-2.5 pl-3">
                <Search className="h-4 w-4 shrink-0 text-[#777782]" aria-hidden="true" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="What would you like to learn or teach? (e.g. React, Python, Figma)"
                  aria-label="Search skills or people"
                  className="w-full bg-transparent py-1.5 text-sm text-[#292936] placeholder:text-[#777782]/70 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#6257C8] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#5146B5]"
              >
                Search
              </button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Skill categories">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-[#252638] bg-[#252638] text-white"
                        : "border-[#E9E7E2] bg-white text-[#777782] hover:border-[#6257C8]/40 hover:text-[#292936]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </section>

          {loading ? (
            <LoadingState label="Loading your skill network..." />
          ) : (
            <>
              {/* Recommended Skill Partners */}
              <section>
                <div className="mb-3.5 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#292936]">
                    Recommended Skill Partners
                  </h2>
                  <Link
                    to="/matches"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6257C8] hover:underline"
                  >
                    View All
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {recommendedMatches.length === 0 ? (
                  <EmptyState
                    icon={Compass}
                    title={
                      matches.length === 0
                        ? "No compatible matches yet"
                        : `No matches in ${activeCategory?.label}`
                    }
                    description={
                      matches.length === 0
                        ? "Add skills you can teach and want to learn in My Skills to see compatible peers."
                        : "Try switching back to All categories or search all people."
                    }
                    action={
                      matches.length === 0 ? (
                        <Link
                          to="/profile"
                          className="rounded-lg bg-[#6257C8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5146B5]"
                        >
                          Add My Skills
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setCategory("all")}
                          className="rounded-lg border border-[#E9E7E2] bg-white px-4 py-2 text-xs font-semibold text-[#292936]"
                        >
                          Show All
                        </button>
                      )
                    }
                  />
                ) : (
                  <div className="grid gap-4 md:grid-cols-3">
                    {recommendedMatches.map((match, idx) => (
                      <MatchCard
                        key={match.candidate._id}
                        match={match}
                        compact
                        accentIndex={idx}
                        onSendRequest={(selected) => {
                          setSuccess("");
                          setSelectedMatch(selected);
                        }}
                        onViewProfile={(selected) => setPreviewMatch(selected)}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* My Ongoing Exchanges */}
              <section>
                <div className="mb-3.5 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#292936]">My Ongoing Exchanges</h2>
                  <Link
                    to="/requests"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6257C8] hover:underline"
                  >
                    View All
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {ongoingExchanges.length === 0 ? (
                  <div className="rounded-xl border border-[#E9E7E2] bg-white p-6 text-center">
                    <p className="text-sm font-medium text-[#292936]">No active exchanges right now</p>
                    <p className="mt-1 text-xs text-[#777782]">
                      Send a request to a compatible peer above to start learning together.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E9E7E2] overflow-hidden rounded-xl border border-[#E9E7E2] bg-white shadow-[0_1px_2px_rgba(41,41,54,0.04)]">
                    {ongoingExchanges.map((reqItem) => {
                      const isSender =
                        (reqItem.fromUser?._id || reqItem.fromUser)?.toString() ===
                        user?._id?.toString();
                      const partner = isSender ? reqItem.toUser : reqItem.fromUser;
                      return (
                        <div
                          key={reqItem._id}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D3E3EE] bg-[#EAF2F8] text-xs font-bold text-[#2B5978]">
                              {getInitials(partner?.name)}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-[#292936]">
                                {partner?.name || "Peer"}
                              </p>
                              <p className="text-xs text-[#777782]">
                                {isSender ? "You teach" : "They teach"}:{" "}
                                <strong className="font-medium text-[#292936]">
                                  {reqItem.offeredSkill}
                                </strong>{" "}
                                · {isSender ? "You learn" : "They learn"}:{" "}
                                <strong className="font-medium text-[#292936]">
                                  {reqItem.wantedSkill}
                                </strong>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <StatusBadge status={reqItem.status} />
                            <Link
                              to="/requests"
                              className="rounded-lg border border-[#E9E7E2] bg-[#F7F6F2] px-3 py-1.5 text-xs font-semibold text-[#292936] transition hover:bg-[#E9E5F8] hover:text-[#4E44AE]"
                            >
                              Manage
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>

        {/* Right Profile & Activity Rail */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Profile Summary Card */}
          <div className="rounded-xl border border-[#E9E7E2] bg-white p-5 shadow-[0_1px_2px_rgba(41,41,54,0.04)]">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#DCD5F4] bg-[#E9E5F8] text-sm font-bold text-[#6257C8]">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold text-[#292936]">{user?.name}</h2>
                <p className="truncate text-xs text-[#777782]">
                  {user?.bio || "Student learner & peer mentor"}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-[#777782]">
              <Star className="h-3.5 w-3.5 fill-[#F2D98D] text-[#D4A72C]" aria-hidden="true" />
              <span>
                {reviewSummary.totalReviews > 0
                  ? `${reviewSummary.averageRating.toFixed(1)} average (${reviewSummary.totalReviews} reviews)`
                  : "No reviews yet"}
              </span>
            </div>

            <Link
              to="/profile"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E9E7E2] bg-[#F7F6F2] px-3.5 py-2 text-xs font-semibold text-[#292936] transition hover:bg-[#E9E5F8] hover:text-[#4E44AE]"
            >
              <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Profile
            </Link>

            <div className="my-4 border-t border-[#E9E7E2]" />

            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#292936]">My Skills</h3>
              <Link to="/profile" className="text-xs font-semibold text-[#6257C8] hover:underline">
                Edit
              </Link>
            </div>

            <div className="mt-3 space-y-3">
              <div>
                <p className="text-xs font-medium text-[#777782]">Teaching</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {user?.teachSkills?.length ? (
                    user.teachSkills.map((skill) => (
                      <SkillTag key={`my-t-${skill}`} label={skill} variant="teach" />
                    ))
                  ) : (
                    <span className="text-xs text-[#777782]">None added yet</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#777782]">Learning</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {user?.learnSkills?.length ? (
                    user.learnSkills.map((skill) => (
                      <SkillTag key={`my-l-${skill}`} label={skill} variant="learn" />
                    ))
                  ) : (
                    <span className="text-xs text-[#777782]">None added yet</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity Card */}
          <div className="rounded-xl border border-[#E9E7E2] bg-white p-5 shadow-[0_1px_2px_rgba(41,41,54,0.04)]">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#292936]">
                <Clock className="h-4 w-4 text-[#777782]" aria-hidden="true" />
                Recent Activity
              </h2>
              <Link to="/requests" className="text-xs font-semibold text-[#6257C8] hover:underline">
                See all
              </Link>
            </div>

            {recentActivity.length === 0 ? (
              <p className="mt-4 text-xs text-[#777782]">
                No exchange activity yet. Send your first request to get started.
              </p>
            ) : (
              <ul className="mt-4 space-y-3.5">
                {recentActivity.map((item) => {
                  const isSender =
                    (item.fromUser?._id || item.fromUser)?.toString() ===
                    user?._id?.toString();
                  const partner = isSender ? item.toUser : item.fromUser;
                  const iconStyle =
                    item.status === "completed"
                      ? "bg-[#E9E5F8] text-[#4E44AE]"
                      : item.status === "accepted"
                        ? "bg-[#EAF2F8] text-[#2B5978]"
                        : item.status === "rejected"
                          ? "bg-[#FDF0EC] text-[#A84D3A]"
                          : "bg-[#FCF5DF] text-[#7A5E14]";

                  return (
                    <li
                      key={item._id}
                      className="flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${iconStyle}`}
                        >
                          <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <p className="text-[#777782]">
                          <strong className="font-semibold text-[#292936]">
                            {partner?.name?.split(" ")[0] || "Peer"}
                          </strong>{" "}
                          · {item.offeredSkill} ↔ {item.wantedSkill}{" "}
                          <span className="capitalize">({item.status})</span>
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[#777782]">
                        {formatDate(item.createdAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>

      {previewMatch && (
        <ProfilePreviewModal
          match={previewMatch}
          onClose={() => setPreviewMatch(null)}
          onSendRequest={(selected) => {
            setSuccess("");
            setSelectedMatch(selected);
          }}
        />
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
