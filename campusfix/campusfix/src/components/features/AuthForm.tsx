"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/lib/client";
import { AUTH_EVENT } from "@/hooks/useMe";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [busy, setBusy] = useState(false);
  const [v, setV] = useState({ name: "", email: "", password: "" });
  const isLogin = mode === "login";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { user } = await api<{ user: { role: string; name: string } }>(`/api/auth/${mode}`, { method: "POST", json: v });
      window.dispatchEvent(new Event(AUTH_EVENT));
      toast.success(`Welcome, ${user.name.split(" ")[0]}!`);
      router.push(next || (user.role === "ADMIN" ? "/admin" : "/dashboard"));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const on = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });
  return (
    <GlassCard className="mx-auto max-w-md p-7">
      <h1 className="mb-1 text-3xl font-bold text-white">{isLogin ? "Welcome back" : "Create your account"}</h1>
      <p className="mb-6 text-sm text-slate-400">{isLogin ? "Log in to report issues and upvote." : "Join your campus on CampusFix."}</p>
      <form onSubmit={submit} className="space-y-4">
        {!isLogin && (
          <div><label className="label" htmlFor="name">Full name</label><input id="name" className="field" required value={v.name} onChange={on("name")} autoComplete="name" /></div>
        )}
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="field" required value={v.email} onChange={on("email")} autoComplete="email" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" className="field" required minLength={isLogin ? 1 : 8} value={v.password} onChange={on("password")} autoComplete={isLogin ? "current-password" : "new-password"} /></div>
        <MagneticButton type="submit" disabled={busy} className="w-full">{busy ? "Please wait…" : isLogin ? "Log in" : "Sign up"}</MagneticButton>
      </form>
      {isLogin && (
        <div className="mt-5 rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-slate-400">
          <p className="mb-1 font-semibold text-slate-300">Demo accounts</p>
          <button type="button" className="block hover:text-white" onClick={() => setV({ ...v, email: "student@campusfix.dev", password: "Student@123" })}>Student: student@campusfix.dev / Student@123 (click to fill)</button>
          <button type="button" className="mt-1 block hover:text-white" onClick={() => setV({ ...v, email: "admin@campusfix.dev", password: "Admin@123" })}>Admin: admin@campusfix.dev / Admin@123 (click to fill)</button>
        </div>
      )}
      <p className="mt-5 text-center text-sm text-slate-400">
        {isLogin ? <>New here? <Link href="/register" className="text-accent">Sign up</Link></> : <>Have an account? <Link href="/login" className="text-accent">Log in</Link></>}
      </p>
    </GlassCard>
  );
}
