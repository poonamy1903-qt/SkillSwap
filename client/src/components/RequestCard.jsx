import { Link } from "react-router-dom";
import { ArrowLeftRight, Check, CheckCircle2, Clock, Star, X } from "lucide-react";
import { formatDate } from "../utils/format";
import StatusBadge from "./StatusBadge";

export default function RequestCard({
  request,
  currentUserId,
  onAction,
  busyAction,
}) {
  const fromId = request.fromUser?._id || request.fromUser;
  const isSender = fromId?.toString() === currentUserId?.toString();
  const isReceiver = !isSender;
  const otherUser = isSender ? request.toUser : request.fromUser;

  const proposedById = request.completionProposedBy?._id || request.completionProposedBy;
  const hasProposed = Boolean(proposedById);
  const proposedByMe = hasProposed && proposedById.toString() === currentUserId?.toString();

  const isBusy = Boolean(busyAction);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              {isSender ? "Outgoing" : "Incoming"}
            </span>
            <StatusBadge status={request.status} />
            <span className="text-xs text-slate-500">{formatDate(request.createdAt)}</span>
          </div>
          <h3 className="mt-2 text-base font-semibold text-slate-900">
            {isSender ? `To ${otherUser?.name || "User"}` : `From ${otherUser?.name || "User"}`}
          </h3>
          <p className="text-xs text-slate-500">{otherUser?.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
          <span className="font-medium text-emerald-700">
            {isSender ? "You offer:" : "They offer:"} {request.offeredSkill}
          </span>
          <ArrowLeftRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span className="font-medium text-brand-700">
            {isSender ? "You want:" : "They want:"} {request.wantedSkill}
          </span>
        </div>
      </div>

      {request.message && (
        <p className="mt-3 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
          “{request.message}”
        </p>
      )}

      {request.status === "accepted" && hasProposed && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-800">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          {proposedByMe
            ? `You proposed completion. Waiting for ${otherUser?.name || "your partner"} to confirm.`
            : `${otherUser?.name || "Your partner"} marked this exchange ready to complete. Confirm once done!`}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3.5">
        {request.status === "pending" && isReceiver && (
          <>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onAction(request._id, "reject")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              {busyAction === "reject" ? "Rejecting..." : "Reject"}
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onAction(request._id, "accept")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {busyAction === "accept" ? "Accepting..." : "Accept"}
            </button>
          </>
        )}

        {request.status === "pending" && isSender && (
          <span className="text-xs text-slate-500">
            Waiting for {otherUser?.name || "recipient"} to respond
          </span>
        )}

        {request.status === "accepted" && !hasProposed && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onAction(request._id, "propose_complete")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {busyAction === "propose_complete" ? "Proposing..." : "Propose Completion"}
          </button>
        )}

        {request.status === "accepted" && hasProposed && !proposedByMe && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onAction(request._id, "confirm_complete")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {busyAction === "confirm_complete" ? "Confirming..." : "Confirm Completion"}
          </button>
        )}

        {request.status === "completed" && (
          <Link
            to="/reviews"
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            Leave / View Review
          </Link>
        )}
      </div>
    </article>
  );
}
