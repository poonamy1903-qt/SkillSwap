import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Compass, Search, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingState from "../components/LoadingState";
import MatchCard from "../components/MatchCard";
import ProfilePreviewModal from "../components/ProfilePreviewModal";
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

  const [localSearch, setLocalSearch] = useState(queryText);
  const [matches, setMatches] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [previewMatch, setPreviewMatch] = useState(null);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setLocalSearch(queryText);
  }, [queryText]);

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

  const queryLower = localSearch.trim().toLowerCase();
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
          <h1 className="text-2xl font-bold tracking-tight text-[#292936]">Discover People</h1>
          <p className="mt-1 text-sm text-[#777782]">
            Compatible peers ranked by normalized teach and learn skills.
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
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#252638] bg-[#252638] text-white"
                    : "border-[#E9E7E2] bg-white text-[#777782] hover:text-[#292936]"
                }`}
              >
                {item.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline search */}
      <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#E9E7E2] bg-white px-3.5 py-2 shadow-[0_1px_2px_rgba(41,41,54,0.04)]">
        <Search className="h-4 w-4 shrink-0 text-[#777782]" aria-hidden="true" />
        <input
          type="search"
          value={localSearch}
          onChange={(e) => {
            setLocalSearch(e.target.value);
            if (!e.target.value.trim() && queryText) setSearchParams({});
          }}
          placeholder="Filter by name or skill (e.g. React, Python, Priya)..."
          aria-label="Filter matches by name or skill"
          className="w-full bg-transparent text-sm text-[#292936] placeholder:text-[#777782]/70 focus:outline-none"
        />
        {localSearch && (
          <button
            type="button"
            onClick={() => {
              setLocalSearch("");
              setSearchParams({});
            }}
            aria-label="Clear search"
            className="rounded-lg p-1 text-[#777782] hover:bg-[#F7F6F2] hover:text-[#292936]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {success && (
        <div
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#DCD5F4] bg-[#E9E5F8] px-4 py-3 text-sm text-[#453B9E]"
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
                  className="rounded-lg bg-[#6257C8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5146B5]"
                >
                  Update My Skills
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setLocalSearch("");
                    setSearchParams({});
                  }}
                  className="rounded-lg border border-[#E9E7E2] bg-white px-4 py-2 text-sm font-semibold text-[#292936] hover:bg-[#F7F6F2]"
                >
                  Reset Filters
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredMatches.map((match, idx) => (
            <MatchCard
              key={match.candidate._id}
              match={match}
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
          }}
        />
      )}
    </div>
  );
}
