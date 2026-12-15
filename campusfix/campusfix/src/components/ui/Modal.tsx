"use client";
import { useEffect, type ReactNode } from "react";
import { GlassCard } from "./GlassCard";

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <GlassCard className="w-full max-w-md bg-ink/90 p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-3 text-xl font-bold text-white">{title}</h2>
        {children}
      </GlassCard>
    </div>
  );
}
