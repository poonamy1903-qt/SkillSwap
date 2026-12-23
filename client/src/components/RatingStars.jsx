import { Star } from "lucide-react";

export default function RatingStars({
  value = 0,
  onChange,
  size = "sm",
  showValue = false,
  count,
}) {
  const iconSize = size === "lg" ? "h-6 w-6" : size === "md" ? "h-5 w-5" : "h-4 w-4";
  const interactive = typeof onChange === "function";

  return (
    <div className="inline-flex items-center gap-1">
      <div
        className="inline-flex items-center gap-0.5"
        role={interactive ? "radiogroup" : "img"}
        aria-label={`Rating ${value} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(value);
          if (interactive) {
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={value === star}
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                onClick={() => onChange(star)}
                className="rounded p-0.5 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <Star
                  className={`${iconSize} ${
                    star <= value
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300 hover:text-amber-300"
                  }`}
                />
              </button>
            );
          }

          return (
            <Star
              key={star}
              className={`${iconSize} ${
                filled ? "fill-amber-400 text-amber-400" : "text-slate-200"
              }`}
              aria-hidden="true"
            />
          );
        })}
      </div>
      {showValue && (
        <span className="ml-1 whitespace-nowrap text-xs font-medium text-slate-600">
          {count === 0 ? "No reviews" : `${Number(value).toFixed(1)}`}
          {typeof count === "number" && count > 0 ? ` (${count})` : ""}
        </span>
      )}
    </div>
  );
}
