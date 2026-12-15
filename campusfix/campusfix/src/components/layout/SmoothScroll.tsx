"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useUI } from "@/lib/uiStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/** Lenis smooth scroll synced to GSAP, plus pointer + scroll-progress tracking for the 3D scene. */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    document.body.classList.toggle("no-3d", reduced);
    const onMove = (e: PointerEvent) =>
      useUI.getState().set({ px: (e.clientX / window.innerWidth) * 2 - 1, py: -((e.clientY / window.innerHeight) * 2 - 1) });
    window.addEventListener("pointermove", onMove);

    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.1 });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    const progress = ScrollTrigger.create({
      trigger: document.body, start: "top top", end: "bottom bottom",
      onUpdate: (self) => useUI.getState().set({ progress: self.progress }),
    });
    return () => {
      window.removeEventListener("pointermove", onMove);
      progress.kill();
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, [reduced]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const id = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => clearTimeout(id);
  }, [pathname]);
  return null;
}
