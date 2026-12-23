const STATUS_STYLES = {
  pending: "border-[#F2D98D] bg-[#FCF5DF] text-[#7A5E14]",
  accepted: "border-[#A9C7DD] bg-[#EAF2F8] text-[#2B5978]",
  rejected: "border-[#F3C5BB] bg-[#FDF0EC] text-[#A84D3A]",
  completed: "border-[#DCD5F4] bg-[#E9E5F8] text-[#4E44AE]",
};

const STATUS_LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  completed: "Completed",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        STATUS_STYLES[status] || "border-[#E9E7E2] bg-[#F7F6F2] text-[#292936]"
      }`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
