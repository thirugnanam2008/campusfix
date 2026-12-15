"use client";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/types";

export const AUTH_EVENT = "cf-auth-changed";

/** Returns undefined while loading, null when logged out, or the user. */
export function useMe() {
  const [me, setMe] = useState<SessionUser | null | undefined>(undefined);
  const pathname = usePathname();
  const load = useCallback(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setMe(d.user ?? null))
      .catch(() => setMe(null));
  }, []);
  useEffect(load, [load, pathname]);
  useEffect(() => {
    window.addEventListener(AUTH_EVENT, load);
    return () => window.removeEventListener(AUTH_EVENT, load);
  }, [load]);
  return me;
}
