"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AUTH_EVENT, useMe } from "@/hooks/useMe";
import { api } from "@/lib/client";
import { MagneticButton } from "@/components/ui/MagneticButton";

const LINKS = [
  { href: "/issues", label: "Issues" },
  { href: "/lost-found", label: "Lost & Found" },
];

export function Navbar() {
  const me = useMe();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event(AUTH_EVENT));
    toast.success("Logged out");
    router.push("/");
  }
  const link = (href: string, label: string) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} data-cursor="hover"
      className={`rounded-full px-3 py-1.5 text-sm transition-colors hover:text-white ${pathname.startsWith(href) ? "text-white" : "text-slate-400"}`}>
      {label}
    </Link>
  );
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5" aria-label="Main">
        <Link href="/" className="font-display text-lg font-bold tracking-tight text-white" data-cursor="hover">
          Campus<span className="text-accent">Fix</span>
        </Link>
        <button className="rounded-lg border border-white/15 px-3 py-1 text-sm md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Toggle menu">
          {open ? "Close" : "Menu"}
        </button>
        <div className={`${open ? "absolute left-4 right-4 top-16 flex flex-col items-start gap-1 rounded-2xl border border-white/10 bg-ink/95 p-4" : "hidden"} items-center gap-1 md:static md:flex md:flex-row md:border-0 md:bg-transparent md:p-0`}>
          {LINKS.map((l) => link(l.href, l.label))}
          {me && link(me.role === "ADMIN" ? "/admin" : "/dashboard", me.role === "ADMIN" ? "Admin" : "My dashboard")}
          <span className="hidden w-4 md:block" />
          {me === undefined ? null : me ? (
            <>
              <span className="px-2 text-xs text-slate-400">Hi, {me.name.split(" ")[0]}</span>
              <MagneticButton variant="ghost" size="sm" onClick={logout}>Log out</MagneticButton>
            </>
          ) : (
            <>
              {link("/login", "Log in")}
              <MagneticButton href="/register" size="sm">Sign up</MagneticButton>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
