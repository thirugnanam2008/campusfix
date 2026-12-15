import { NextResponse } from "next/server";
import { fail, isResponse, requireUser } from "@/lib/api";
import { toggleUpvote } from "@/lib/store";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (isResponse(user)) return user;
  const ticket = toggleUpvote(params.id, user.id);
  return ticket ? NextResponse.json({ ticket }) : fail("Ticket not found", 404);
}
