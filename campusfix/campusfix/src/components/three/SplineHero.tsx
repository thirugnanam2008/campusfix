"use client";
import Spline from "@splinetool/react-spline";

/** Optional Spline hero. Enable with NEXT_PUBLIC_USE_SPLINE=true and NEXT_PUBLIC_SPLINE_SCENE_URL. */
export default function SplineHero({ scene }: { scene: string }) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-0" aria-hidden>
      <Spline scene={scene} />
    </div>
  );
}
