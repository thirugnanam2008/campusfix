import type { Metadata } from "next";
import { AdminPanel } from "@/components/features/AdminPanel";

export const metadata: Metadata = { title: "Admin console" };
export default function AdminPage() {
  return (
    <div className="container-x pb-16 pt-28">
      <h1 className="text-4xl font-bold text-white">Admin console</h1>
      <p className="mb-8 mt-1 text-slate-400">Triage, assign and resolve. Safety issues are highlighted and sorted first.</p>
      <AdminPanel />
    </div>
  );
}
