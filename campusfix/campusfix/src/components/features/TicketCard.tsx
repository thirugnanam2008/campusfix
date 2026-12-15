"use client";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { TicketView } from "@/lib/types";
import { api, timeAgo } from "@/lib/client";
import { GlassCard } from "@/components/ui/GlassCard";
import { PriorityBadge, SafetyBadge, StatusBadge } from "@/components/ui/Badge";

export function UpvoteButton({ ticket, onChange, loggedIn }: { ticket: TicketView; onChange: (t: TicketView) => void; loggedIn: boolean }) {
  const router = useRouter();
  async function toggle() {
    if (!loggedIn) {
      toast.info("Log in to upvote");
      router.push("/login");
      return;
    }
    // optimistic update
    onChange({ ...ticket, upvotedByMe: !ticket.upvotedByMe, upvoteCount: ticket.upvoteCount + (ticket.upvotedByMe ? -1 : 1) });
    try {
      const { ticket: t } = await api<{ ticket: TicketView }>(`/api/tickets/${ticket.id}/upvote`, { method: "POST" });
      onChange(t);
    } catch (e) {
      onChange(ticket);
      toast.error((e as Error).message);
    }
  }
  return (
    <button onClick={toggle} aria-pressed={ticket.upvotedByMe} aria-label={`Upvote (${ticket.upvoteCount})`} data-cursor="hover"
      className={`flex w-14 shrink-0 flex-col items-center rounded-xl border py-2 text-sm font-bold transition-colors ${ticket.upvotedByMe ? "border-accent bg-accent/20 text-white" : "border-white/15 text-slate-300 hover:border-accent"}`}>
      <span aria-hidden>▲</span>
      {ticket.upvoteCount}
    </button>
  );
}

export function TicketCard({ ticket, onChange, loggedIn }: { ticket: TicketView; onChange: (t: TicketView) => void; loggedIn: boolean }) {
  return (
    <GlassCard className={`flex gap-4 p-4 ${ticket.isSafety && ticket.status !== "FIXED" ? "border-danger/40" : ""}`}>
      <UpvoteButton ticket={ticket} onChange={onChange} loggedIn={loggedIn} />
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
          {ticket.isSafety && ticket.status !== "FIXED" && <SafetyBadge />}
        </div>
        <Link href={`/issues/${ticket.id}`} className="block truncate text-base font-semibold text-white hover:text-accent" data-cursor="hover">
          {ticket.title}
        </Link>
        <p className="mt-0.5 line-clamp-2 text-sm text-slate-400">{ticket.description}</p>
        <p className="mt-2 text-xs text-slate-500">
          {ticket.category} · {ticket.subcategory} · 📍 {ticket.building}{ticket.room ? `, ${ticket.room}` : ""} · {timeAgo(ticket.createdAt)}
        </p>
      </div>
    </GlassCard>
  );
}
