"use client";
import { useEffect, useState } from "react";
import { Resolver, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ticketSchema } from "@/lib/validators";
import { BUILDINGS, CATEGORIES, ISSUE_CATEGORIES, PRIORITIES } from "@/lib/constants";
import { api } from "@/lib/client";
import type { TicketView } from "@/lib/types";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PriorityBadge, StatusBadge } from "@/components/ui/Badge";

interface Values {
  category: string; subcategory: string; building: string; room: string; title: string;
  description: string; priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; isSafety: boolean; imageUrl: string;
}

export function TicketForm() {
  const router = useRouter();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(ticketSchema) as unknown as Resolver<Values>,
    defaultValues: { category: "", subcategory: "", building: "", room: "", title: "", description: "", priority: "MEDIUM", isSafety: false, imageUrl: "" },
  });
  const category = watch("category");
  const building = watch("building");
  const [similar, setSimilar] = useState<TicketView[]>([]);

  // Duplicate hint: show open tickets in the same building + category.
  useEffect(() => {
    if (!category || !building) return setSimilar([]);
    const p = new URLSearchParams({ category, building, status: "OPEN", pageSize: "3" });
    api<{ items: TicketView[] }>(`/api/tickets?${p}`).then((d) => setSimilar(d.items)).catch(() => setSimilar([]));
  }, [category, building]);

  async function onSubmit(v: Values) {
    try {
      const { ticket } = await api<{ ticket: TicketView }>("/api/tickets", { method: "POST", json: v });
      toast.success("Issue reported. Thanks!");
      router.push(`/issues/${ticket.id}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  const E = ({ k }: { k: keyof Values }) => (errors[k] ? <p className="err" role="alert">{errors[k]?.message as string}</p> : null);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <GlassCard className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div>
            <label className="label" htmlFor="category">Category</label>
            <select id="category" className="field" {...register("category", { onChange: () => setValue("subcategory", "") })}>
              <option value="">Select…</option>
              {ISSUE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <E k="category" />
          </div>
          <div>
            <label className="label" htmlFor="subcategory">Subcategory</label>
            <select id="subcategory" className="field" disabled={!category} {...register("subcategory")}>
              <option value="">Select…</option>
              {(CATEGORIES[category] ?? []).map((c) => <option key={c}>{c}</option>)}
            </select>
            <E k="subcategory" />
          </div>
          <div>
            <label className="label" htmlFor="building">Building / Lab</label>
            <select id="building" className="field" {...register("building")}>
              <option value="">Select…</option>
              {BUILDINGS.map((c) => <option key={c}>{c}</option>)}
            </select>
            <E k="building" />
          </div>
          <div>
            <label className="label" htmlFor="room">Room / Bench (optional)</label>
            <input id="room" className="field" placeholder="e.g. Lab 3, Room 204" {...register("room")} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="title">Title</label>
            <input id="title" className="field" placeholder="Short summary of the problem" {...register("title")} />
            <E k="title" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">Description</label>
            <textarea id="description" rows={4} className="field" placeholder="What happened? Since when? Who is affected?" {...register("description")} />
            <E k="description" />
          </div>
          <div>
            <label className="label" htmlFor="priority">Priority</label>
            <select id="priority" className="field" {...register("priority")}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="imageUrl">Photo link (optional)</label>
            <input id="imageUrl" className="field" placeholder="https://…" {...register("imageUrl")} />
            <E k="imageUrl" />
          </div>
          <label className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm sm:col-span-2">
            <input type="checkbox" className="mt-1 h-4 w-4 accent-red-500" {...register("isSafety")} />
            <span><b className="text-danger">This is a safety / accessibility risk</b><br /><span className="text-slate-400">Exposed wiring, blocked exits, broken ramps or lifts, etc. These are escalated to CRITICAL automatically.</span></span>
          </label>
          <div className="sm:col-span-2">
            <MagneticButton type="submit" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : "Submit issue"}</MagneticButton>
          </div>
        </form>
      </GlassCard>

      <aside aria-live="polite">
        <GlassCard className="p-5">
          <h2 className="font-semibold text-white">Already reported?</h2>
          {similar.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">Pick a category and building. We&apos;ll show similar open issues so you can upvote instead of duplicating.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {similar.map((t) => (
                <li key={t.id} className="rounded-xl border border-white/10 p-3 text-sm">
                  <div className="mb-1 flex gap-2"><StatusBadge status={t.status} /><PriorityBadge priority={t.priority} /></div>
                  <Link href={`/issues/${t.id}`} className="font-medium text-white hover:text-accent">{t.title}</Link>
                  <p className="mt-1 text-xs text-slate-500">▲ {t.upvoteCount} upvotes. Open it and upvote if it matches yours.</p>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </aside>
    </div>
  );
}
