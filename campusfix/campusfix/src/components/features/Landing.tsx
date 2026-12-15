"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { TicketView } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";
import { api } from "@/lib/client";
import { useMe } from "@/hooks/useMe";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TicketCard } from "./TicketCard";

gsap.registerPlugin(ScrollTrigger);

const PROBLEMS = [
  "Broken lab PCs. Wi-Fi dead zones. Leaking hostels.",
  "Reported in a WhatsApp group… then buried under 400 messages.",
  "No owner. No status. No accountability.",
];
const ICONS: Record<string, string> = {
  "Laboratories & Workshops": "🔬", "Classrooms & Academic Spaces": "🏫", "Hostel & Mess": "🛏️", "IT & Network": "📶",
  "Electrical & Plumbing": "💡", "Safety & Accessibility": "🛡️", "Campus Services": "🚌", "Lost & Found": "🎒",
};

/** 3D tilt card: CSS perspective + pointer tracking. Hover lifts the card and reveals subcategories. */
function ShowcaseCard({ name, subs }: { name: string; subs: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg) translateZ(18px)`;
  };
  const leave = () => { if (ref.current) ref.current.style.transform = "perspective(800px)"; };
  return (
    <div className="reveal" style={{ perspective: 800 }}>
      <div ref={ref} onPointerMove={move} onPointerLeave={leave} data-cursor="hover" tabIndex={0}
        className="tilt-card glass group h-full min-h-[190px] p-5 focus-visible:ring-2">
        <div style={{ transform: "translateZ(40px)" }}>
          <span className="text-3xl" aria-hidden>{ICONS[name]}</span>
          <h3 className="mt-3 text-lg font-bold text-white">{name}</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 transition-opacity group-hover:opacity-0 group-focus:opacity-0">{subs.length} types of issues tracked</p>
          <ul className="absolute inset-x-5 bottom-5 flex translate-y-3 flex-wrap gap-1.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus:translate-y-0 group-focus:opacity-100">
            {subs.map((s) => <li key={s} className="rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[11px] text-slate-300">{s}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const me = useMe();
  const [top, setTop] = useState<TicketView[]>([]);

  useEffect(() => {
    api<{ items: TicketView[] }>("/api/tickets?pageSize=3&sort=urgent&status=OPEN").then((d) => setTop(d.items)).catch(() => {});
  }, []);

  useEffect(() => {
    if (reduced || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-in", { y: 40, opacity: 0, filter: "blur(12px)", duration: 1.1, stagger: 0.15, ease: "power3.out", delay: 0.7 });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) =>
        gsap.from(el, { y: 60, opacity: 0, filter: "blur(10px)", duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }),
      );
      // Pinned, scrubbed problem statements
      const lines = gsap.utils.toArray<HTMLElement>(".p-line");
      const tl = gsap.timeline({ scrollTrigger: { trigger: "#problem", start: "top top", end: "+=1800", scrub: 0.6, pin: true } });
      lines.forEach((l, i) => {
        tl.fromTo(l, { opacity: 0, y: 70, scale: 0.94, filter: "blur(14px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1 });
        if (i < lines.length - 1) tl.to(l, { opacity: 0, y: -70, filter: "blur(14px)", duration: 1 }, "+=0.8");
      });
      // Solution steps scale in
      gsap.from(".step", { scale: 0.8, opacity: 0, stagger: 0.2, scrollTrigger: { trigger: "#solution", start: "top 70%", end: "center center", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={root}>
      {/* 1. Hero (the big 3D scene + 3D typography render behind this) */}
      <section className="relative flex min-h-screen flex-col items-center justify-end px-5 pb-20 text-center">
        <h1 className="sr-only">CampusFix</h1>
        <p className="hero-in max-w-xl font-display text-xl text-slate-200 md:text-2xl">Report it. Upvote it. Watch it get fixed.</p>
        <p className="hero-in mt-2 max-w-lg text-sm text-slate-400">One portal for broken labs, dead Wi-Fi, hostel issues and lost ID cards, with live status from Open to Fixed.</p>
        <div className="hero-in mt-7 flex flex-wrap justify-center gap-3">
          <MagneticButton href="/issues/new">Report an issue</MagneticButton>
          <MagneticButton href="/lost-found" variant="ghost">Lost &amp; Found</MagneticButton>
        </div>
        <span className="hero-in mt-10 text-xs uppercase tracking-[0.3em] text-slate-500" aria-hidden>Scroll ↓</span>
      </section>

      {/* Problem: pinned + scrubbed */}
      <section id="problem" className={`relative flex h-screen items-center justify-center px-5 ${reduced ? "h-auto flex-col gap-8 py-24" : ""}`}>
        <div className={`relative mx-auto w-full max-w-4xl ${reduced ? "" : "h-48"}`}>
          {PROBLEMS.map((t) => (
            <p key={t} className={`p-line text-center font-display text-3xl font-bold leading-tight text-white md:text-5xl ${reduced ? "mb-8" : "absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-0"}`}>{t}</p>
          ))}
        </div>
      </section>

      {/* Solution */}
      <section id="solution" className="container-x py-28">
        <h2 className="reveal text-center font-display text-4xl font-bold text-white md:text-6xl">One clean portal.<br /><span className="text-accent">Real accountability.</span></h2>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            ["1", "Report & tag", "Pick the category, tag the building or lab, describe the problem."],
            ["2", "Upvote what's urgent", "The community pushes real priorities up. Safety issues jump to the top."],
            ["3", "Track to Fixed", "Open → In Progress → Fixed, with a public timeline of who did what."],
          ].map(([n, t, d]) => (
            <GlassCard key={n} className="step p-6">
              <span className="font-display text-5xl font-bold text-accent/80">{n}</span>
              <h3 className="mt-3 text-xl font-bold text-white">{t}</h3>
              <p className="mt-2 text-sm text-slate-400">{d}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 3D project showcase */}
      <section className="container-x py-24">
        <h2 className="reveal font-display text-3xl font-bold text-white md:text-5xl">Everything on campus, in one place</h2>
        <p className="reveal mt-3 max-w-xl text-slate-400">Hover a card to see what you can report.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(CATEGORIES).map(([name, subs]) => <ShowcaseCard key={name} name={name} subs={subs} />)}
        </div>
      </section>

      {/* Live board teaser */}
      <section className="container-x py-24">
        <div className="reveal flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-bold text-white md:text-5xl">Most urgent right now</h2>
          <MagneticButton href="/issues" variant="ghost" size="sm">View all issues →</MagneticButton>
        </div>
        <div className="mt-8 space-y-3">
          {top.length === 0
            ? [0, 1, 2].map((i) => <div key={i} className="glass h-24 animate-pulse" />)
            : top.map((t) => <div key={t.id} className="reveal"><TicketCard ticket={t} loggedIn={!!me} onChange={(n) => setTop((s) => s.map((x) => (x.id === n.id ? n : x)))} /></div>)}
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-32 text-center">
        <h2 className="reveal font-display text-4xl font-bold text-white md:text-7xl">Fix your campus.</h2>
        <p className="reveal mx-auto mt-4 max-w-md text-slate-400">It takes thirty seconds to report an issue. Everyone benefits when it gets fixed.</p>
        <div className="reveal mt-8 flex flex-wrap justify-center gap-3">
          <MagneticButton href={me ? "/issues/new" : "/register"}>{me ? "Report an issue" : "Get started free"}</MagneticButton>
          <MagneticButton href="/issues" variant="ghost">Browse issues</MagneticButton>
        </div>
      </section>
    </div>
  );
}
