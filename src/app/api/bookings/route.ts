import { NextRequest, NextResponse } from "next/server";
import { requireMember, sanitizeMember } from "@/lib/auth";
import { bookSessionSpot } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  try {
    const body = (await request.json()) as {
      sessionId?: string;
      spot?: number;
      holdId?: string;
    };

    if (!body.sessionId || !body.spot) {
      return NextResponse.json(
        { error: "sessionId and spot are required." },
        { status: 400 }
      );
    }

    const result = await bookSessionSpot({
      memberId: member.id,
      sessionId: body.sessionId,
      spot: Number(body.spot),
      holdId: body.holdId,
    });

    return NextResponse.json({
      booking: result.booking,
      member: sanitizeMember(result.member),
      session: result.session,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Booking failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

