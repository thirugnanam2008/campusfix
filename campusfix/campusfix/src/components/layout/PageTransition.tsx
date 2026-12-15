"use client";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";

/** Cinematic curtain wipe played on every route change. */
export function PageTransition() {
  const pathname = usePathname();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[95] bg-gradient-to-b from-accent/90 to-ink"
        style={{ originY: 0 }}
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1], delay: 0.05 } }}
      />
    </AnimatePresence>
  );
}
