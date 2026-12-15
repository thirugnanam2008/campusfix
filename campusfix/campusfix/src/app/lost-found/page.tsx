import type { Metadata } from "next";
import { LostFoundBoard } from "@/components/features/LostFoundBoard";
import { MagneticButton } from "@/components/ui/MagneticButton";

export const metadata: Metadata = { title: "Lost & Found" };
export default function LostFoundPage() {
  return (
    <div className="container-x pb-16 pt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white">Lost &amp; Found</h1>
          <p className="mt-1 text-slate-400">ID cards, phones, keys, earbuds, all in one searchable place.</p>
        </div>
        <MagneticButton href="/lost-found/new">+ Post an item</MagneticButton>
      </div>
      <LostFoundBoard />
    </div>
  );
}
