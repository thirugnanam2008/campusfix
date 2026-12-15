"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { StatusLog, TicketView } from "@/lib/types";
import { api, fmtDate } from "@/lib/client";
import { useMe } from "@/hooks/useMe";
import { GlassCard } from "@/components/ui/GlassCard";
import { Stepper } from "@/components/ui/Stepper";
import { PriorityBadge, SafetyBadge } from "@/components/ui/Badge";
import { StatusTimeline } from "@/components/features/StatusTimeline";
import { UpvoteButton } from "@/components/features/TicketCard";

export default function IssueDetail({ params }: { params: { id: string } }) {
  const me = useMe();
  const [ticket, setTicket] = useState<TicketView | null>(null);
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ ticket: TicketView; logs: StatusLog[] }>(`/api/tickets/${params.id}`)
      .then((d) => { setTicket(d.ticket); setLogs(d.logs); setError(""); })
      .catch((e) => setError(e.message));
  }, [params.id]);
  useEffect(() => {
    load();
    const t = setInterval(load, 15000); // live status refresh
    return () => clearInterval(t);
  }, [load]);

  if (error) return <div className="container-x pt-32"><GlassCard className="p-8 text-center"><p className="text-danger">{error}</p><Link href="/issues" className="mt-3 inline-block text-accent">← Back to issues</Link></GlassCard></div>;
  if (!ticket) return <div className="container-x pt-32"><div className="glass h-64 animate-pulse" /></div>;

  return (
    <div className="container-x pb-16 pt-28">
      <Link href="/issues" className="text-sm text-slate-400 hover:text-white">← All issues</Link>
      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <GlassCard className="p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <PriorityBadge priority={ticket.priority} />
              {ticket.isSafety && ticket.status !== "FIXED" && <SafetyBadge />}
            </div>
            <h1 className="text-3xl font-bold text-white">{ticket.title}</h1>
            <p className="mt-1 text-sm text-slate-500">{ticket.category} · {ticket.subcategory} · 📍 {ticket.building}{ticket.room ? `, ${ticket.room}` : ""}</p>
            <p className="mt-5 whitespace-pre-wrap text-slate-300">{ticket.description}</p>
            {ticket.imageUrl && <a href={ticket.imageUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-accent">View attached photo ↗</a>}
            <p className="mt-5 text-xs text-slate-500">Reported by {ticket.reporterName} on {fmtDate(ticket.createdAt)}{ticket.assignedDept ? ` · Assigned to ${ticket.assignedDept}` : " · Not assigned yet"}</p>
          </GlassCard>
          <GlassCard className="p-6">
            <h2 className="mb-6 font-semibold text-white">Status</h2>
            <Stepper status={ticket.status} />
          </GlassCard>
        </div>
        <div className="space-y-6">
          <GlassCard className="flex items-center gap-4 p-5">
            <UpvoteButton ticket={ticket} loggedIn={!!me} onChange={setTicket} />
            <p className="text-sm text-slate-400">Upvote to tell management this matters. {ticket.upvoteCount} {ticket.upvoteCount === 1 ? "person has" : "people have"} flagged it.</p>
          </GlassCard>
          <GlassCard className="p-5">
            <h2 className="mb-4 font-semibold text-white">Timeline</h2>
            <StatusTimeline logs={logs} />
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
