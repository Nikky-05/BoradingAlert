import { CheckCircle2, Clock3, XCircle } from "lucide-react";

import { isBoardingSent } from "../utils/booking.js";

export default function StatusBadge({ value, tone }) {
  const sent = isBoardingSent(value);
  const effectiveTone = tone || (sent ? "success" : "warning");
  const config = {
    success: {
      className: "bg-emerald-50 text-success ring-emerald-200",
      Icon: CheckCircle2,
      label: "Sent",
    },
    warning: {
      className: "bg-amber-50 text-warning ring-amber-200",
      Icon: Clock3,
      label: "Pending",
    },
    danger: {
      className: "bg-red-50 text-danger ring-red-200",
      Icon: XCircle,
      label: "Missed",
    },
  }[effectiveTone];
  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex h-7 min-w-24 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-semibold ring-1 ${config.className}`}
    >
      <Icon size={14} aria-hidden="true" />
      {config.label}
    </span>
  );
}
