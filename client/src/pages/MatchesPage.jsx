import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Compass, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingState from "../components/LoadingState";
import MatchCard from "../components/MatchCard";
import SendRequestModal from "../components/SendRequestModal";
import { useAuth } from "../context/AuthContext";

const FILTERS = [
  { id: "all", label: "All Matches" },
  { id: "perfect", label: "Perfect" },
  { id: "partial", label: "Partial" },
];

export default function MatchesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryText = (searchParams.get("q") || "").trim();

  const [matches, setMatches] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [success, setSuccess] = useState("");

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/matches");
      setMatches(data.matches || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load matches."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const queryLower = queryText.toLowerCase();
  const searchedMatches = queryLower
    ? matches.filter((m) => {
        const nameMatch = m.candidate.name?.toLowerCase().includes(queryLower);
        const skillMatch = [
          ...(m.candidate.teachSkills || []),
          ...(m.candidate.learnSkills || []),
        ].some((s) => s.toLowerCase().includes(queryLower));
        return nameMatch || skillMatch;
      })
    : matches;

  const filteredMatches =
    filter === "all"
      ? searchedMatches
      : searchedMatches.filter((m) => m.type === filter);

  const perfectCount = searchedMatches.filter((m) => m.type === "perfect").length;
  const partialCount = searchedMatches.filter((m) => m.type === "partial").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Find Matches</h1>
          <p className="mt-1 text-sm text-slate-600">
            Calculated on the server from normalized teach and learn skills.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter matches">
          {FILTERS.map((item) => {
            const count =
              item.id === "all"
                ? searchedMatches.length
                : item.id === "perfect"
                  ? perfectCount
                  : partialCount;
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#272765] bg-[#272765] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {queryText && (
        <div className="mt-4 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800">
            Search: “{queryText}”
            <button
              type="button"
              onClick={() => setSearchParams({})}
              aria-label="Clear search filter"
              className="rounded-full p-0.5 hover:bg-indigo-100"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        </div>
      )}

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
        <ErrorMessage message={error} onRetry={loadMatches} />
      </div>

      {loading ? (
        <div className="mt-6">
          <LoadingState label="Finding compatible peers..." />
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Compass}
            title={
              matches.length === 0
                ? "No compatible matches found yet"
                : "No matches found for this filter"
            }
            description={
              matches.length === 0
                ? "Add more skills you can teach and want to learn in My Skills."
                : "Try clearing your search or switching back to All Matches."
            }
            action={
              matches.length === 0 ? (
                <Link
                  to="/profile"
                  className="rounded-xl bg-[#272765] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1e1e52]"
                >
                  Update My Skills
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setSearchParams({});
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Reset Filters
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredMatches.map((match) => (
            <MatchCard
              key={match.candidate._id}
              match={match}
              onSendRequest={(selected) => {
                setSuccess("");
                setSelectedMatch(selected);
              }}
            />
          ))}
        </div>
      )}

      {selectedMatch && (
        <SendRequestModal
          match={selectedMatch}
          currentUser={user}
          onClose={() => setSelectedMatch(null)}
          onSent={(candidateName) => {
            setSelectedMatch(null);
            setSuccess(`Exchange request sent to ${candidateName}.`);
          }}
        />
      )}
    </div>
  );
}
