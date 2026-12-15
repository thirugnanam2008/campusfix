import type { Priority } from "./types";

const WEIGHT: Record<Priority, number> = { LOW: 0, MEDIUM: 10, HIGH: 25, CRITICAL: 50 };

/** "Most urgent" score = upvotes + priority weight + big bonus for safety issues. */
export function urgencyScore(upvoteCount: number, priority: Priority, isSafety: boolean): number {
  return upvoteCount * 2 + WEIGHT[priority] + (isSafety ? 100 : 0);
}
