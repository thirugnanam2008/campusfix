import type { Metadata } from "next";
import { TicketForm } from "@/components/features/TicketForm";

export const metadata: Metadata = { title: "Report an issue" };
export default function NewIssuePage() {
  return (
    <div className="container-x pb-16 pt-28">
      <h1 className="text-4xl font-bold text-white">Report an issue</h1>
      <p className="mb-6 mt-1 text-slate-400">Tag the exact building or lab so the right team can find it fast.</p>
      <TicketForm />
    </div>
  );
}
