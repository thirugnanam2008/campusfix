import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fail, isResponse, requireAdmin, zodFail } from "@/lib/api";
import { getLogs, getTicket, updateTicket } from "@/lib/store";
import { ticketUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const me = await getSession();
  const ticket = getTicket(params.id, me?.id);
  if (!ticket) return fail("Ticket not found", 404);
  return NextResponse.json({ ticket, logs: getLogs(params.id) });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (isResponse(admin)) return admin;
  const parsed = ticketUpdateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return zodFail(parsed.error);
  const ticket = updateTicket(params.id, parsed.data, admin.name);
  return ticket ? NextResponse.json({ ticket }) : fail("Ticket not found", 404);
}
