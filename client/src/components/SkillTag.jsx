import { X } from "lucide-react";

const VARIANT_CLASSES = {
  teach: "bg-[#E9E5F8] text-[#453B9E] border-[#DCD5F4]",
  learn: "bg-[#FDF0EC] text-[#A84D3A] border-[#F6D5CC]",
  blue: "bg-[#EAF2F8] text-[#325E7D] border-[#D3E3EE]",
  yellow: "bg-[#FCF5DF] text-[#7D6116] border-[#F2D98D]",
  neutral: "bg-[#F7F6F2] text-[#292936] border-[#E9E7E2]",
};

export default function SkillTag({ label, variant = "neutral", onRemove }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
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
