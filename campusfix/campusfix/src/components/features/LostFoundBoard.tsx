"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { LostFoundItem } from "@/lib/types";
import { api, fmtDate } from "@/lib/client";
import { useMe } from "@/hooks/useMe";
import { LF_ITEM_CATEGORIES } from "@/lib/constants";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatusBadge } from "@/components/ui/Badge";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Modal } from "@/components/ui/Modal";

export function LostFoundBoard({ mineOnly = false }: { mineOnly?: boolean }) {
  const me = useMe();
  const router = useRouter();
  const [items, setItems] = useState<LostFoundItem[] | null>(null);
  const [f, setF] = useState({ q: "", type: "", itemCategory: "", status: "" });
  const [claiming, setClaiming] = useState<LostFoundItem | null>(null);

  const load = useCallback(() => {
    const p = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
    api<{ items: LostFoundItem[] }>(`/api/lost-found?${p}`).then((d) => setItems(d.items)).catch((e) => toast.error(e.message));
  }, [f]);
  useEffect(() => {
    const t = setTimeout(load, f.q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, f.q]);

  async function setStatus(it: LostFoundItem, status: string) {
    try {
      await api(`/api/lost-found/${it.id}`, { method: "PATCH", json: { status } });
      toast.success(status === "CLAIMED" ? "Marked as claimed. Contact the poster to collect it." : "Updated");
      setClaiming(null);
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  const shown = (items ?? []).filter((i) => !mineOnly || i.reporterId === me?.id);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  return (
    <div>
      <GlassCard className="mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input className="field" placeholder="Search items…" aria-label="Search" value={f.q} onChange={set("q")} />
        <select className="field" aria-label="Type" value={f.type} onChange={set("type")}>
          <option value="">Lost &amp; Found</option><option value="LOST">Lost</option><option value="FOUND">Found</option>
        </select>
        <select className="field" aria-label="Item type" value={f.itemCategory} onChange={set("itemCategory")}>
          <option value="">All item types</option>
          {LF_ITEM_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="field" aria-label="Status" value={f.status} onChange={set("status")}>
          <option value="">Any status</option><option value="OPEN">Open</option><option value="CLAIMED">Claimed</option><option value="RETURNED">Returned</option>
        </select>
      </GlassCard>

      {items === null ? (
        <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="glass h-32 animate-pulse" />)}</div>
      ) : shown.length === 0 ? (
        <GlassCard className="p-10 text-center text-slate-400">Nothing here yet.</GlassCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((it) => (
            <GlassCard key={it.id} className="flex flex-col p-4">
              <div className="mb-2 flex items-center gap-2"><StatusBadge status={it.type} /><StatusBadge status={it.status} /></div>
              <h3 className="font-semibold text-white">{it.title}</h3>
              <p className="mt-1 text-sm text-slate-400">{it.description}</p>
              <p className="mt-2 text-xs text-slate-500">{it.itemCategory} · 📍 {it.location} · {fmtDate(it.dateOccurred)}<br />Posted by {it.reporterName}{it.contactNote ? ` · ${it.contactNote}` : ""}</p>
              <div className="mt-3 flex gap-2">
                {it.status === "OPEN" && it.reporterId !== me?.id && (
                  <MagneticButton size="sm" onClick={() => (me ? setClaiming(it) : router.push("/login"))}>
                    {it.type === "FOUND" ? "This is mine" : "I found it"}
                  </MagneticButton>
                )}
                {it.status === "CLAIMED" && (it.reporterId === me?.id || me?.role === "ADMIN") && (
                  <MagneticButton size="sm" variant="ghost" onClick={() => setStatus(it, "RETURNED")}>Mark returned</MagneticButton>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
      <Modal open={!!claiming} onClose={() => setClaiming(null)} title="Confirm claim">
        <p className="text-sm text-slate-300">You&apos;ll be marked as the claimant for “{claiming?.title}”. Please be ready to describe the item to the poster.</p>
        <div className="mt-5 flex gap-3">
          <MagneticButton size="sm" onClick={() => claiming && setStatus(claiming, "CLAIMED")}>Confirm</MagneticButton>
          <MagneticButton size="sm" variant="ghost" onClick={() => setClaiming(null)}>Cancel</MagneticButton>
        </div>
      </Modal>
    </div>
  );
}
