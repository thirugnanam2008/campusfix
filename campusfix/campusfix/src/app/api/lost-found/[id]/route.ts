import { NextResponse } from "next/server";
import { fail, isResponse, requireUser, zodFail } from "@/lib/api";
import { getLostFound, updateLostFound } from "@/lib/store";
import { lfUpdateSchema } from "@/lib/validators";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (isResponse(user)) return user;
  const parsed = lfUpdateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return zodFail(parsed.error);
  const current = getLostFound(params.id);
  if (!current) return fail("Item not found", 404);
  // Anyone logged in may claim an open item; only the reporter or an admin can reopen / mark returned.
  const owner = current.reporterId === user.id || user.role === "ADMIN";
  if (parsed.data.status !== "CLAIMED" && !owner) return fail("Only the reporter or an admin can do that", 403);
  if (parsed.data.status === "CLAIMED" && current.status !== "OPEN") return fail("Already claimed", 409);
  return NextResponse.json({ item: updateLostFound(params.id, parsed.data.status) });
}
