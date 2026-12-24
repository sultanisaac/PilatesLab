import { NextRequest, NextResponse } from "next/server";
import { requireMember } from "@/lib/auth";
import { joinSessionWaitlist } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  try {
    const body = (await request.json()) as { sessionId?: string };
    if (!body.sessionId) {
      return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
    }
    const result = await joinSessionWaitlist(body.sessionId, member.id);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not join waitlist.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

