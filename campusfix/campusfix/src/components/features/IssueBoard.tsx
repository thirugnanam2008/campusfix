"use client";
import { useCallback, useEffect, useState } from "react";
import type { TicketView } from "@/lib/types";
import { api } from "@/lib/client";
import { useMe } from "@/hooks/useMe";
import { BUILDINGS, ISSUE_CATEGORIES, PRIORITIES, STATUSES, STATUS_LABEL } from "@/lib/constants";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { TicketCard } from "./TicketCard";

interface Resp { items: TicketView[]; total: number; page: number; pageSize: number }

export function IssueBoard({ mine = false }: { mine?: boolean }) {
  const me = useMe();
  const [f, setF] = useState({ q: "", category: "", building: "", status: "", priority: "", sort: "urgent" });
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Resp | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const p = new URLSearchParams({ page: String(page), pageSize: "8", ...(mine ? { mine: "1" } : {}) });
    Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
    try {
      setData(await api<Resp>(`/api/tickets?${p}`));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [f, page, mine]);

  useEffect(() => {
    const t = setTimeout(load, f.q ? 250 : 0); // debounce search typing
    return () => clearTimeout(t);
  }, [load, f.q]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setPage(1);
    setF((s) => ({ ...s, [k]: e.target.value }));
  };
  const replace = (t: TicketView) => setData((d) => d && { ...d, items: d.items.map((x) => (x.id === t.id ? t : x)) });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div>
      <GlassCard className="mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input className="field lg:col-span-2" placeholder="Search issues…" aria-label="Search" value={f.q} onChange={set("q")} />
        <select className="field" aria-label="Category" value={f.category} onChange={set("category")}>
          <option value="">All categories</option>
          {ISSUE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="field" aria-label="Building" value={f.building} onChange={set("building")}>
          <option value="">All buildings</option>
          {BUILDINGS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="field" aria-label="Status" value={f.status} onChange={set("status")}>
          <option value="">Any status</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <select className="field" aria-label="Sort" value={f.sort} onChange={set("sort")}>
          <option value="urgent">Most urgent</option>
          <option value="new">Newest</option>
        </select>
        <select className="field" aria-label="Priority" value={f.priority} onChange={set("priority")}>
          <option value="">Any priority</option>
          {PRIORITIES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </GlassCard>

      {error && <p className="err" role="alert">{error}</p>}
      {loading ? (
        <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="glass h-24 animate-pulse" />)}</div>
      ) : data && data.items.length ? (
        <div className="space-y-3">
          {data.items.map((t) => <TicketCard key={t.id} ticket={t} onChange={replace} loggedIn={!!me} />)}
        </div>
      ) : (
        <GlassCard className="p-10 text-center text-slate-400">
          <p>{mine ? "You haven't reported anything yet." : "No issues match these filters."}</p>
          <div className="mt-4"><MagneticButton href="/issues/new" size="sm">Report an issue</MagneticButton></div>
        </GlassCard>
      )}

      {data && data.total > data.pageSize && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <MagneticButton variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Prev</MagneticButton>
          <span className="text-slate-400">Page {page} of {pages}</span>
          <MagneticButton variant="ghost" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next →</MagneticButton>
        </div>
      )}
    </div>
  );
}
