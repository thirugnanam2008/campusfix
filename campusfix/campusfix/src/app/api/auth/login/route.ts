import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { fail, zodFail } from "@/lib/api";
import { getUserByEmail, verifyPassword } from "@/lib/store";
import { loginSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return zodFail(parsed.error);
  const user = getUserByEmail(parsed.data.email);
  if (!user || !verifyPassword(user, parsed.data.password)) return fail("Wrong email or password", 401);
  const session = { id: user.id, name: user.name, email: user.email, role: user.role };
  await createSession(session);
  return NextResponse.json({ user: session });
}
