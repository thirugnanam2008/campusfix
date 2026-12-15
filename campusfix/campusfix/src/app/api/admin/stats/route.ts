import { NextResponse } from "next/server";
import { isResponse, requireAdmin } from "@/lib/api";
import { listAssets, stats } from "@/lib/store";

export const dynamic = "force-dynamic";
export async function GET() {
  const admin = await requireAdmin();
  if (isResponse(admin)) return admin;
  return NextResponse.json({ stats: stats(), assets: listAssets() });
}
