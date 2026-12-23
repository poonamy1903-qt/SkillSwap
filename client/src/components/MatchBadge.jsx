import { ArrowLeftRight, ArrowRight } from "lucide-react";

export default function MatchBadge({ type, direction }) {
  if (type === "perfect") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#DCD5F4] bg-[#E9E5F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#4E44AE]">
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
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#F2D98D] bg-[#FCF5DF] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5E14]">
      <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
