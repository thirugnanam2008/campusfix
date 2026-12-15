import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { isResponse, requireUser, zodFail } from "@/lib/api";
import { createTicket, listTickets } from "@/lib/store";
import { ticketSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const me = await getSession();
  const mine = p.get("mine") === "1";
  if (mine && !me) return NextResponse.json({ items: [], total: 0, page: 1, pageSize: 10 });
  const data = listTickets(
    {
      q: p.get("q") || undefined, category: p.get("category") || undefined, building: p.get("building") || undefined,
      status: p.get("status") || undefined, priority: p.get("priority") || undefined,
      reporterId: mine ? me!.id : undefined, safetyOnly: p.get("safety") === "1",
      sort: p.get("sort") === "new" ? "new" : "urgent", page: Number(p.get("page")) || 1, pageSize: Number(p.get("pageSize")) || 10,
    },
    me?.id,
  );
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const user = await requireUser();
  if (isResponse(user)) return user;
  const parsed = ticketSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return zodFail(parsed.error);
  return NextResponse.json({ ticket: createTicket(parsed.data, user) }, { status: 201 });
}
