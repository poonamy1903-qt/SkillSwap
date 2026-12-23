import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import ErrorMessage from "./ErrorMessage";
import MatchBadge from "./MatchBadge";

export default function SendRequestModal({ match, currentUser, onClose, onSent }) {
  const candidate = match?.candidate;
  const senderTeach = currentUser?.teachSkills || [];
  const receiverTeach = candidate?.teachSkills || [];

  const [offeredSkill, setOfferedSkill] = useState(
    match?.aCanTeachB?.[0] || senderTeach[0] || ""
  );
  const [wantedSkill, setWantedSkill] = useState(
    match?.bCanTeachA?.[0] || receiverTeach[0] || ""
  );
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const missingSenderSkills = senderTeach.length === 0;
  const missingReceiverSkills = receiverTeach.length === 0;
  const cannotSubmit = missingSenderSkills || missingReceiverSkills || submitting;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!offeredSkill || !wantedSkill) {
      setError("Please select both an offered skill and a wanted skill.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/requests", {
        toUser: candidate._id,
        offeredSkill,
        wantedSkill,
        message: message.trim(),
      });
      onSent(candidate.name);
    } catch (err) {
      setError(getErrorMessage(err, "Could not send request."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-request-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="send-request-title" className="text-lg font-bold text-slate-900">
              Request Swap with {candidate?.name}
            </h2>
            <div className="mt-1.5">
              <MatchBadge type={match.type} direction={match.direction} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <ErrorMessage message={error} />

          {missingSenderSkills && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              You need at least one skill you can teach before sending a request.{" "}
              <Link to="/profile" onClick={onClose} className="font-semibold underline">
                Add skills in My Profile
              </Link>
              .
            </div>
          )}

          {missingReceiverSkills && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              {candidate?.name} hasn&apos;t listed any skills they can teach yet, so a structured
              swap request can&apos;t be sent right now.
            </div>
          )}

          <div>
            <label
              htmlFor="offered-skill"
              className="block text-sm font-medium text-slate-700"
            >
              Skill you offer to teach
            </label>
            <select
              id="offered-skill"
              value={offeredSkill}
              onChange={(e) => setOfferedSkill(e.target.value)}
              disabled={missingSenderSkills}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:bg-slate-100"
            >
              {senderTeach.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="wanted-skill"
              className="block text-sm font-medium text-slate-700"
            >
              Skill you want {candidate?.name} to teach
            </label>
            <select
              id="wanted-skill"
              value={wantedSkill}
              onChange={(e) => setWantedSkill(e.target.value)}
              disabled={missingReceiverSkills}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:bg-slate-100"
            >
              {receiverTeach.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="request-message"
              className="block text-sm font-medium text-slate-700"
            >
              Message <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="request-message"
              rows={3}
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Suggest your availability or what you hope to learn..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <p className="mt-1 text-right text-xs text-slate-400">{message.length}/500</p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={cannotSubmit}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Sending..." : "Send Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
