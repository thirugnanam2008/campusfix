"use client";
import { useState } from "react";
import { useMe } from "@/hooks/useMe";
import { IssueBoard } from "@/components/features/IssueBoard";
import { LostFoundBoard } from "@/components/features/LostFoundBoard";
import { MagneticButton } from "@/components/ui/MagneticButton";

export default function Dashboard() {
  const me = useMe();
  const [tab, setTab] = useState<"issues" | "lf">("issues");
  return (
    <div className="container-x pb-16 pt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white">Hi{me ? `, ${me.name.split(" ")[0]}` : ""} 👋</h1>
          <p className="mt-1 text-slate-400">Everything you&apos;ve reported, in one place.</p>
        </div>
        <div className="flex gap-3">
          <MagneticButton href="/issues/new" size="sm">+ Issue</MagneticButton>
          <MagneticButton href="/lost-found/new" size="sm" variant="ghost">+ Lost/Found</MagneticButton>
        </div>
      </div>
      <div role="tablist" className="mb-6 inline-flex rounded-full border border-white/15 p-1">
        {([["issues", "My issues"], ["lf", "My lost & found"]] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} data-cursor="hover"
            className={`rounded-full px-5 py-1.5 text-sm ${tab === k ? "bg-accent text-white" : "text-slate-400"}`}>{l}</button>
        ))}
      </div>
      {tab === "issues" ? <IssueBoard mine /> : <LostFoundBoard mineOnly />}
    </div>
  );
}
