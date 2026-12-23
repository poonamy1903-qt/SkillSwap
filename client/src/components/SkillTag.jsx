import { X } from "lucide-react";

const VARIANT_CLASSES = {
  teach: "bg-emerald-50 text-emerald-800 border-emerald-200",
  learn: "bg-brand-50 text-brand-700 border-brand-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function SkillTag({ label, variant = "neutral", onRemove }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      }`}
    >
      <span>{label}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="rounded-full p-0.5 transition hover:bg-black/10"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
