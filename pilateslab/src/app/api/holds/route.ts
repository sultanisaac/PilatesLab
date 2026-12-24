import { NextRequest, NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { createSpotHold, getSessionById, getSpotHold } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const holdId = searchParams.get("holdId") || "";
  if (!holdId) {
    return NextResponse.json({ hold: null, session: null });
  }
  const hold = await getSpotHold(holdId);
  if (!hold) {
    return NextResponse.json({ hold: null, session: null });
  }
  const session = await getSessionById(hold.sessionId);
  return NextResponse.json({ hold, session });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      spot?: number;
      planSlug?: string;
    };
    if (!body.sessionId || !body.spot) {
      return NextResponse.json(
        { error: "sessionId and spot are required." },
        { status: 400 }
      );
    }

    const member = await getCurrentMember();
    const hold = await createSpotHold({
      sessionId: body.sessionId,
      spot: Number(body.spot),
      memberId: member?.id,
      planSlug: body.planSlug,
    });

    return NextResponse.json({ hold });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to hold spot.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

