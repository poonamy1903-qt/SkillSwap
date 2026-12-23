import { Send } from "lucide-react";
import { getInitials } from "../utils/format";
import MatchBadge from "./MatchBadge";
import RatingStars from "./RatingStars";
import SkillTag from "./SkillTag";

const CARD_ACCENTS = [
  {
    topBar: "bg-[#E58B78]",
    avatarBg: "bg-[#FDF0EC] text-[#A84D3A] border-[#F6D5CC]",
  },
  {
    topBar: "bg-[#6257C8]",
    avatarBg: "bg-[#E9E5F8] text-[#4E44AE] border-[#DCD5F4]",
  },
  {
    topBar: "bg-[#A9C7DD]",
    avatarBg: "bg-[#EAF2F8] text-[#2B5978] border-[#D3E3EE]",
  },
  {
    topBar: "bg-[#F2D98D]",
    avatarBg: "bg-[#FCF5DF] text-[#7A5E14] border-[#F2D98D]",
  },
];

export default function MatchCard({
  match,
  onSendRequest,
  onViewProfile,
  compact = false,
  accentIndex = 0,
}) {
  const {
    candidate,
    type,
    direction,
    aCanTeachB = [],
    bCanTeachA = [],
    averageRating = 0,
    totalReviews = 0,
  } = match;

  const accent = CARD_ACCENTS[accentIndex % CARD_ACCENTS.length];
  const teachList = (candidate.teachSkills || []).slice(0, compact ? 2 : 5);
  const learnList = (candidate.learnSkills || []).slice(0, compact ? 2 : 5);

  return (
    <article className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-[#E9E7E2] bg-white p-4 shadow-[0_1px_2px_rgba(41,41,54,0.04)] transition hover:border-[#6257C8]/40 hover:shadow-sm">
      <div className={`absolute inset-x-0 top-0 h-1 ${accent.topBar}`} aria-hidden="true" />

      <div className="min-w-0 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${accent.avatarBg}`}
          >
            {getInitials(candidate.name)}
          </div>
          <MatchBadge type={type} direction={direction} />
        </div>

        <div className="mt-2.5 min-w-0">
          <h3 className="truncate text-sm font-bold text-[#292936]">{candidate.name}</h3>
          <div className="mt-0.5">
            <RatingStars value={averageRating} count={totalReviews} showValue />
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#777782]">
          {candidate.bio || "Student open to peer skill exchange."}
        </p>

        {compact ? (
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#777782]">Teaches:</span>
              {teachList.map((skill) => (
                <SkillTag key={`t-${skill}`} label={skill} variant="teach" />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#777782]">Learns:</span>
              {learnList.map((skill) => (
                <SkillTag key={`l-${skill}`} label={skill} variant="learn" />
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-3.5 space-y-2.5 rounded-xl border border-[#E9E7E2] bg-[#F7F6F2] p-3">
            {aCanTeachB.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4E44AE]">
                  You can teach them
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {aCanTeachB.map((skill) => (
                    <SkillTag key={`ab-${skill}`} label={skill} variant="teach" />
                  ))}
                </div>
              </div>
            )}

            {bCanTeachA.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A84D3A]">
                  They can teach you
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {bCanTeachA.map((skill) => (
                    <SkillTag key={`ba-${skill}`} label={skill} variant="learn" />
                  ))}
                </div>
              </div>
            )}

            {type === "partial" && (
              <p className="text-[11px] text-[#777782]">
                {direction === "you_teach"
                  ? "One-way match: they want a skill you teach."
                  : "One-way match: they teach a skill you want."}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-[#E9E7E2] pt-3">
        <button
          type="button"
          onClick={() => onSendRequest(match)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#6257C8] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#5146B5]"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send Request
        </button>
        {onViewProfile && (
          <button
            type="button"
            onClick={() => onViewProfile(match)}
            className="rounded-lg border border-[#E9E7E2] bg-white px-3 py-2 text-xs font-semibold text-[#292936] transition hover:bg-[#F7F6F2]"
          >
            View Profile
          </button>
        )}
      </div>
    </article>
  );
}
