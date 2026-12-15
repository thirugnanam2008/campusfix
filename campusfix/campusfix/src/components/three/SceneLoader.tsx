"use client";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const SplineHero = dynamic(() => import("./SplineHero"), { ssr: false });

const useSpline = process.env.NEXT_PUBLIC_USE_SPLINE === "true" && !!process.env.NEXT_PUBLIC_SPLINE_SCENE_URL;

/** Loads the heavy 3D code only in the browser. Falls back to the React Three Fiber scene by default. */
export function SceneLoader() {
  return useSpline ? <SplineHero scene={process.env.NEXT_PUBLIC_SPLINE_SCENE_URL as string} /> : <Scene />;
}
