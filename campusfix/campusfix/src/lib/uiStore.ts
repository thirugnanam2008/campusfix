import { create } from "zustand";

/** Shared, non-React-state values read every frame by the 3D scene. */
interface UI {
  px: number; // pointer x, -1..1
  py: number; // pointer y, -1..1 (up is positive)
  progress: number; // page scroll progress 0..1
  set: (p: Partial<Pick<UI, "px" | "py" | "progress">>) => void;
}
export const useUI = create<UI>((set) => ({ px: 0, py: 0, progress: 0, set: (p) => set(p) }));
