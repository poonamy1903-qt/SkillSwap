import { ArrowLeftRight, ArrowRight } from "lucide-react";

export default function MatchBadge({ type, direction }) {
  if (type === "perfect") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
        <ArrowLeftRight className="h-3 w-3 shrink-0" aria-hidden="true" />
        Perfect Match
      </span>
    );
  }

  const label =
    direction === "you_teach"
      ? "Partial · You teach"
      : direction === "they_teach"
        ? "Partial · They teach"
        : "Partial Match";

  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
      <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
