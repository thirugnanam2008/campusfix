import type { Metadata } from "next";
import { IssueBoard } from "@/components/features/IssueBoard";
import { MagneticButton } from "@/components/ui/MagneticButton";

export const metadata: Metadata = { title: "Issue board" };
export default function IssuesPage() {
  return (
    <div className="container-x pb-16 pt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white">Issue board</h1>
          <p className="mt-1 text-slate-400">Upvote what matters. Safety issues are pinned to the top.</p>
        </div>
        <MagneticButton href="/issues/new">+ Report an issue</MagneticButton>
      </div>
      <IssueBoard />
    </div>
  );
}
