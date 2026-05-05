import type { BookingStatus } from "@/lib/types";

const MAP: Record<BookingStatus, { label: string; cls: string }> = {
  pending: {
    label: "Pending",
    cls: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    cls: "border-gold/40 bg-gold/10 text-gold",
  },
  completed: {
    label: "Completed",
    cls: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    cls: "border-red-400/40 bg-red-400/10 text-red-200",
  },
};

export default function StatusBadge({
  status,
  size = "sm",
}: {
  status: BookingStatus;
  size?: "sm" | "md";
}) {
  const { label, cls } = MAP[status];
  const sizing = size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-1 text-xs";
  return (
    <span
      className={[
        "inline-flex items-center rounded-full border font-semibold uppercase tracking-wider",
        sizing,
        cls,
      ].join(" ")}
    >
      {label}
    </span>
  );
}
