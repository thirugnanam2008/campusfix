import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { fail, zodFail } from "@/lib/api";
import { createUser, getUserByEmail } from "@/lib/store";
import { registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const parsed = registerSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return zodFail(parsed.error);
  if (getUserByEmail(parsed.data.email)) return fail("That email is already registered", 409);
  const user = createUser(parsed.data.name, parsed.data.email, parsed.data.password);
  const session = { id: user.id, name: user.name, email: user.email, role: user.role };
  await createSession(session);
  return NextResponse.json({ user: session }, { status: 201 });
}
