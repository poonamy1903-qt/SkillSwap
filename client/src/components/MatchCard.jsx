import { Send } from "lucide-react";
import { getInitials } from "../utils/format";
import MatchBadge from "./MatchBadge";
import RatingStars from "./RatingStars";
import SkillTag from "./SkillTag";

export default function MatchCard({ match, onSendRequest }) {
  const {
    candidate,
    type,
    direction,
    aCanTeachB = [],
    bCanTeachA = [],
    averageRating = 0,
    totalReviews = 0,
  } = match;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {getInitials(candidate.name)}
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">{candidate.name}</h3>
              <RatingStars value={averageRating} count={totalReviews} showValue />
            </div>
          </div>
          <MatchBadge type={type} direction={direction} />
        </div>

        {candidate.bio && (
          <p className="mt-3 line-clamp-2 text-sm text-slate-600">{candidate.bio}</p>
        )}

        <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-3.5">
          {aCanTeachB.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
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
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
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

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          <span>
            Teaches:{" "}
            <strong className="font-medium text-slate-700">
              {candidate.teachSkills?.length ? candidate.teachSkills.join(", ") : "None listed"}
            </strong>
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500">
          {type === "perfect" ? "Reciprocal swap available" : "One-way compatibility"}
        </span>
        <button
          type="button"
          onClick={() => onSendRequest(match)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send Request
        </button>
      </div>
    </article>
  );
}
