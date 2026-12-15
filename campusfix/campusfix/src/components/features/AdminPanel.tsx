"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { Asset, TicketView } from "@/lib/types";
import { api, fmtDate } from "@/lib/client";
import { BUILDINGS, DEPARTMENTS, ISSUE_CATEGORIES, PRIORITIES, STATUSES, STATUS_LABEL } from "@/lib/constants";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PriorityBadge, SafetyBadge } from "@/components/ui/Badge";
import Link from "next/link";

interface Stats { open: number; inProgress: number; fixedThisWeek: number; avgResolutionDays: number; safetyOpen: number; lostFoundOpen: number }
interface Resp { items: TicketView[]; total: number; page: number; pageSize: number }

function Kpi({ label, value, tone = "" }: { label: string; value: string | number; tone?: string }) {
  return (
    <GlassCard className="p-4">
      <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
      <p className={`mt-1 font-display text-3xl font-bold ${tone || "text-white"}`}>{value}</p>
    </GlassCard>
  );
}

export function AdminPanel() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [data, setData] = useState<Resp | null>(null);
  const [f, setF] = useState({ category: "", building: "", status: "", priority: "", safety: "" });
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState<string[]>([]);

  const loadStats = useCallback(() => api<{ stats: Stats; assets: Asset[] }>("/api/admin/stats").then((d) => { setStats(d.stats); setAssets(d.assets); }).catch((e) => toast.error(e.message)), []);
  const loadTickets = useCallback(() => {
    const p = new URLSearchParams({ page: String(page), pageSize: "10" });
    Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
    api<Resp>(`/api/tickets?${p}`).then(setData).catch((e) => toast.error(e.message));
  }, [f, page]);
  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadTickets(); }, [loadTickets]);

  async function patch(id: string, body: object) {
    try {
      await api(`/api/tickets/${id}`, { method: "PATCH", json: body });
      toast.success("Updated");
      loadTickets(); loadStats();
    } catch (e) { toast.error((e as Error).message); }
  }
  async function bulk(body: object) {
    try {
      const r = await api<{ updated: number }>("/api/admin/bulk", { method: "POST", json: { ids: sel, ...body } });
      toast.success(`${r.updated} ticket(s) updated`);
      setSel([]); loadTickets(); loadStats();
    } catch (e) { toast.error((e as Error).message); }
  }
  const setFilter = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLSelectElement>) => { setPage(1); setF({ ...f, [k]: e.target.value }); };
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const assetTone = { OK: "text-emerald-300", DUE_SOON: "text-amber-300", OVERDUE: "text-red-400" };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Kpi label="Open" value={stats?.open ?? "–"} tone="text-amber-300" />
        <Kpi label="In progress" value={stats?.inProgress ?? "–"} tone="text-blue-300" />
        <Kpi label="Fixed this week" value={stats?.fixedThisWeek ?? "–"} tone="text-emerald-300" />
        <Kpi label="Avg fix time (days)" value={stats?.avgResolutionDays ?? "–"} />
        <Kpi label="Open safety issues" value={stats?.safetyOpen ?? "–"} tone="text-danger" />
        <Kpi label="Lost & found open" value={stats?.lostFoundOpen ?? "–"} />
      </div>

      <section aria-labelledby="queue">
        <h2 id="queue" className="mb-3 text-xl font-bold text-white">Triage queue</h2>
        <GlassCard className="mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <select className="field" aria-label="Category" value={f.category} onChange={setFilter("category")}><option value="">All categories</option>{ISSUE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="field" aria-label="Building" value={f.building} onChange={setFilter("building")}><option value="">All buildings</option>{BUILDINGS.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="field" aria-label="Status" value={f.status} onChange={setFilter("status")}><option value="">Any status</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
          <select className="field" aria-label="Priority" value={f.priority} onChange={setFilter("priority")}><option value="">Any priority</option>{PRIORITIES.map((s) => <option key={s}>{s}</option>)}</select>
          <select className="field" aria-label="Safety" value={f.safety} onChange={setFilter("safety")}><option value="">All tickets</option><option value="1">Safety only</option></select>
        </GlassCard>

        {sel.length > 0 && (
          <GlassCard className="mb-4 flex flex-wrap items-center gap-3 border-accent/40 p-3 text-sm" role="region" aria-label="Bulk actions">
            <b className="text-white">{sel.length} selected</b>
            <select className="field w-auto" aria-label="Bulk status" defaultValue="" onChange={(e) => e.target.value && bulk({ status: e.target.value })}>
              <option value="">Set status…</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
            <select className="field w-auto" aria-label="Bulk department" defaultValue="" onChange={(e) => e.target.value && bulk({ assignedDept: e.target.value, status: "IN_PROGRESS" })}>
              <option value="">Assign to…</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
            <MagneticButton size="sm" variant="ghost" onClick={() => setSel([])}>Clear</MagneticButton>
          </GlassCard>
        )}

        <GlassCard className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="p-3"><span className="sr-only">Select</span></th>
                <th className="p-3">Issue</th><th className="p-3">▲</th><th className="p-3">Priority</th><th className="p-3">Status</th><th className="p-3">Department</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((t) => (
                <tr key={t.id} className={`border-b border-white/5 align-top ${t.isSafety && t.status !== "FIXED" ? "bg-danger/5" : ""}`}>
                  <td className="p-3"><input type="checkbox" aria-label={`Select ${t.title}`} checked={sel.includes(t.id)} onChange={() => toggle(t.id)} className="h-4 w-4 accent-blue-500" /></td>
                  <td className="max-w-xs p-3">
                    <div className="mb-1 flex flex-wrap gap-1.5">{t.isSafety && t.status !== "FIXED" && <SafetyBadge />}</div>
                    <Link href={`/issues/${t.id}`} className="font-medium text-white hover:text-accent">{t.title}</Link>
                    <p className="text-xs text-slate-500">{t.category} · {t.building} · {fmtDate(t.createdAt)}</p>
                  </td>
                  <td className="p-3 font-semibold">{t.upvoteCount}</td>
                  <td className="p-3"><select className="field py-1.5" aria-label="Priority" value={t.priority} onChange={(e) => patch(t.id, { priority: e.target.value })}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select><span className="sr-only"><PriorityBadge priority={t.priority} /></span></td>
                  <td className="p-3"><select className="field py-1.5" aria-label="Status" value={t.status} onChange={(e) => patch(t.id, { status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></td>
                  <td className="p-3"><select className="field py-1.5" aria-label="Department" value={t.assignedDept ?? ""} onChange={(e) => patch(t.id, { assignedDept: e.target.value, ...(t.status === "OPEN" && e.target.value ? { status: "IN_PROGRESS" } : {}) })}><option value="">Unassigned</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select></td>
                </tr>
              ))}
              {data && data.items.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-400">No tickets match these filters.</td></tr>}
            </tbody>
          </table>
        </GlassCard>
        {data && data.total > data.pageSize && (
          <div className="mt-4 flex items-center justify-center gap-4 text-sm">
            <MagneticButton variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</MagneticButton>
            <span className="text-slate-400">Page {page} of {pages}</span>
            <MagneticButton variant="ghost" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next →</MagneticButton>
          </div>
        )}
      </section>

      <section aria-labelledby="assets">
        <h2 id="assets" className="mb-3 text-xl font-bold text-white">Assets &amp; compliance</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {assets.map((a) => (
            <GlassCard key={a.id} className="p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">{a.type.replace("_", " ")}</p>
              <p className="mt-1 font-semibold text-white">{a.name}</p>
              <p className="text-xs text-slate-500">📍 {a.location}</p>
              <p className={`mt-2 text-sm font-semibold ${assetTone[a.status]}`}>
                {a.status === "OVERDUE" ? "Overdue since" : "Due"} {fmtDate(a.dueDate)}
              </p>
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  );
}
