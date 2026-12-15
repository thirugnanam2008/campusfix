"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";

gsap.registerPlugin(ScrollTrigger);

/**
 * Cinematic footer reveal: the footer is fixed underneath the page. The page ends in an
 * opaque "curtain" followed by an empty spacer; as the spacer scrolls in, the footer is uncovered.
 */
export function Footer() {
  const footer = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const f = footer.current, i = inner.current, s = spacer.current;
    if (!f || !i || !s) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: s, start: "top bottom", end: "bottom bottom",
        onToggle: (self) => { f.style.visibility = self.isActive ? "visible" : "hidden"; },
      });
      gsap.fromTo(i, { yPercent: -30 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom bottom", scrub: true } });
    });
    return () => ctx.revert();
  }, [pathname]);

  return (
    <>
      <div className="relative z-10 h-14 rounded-b-[2.5rem] border-b border-white/10 bg-ink" aria-hidden />
      <div ref={spacer} className="pointer-events-none h-[70vh]" aria-hidden />
      <footer ref={footer} className="fixed bottom-0 left-0 z-0 h-[70vh] w-full overflow-hidden bg-[#0b0d14]" style={{ visibility: "hidden" }}>
        <div ref={inner} className="container-x flex h-full flex-col justify-between py-10">
          <div className="grid gap-8 text-sm text-slate-400 md:grid-cols-3">
            <div>
              <p className="font-display text-xl font-bold text-white">Campus<span className="text-accent">Fix</span></p>
              <p className="mt-2 max-w-xs">Report it. Upvote it. Watch it get fixed. No more lost messages in WhatsApp groups.</p>
            </div>
            <nav aria-label="Footer" className="flex flex-col gap-2">
              <Link href="/issues" className="hover:text-white">Issue board</Link>
              <Link href="/issues/new" className="hover:text-white">Report an issue</Link>
              <Link href="/lost-found" className="hover:text-white">Lost &amp; Found</Link>
            </nav>
            <nav aria-label="Account" className="flex flex-col gap-2">
              <Link href="/login" className="hover:text-white">Log in</Link>
              <Link href="/register" className="hover:text-white">Create account</Link>
              <Link href="/admin" className="hover:text-white">Admin console</Link>
            </nav>
          </div>
          <div>
            <p className="outline-word select-none font-display text-[17vw] font-bold leading-none tracking-tighter">CAMPUSFIX</p>
            <p className="mt-3 text-xs text-slate-500">© {new Date().getFullYear()} CampusFix. Built with Next.js, React Three Fiber &amp; GSAP.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
