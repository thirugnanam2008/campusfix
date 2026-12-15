import { NextResponse } from "next/server";
import { isResponse, requireAdmin, zodFail } from "@/lib/api";
import { bulkUpdate } from "@/lib/store";
import { bulkSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (isResponse(admin)) return admin;
  const parsed = bulkSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return zodFail(parsed.error);
  const { ids, ...patch } = parsed.data;
  return NextResponse.json({ updated: bulkUpdate(ids, patch, admin.name) });
}
