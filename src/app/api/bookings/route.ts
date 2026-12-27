import { NextRequest, NextResponse } from "next/server";
import { requireMember, sanitizeMember } from "@/lib/auth";
import { bookMultiSessionSpots } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  try {
    const body = (await request.json()) as {
      sessionId?: string;
      spot?: number;
      items?: { sessionId: string; spot: number }[];
      holdId?: string;
    };

    const items =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items
        : body.sessionId && body.spot
          ? [{ sessionId: body.sessionId, spot: Number(body.spot) }]
          : [];

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one session and spot." },
        { status: 400 }
      );
    }

    const result = await bookMultiSessionSpots({
      memberId: member.id,
      items,
      holdId: body.holdId,
    });

    return NextResponse.json({
      booking: result.bookings[0],
      bookings: result.bookings,
      member: sanitizeMember(result.member),
      session: result.sessions[0],
      sessions: result.sessions,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Booking failed.";
    const status = message.toLowerCase().includes("already") || message.toLowerCase().includes("held")
      ? 409
      : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
