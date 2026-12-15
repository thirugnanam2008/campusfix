"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

/** A soft ring that follows the pointer and grows over interactive elements. */
export function CustomCursor() {
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ring.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
    el.style.display = "block";
    const x = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const hot = (e.target as HTMLElement | null)?.closest("a,button,[data-cursor]");
      gsap.to(el, { scale: hot ? 2.2 : 1, duration: 0.25, overwrite: "auto" });
      el.style.background = hot ? "rgba(91,140,255,.25)" : "transparent";
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div
      ref={ring}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[90] hidden h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 mix-blend-difference"
      style={{ marginLeft: -0, marginTop: -0 }}
    />
  );
}
