import { Send } from "lucide-react";
import { getInitials } from "../utils/format";
import MatchBadge from "./MatchBadge";
import RatingStars from "./RatingStars";
import SkillTag from "./SkillTag";

export default function MatchCard({ match, onSendRequest, compact = false }) {
  const {
    candidate,
    type,
    direction,
    aCanTeachB = [],
    bCanTeachA = [],
    averageRating = 0,
    totalReviews = 0,
  } = match;

  const teachList = (candidate.teachSkills || []).slice(0, compact ? 2 : 6);
  const learnList = (candidate.learnSkills || []).slice(0, compact ? 2 : 6);

  return (
    <article className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
            {getInitials(candidate.name)}
          </div>
          <MatchBadge type={type} direction={direction} />
        </div>

        <div className="mt-2.5 min-w-0">
          <h3 className="truncate text-sm font-bold text-slate-900">{candidate.name}</h3>
          <div className="mt-0.5">
            <RatingStars value={averageRating} count={totalReviews} showValue />
          </div>
        </div>

        {candidate.bio && (
          <p className="mt-2.5 line-clamp-2 text-xs text-slate-500">{candidate.bio}</p>
        )}

        {compact ? (
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium text-slate-500">Teaches:</span>
              {teachList.map((skill) => (
                <SkillTag key={`t-${skill}`} label={skill} variant="teach" />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium text-slate-500">Learns:</span>
              {learnList.map((skill) => (
                <SkillTag key={`l-${skill}`} label={skill} variant="learn" />
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-3.5">
            {aCanTeachB.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                  You can teach them
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {aCanTeachB.map((skill) => (
                    <SkillTag key={`ab-${skill}`} label={skill} variant="teach" />
                  ))}
                </div>
              </div>
            )}

            {bCanTeachA.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
                  They can teach you
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {bCanTeachA.map((skill) => (
                    <SkillTag key={`ba-${skill}`} label={skill} variant="learn" />
                  ))}
                </div>
              </div>
            )}

            {type === "partial" && (
              <p className="text-xs text-slate-500">
                {direction === "you_teach"
                  ? "One-way match: they want a skill you teach, with no automatic reverse match yet."
                  : "One-way match: they teach a skill you want, with no automatic reverse match yet."}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        {!compact && (
          <span className="text-xs text-slate-500">
            {type === "perfect" ? "Reciprocal swap" : "One-way match"}
          </span>
        )}
        <button
          type="button"
          onClick={() => onSendRequest(match)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#272765] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1e1e52] ${
            compact ? "w-full" : ""
          }`}
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send Request
        </button>
      </div>
    </article>
  );
}
