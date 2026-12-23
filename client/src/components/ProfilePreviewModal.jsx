import { useEffect } from "react";
import { Send, X } from "lucide-react";
import { getInitials } from "../utils/format";
import MatchBadge from "./MatchBadge";
import RatingStars from "./RatingStars";
import SkillTag from "./SkillTag";

export default function ProfilePreviewModal({ match, onClose, onSendRequest }) {
  const candidate = match?.candidate;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!match || !candidate) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#252638]/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-preview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E9E7E2] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#DCD5F4] bg-[#E9E5F8] text-sm font-bold text-[#6257C8]">
              {getInitials(candidate.name)}
            </div>
            <div>
              <h2 id="profile-preview-title" className="text-lg font-bold text-[#292936]">
                {candidate.name}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <RatingStars
                  value={match.averageRating || 0}
                  count={match.totalReviews || 0}
                  showValue
                />
                <MatchBadge type={match.type} direction={match.direction} />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile preview"
            className="rounded-lg p-1.5 text-[#777782] transition hover:bg-[#F7F6F2] hover:text-[#292936]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#777782]">
          {candidate.bio || "Peer learner open to structured skill exchanges."}
        </p>

        <div className="mt-5 space-y-4 rounded-xl border border-[#E9E7E2] bg-[#F7F6F2] p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#777782]">
              Skills Offered (Teaches)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {candidate.teachSkills?.length ? (
                candidate.teachSkills.map((skill) => (
                  <SkillTag key={`pt-${skill}`} label={skill} variant="teach" />
                ))
              ) : (
                <span className="text-xs text-[#777782]">None listed</span>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#777782]">
              Skills Wanted (Learns)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {candidate.learnSkills?.length ? (
                candidate.learnSkills.map((skill) => (
                  <SkillTag key={`pl-${skill}`} label={skill} variant="learn" />
                ))
              ) : (
                <span className="text-xs text-[#777782]">None listed</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E9E7E2] bg-white px-4 py-2 text-sm font-medium text-[#292936] hover:bg-[#F7F6F2]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSendRequest(match);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#6257C8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5146B5]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Send Request
          </button>
        </div>
      </div>
    </div>
  );
}
