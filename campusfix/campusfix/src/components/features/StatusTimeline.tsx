import type { StatusLog } from "@/lib/types";
import { fmtDate, timeAgo } from "@/lib/client";
import { STATUS_LABEL } from "@/lib/constants";

export function StatusTimeline({ logs }: { logs: StatusLog[] }) {
  return (
    <ol className="relative ml-2 border-l border-white/15">
      {logs.map((l) => (
        <li key={l.id} className="mb-5 ml-5">
          <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_10px_#5b8cff]" />
          <p className="text-sm font-medium text-white">
            {l.from ? `${STATUS_LABEL[l.from]} → ${STATUS_LABEL[l.to]}` : "Reported"}
          </p>
          <p className="text-xs text-slate-400">{l.note} · {l.changedByName}</p>
          <p className="text-xs text-slate-600" title={fmtDate(l.createdAt)}>{timeAgo(l.createdAt)}</p>
        </li>
      ))}
    </ol>
  );
}
