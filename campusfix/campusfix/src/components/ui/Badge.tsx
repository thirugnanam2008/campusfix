import { STATUS_LABEL } from "@/lib/constants";

const STATUS_STYLE: Record<string, string> = {
  OPEN: "bg-amber-400/15 text-amber-300 border-amber-400/30",
  IN_PROGRESS: "bg-accent/15 text-blue-300 border-accent/40",
  FIXED: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
  CLAIMED: "bg-accent/15 text-blue-300 border-accent/40",
  RETURNED: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
  LOST: "bg-rose-400/15 text-rose-300 border-rose-400/30",
  FOUND: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
};
const PRIORITY_STYLE: Record<string, string> = {
  LOW: "text-slate-400 border-white/15",
  MEDIUM: "text-sky-300 border-sky-400/30",
  HIGH: "text-orange-300 border-orange-400/40",
  CRITICAL: "text-red-300 border-red-400/50",
};
const base = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide";

export const StatusBadge = ({ status }: { status: string }) => (
  <span className={`${base} ${STATUS_STYLE[status] ?? ""}`}>{STATUS_LABEL[status] ?? status.charAt(0) + status.slice(1).toLowerCase()}</span>
);
export const PriorityBadge = ({ priority }: { priority: string }) => (
  <span className={`${base} ${PRIORITY_STYLE[priority]}`}>{priority}</span>
);
export const SafetyBadge = () => (
  <span className={`${base} animate-pulseRed border-danger/60 bg-danger/15 text-danger`} role="status">
    ⚠ Safety
  </span>
);
