import { NextResponse } from "next/server";
import { isResponse, requireUser, zodFail } from "@/lib/api";
import { createLostFound, listLostFound } from "@/lib/store";
import { lostFoundSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const items = listLostFound({
    q: p.get("q") || undefined, type: p.get("type") || undefined,
    status: p.get("status") || undefined, itemCategory: p.get("itemCategory") || undefined,
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await requireUser();
  if (isResponse(user)) return user;
  const parsed = lostFoundSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return zodFail(parsed.error);
  return NextResponse.json({ item: createLostFound(parsed.data, user) }, { status: 201 });
}
