import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSession } from "./auth";
import type { SessionUser } from "./types";

export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
export const zodFail = (e: ZodError) => fail(e.issues[0]?.message ?? "Invalid input", 422);

export async function requireUser(): Promise<SessionUser | NextResponse> {
  const s = await getSession();
  return s ?? fail("Please log in first", 401);
}
export async function requireAdmin(): Promise<SessionUser | NextResponse> {
  const s = await getSession();
  if (!s) return fail("Please log in first", 401);
  return s.role === "ADMIN" ? s : fail("Admins only", 403);
}
export const isResponse = (x: unknown): x is NextResponse => x instanceof NextResponse;
