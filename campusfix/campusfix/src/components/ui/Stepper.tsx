import { STATUSES, STATUS_LABEL } from "@/lib/constants";

export function Stepper({ status }: { status: string }) {
  const idx = STATUSES.indexOf(status as (typeof STATUSES)[number]);
  return (
    <ol className="flex items-center" aria-label="Ticket progress">
      {STATUSES.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`grid h-8 w-8 place-items-center rounded-full border text-xs font-bold ${
                  done ? "border-accent bg-accent text-white shadow-[0_0_20px_rgba(91,140,255,.6)]" : "border-white/20 text-slate-500"
                }`}
                aria-current={i === idx ? "step" : undefined}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className={`text-xs ${done ? "text-slate-100" : "text-slate-500"}`}>{STATUS_LABEL[s]}</span>
            </div>
            {i < STATUSES.length - 1 && <span className={`mx-2 mb-5 h-px flex-1 ${i < idx ? "bg-accent" : "bg-white/15"}`} />}
          </li>
        );
      })}
    </ol>
  );
}
