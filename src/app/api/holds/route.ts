import { NextRequest, NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import {
  createMultiSpotHold,
  deleteSpotHold,
  getSessionById,
  getSpotHold,
} from "@/lib/redis";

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
      items?: { sessionId: string; spot: number }[];
      planSlug?: string;
    };

    const items =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items
        : body.sessionId && body.spot
          ? [{ sessionId: body.sessionId, spot: Number(body.spot) }]
          : [];

    if (items.length === 0) {
      return NextResponse.json(
        { error: "At least one session and spot must be selected." },
        { status: 400 }
      );
    }

    const member = await getCurrentMember();
    const hold = await createMultiSpotHold({
      items,
      memberId: member?.id,
      planSlug: body.planSlug,
    });

    return NextResponse.json({ hold });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to hold spots.";
    const status = message.toLowerCase().includes("already") || message.toLowerCase().includes("held")
      ? 409
      : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const holdId = searchParams.get("holdId") || "";
  if (holdId) {
    await deleteSpotHold(holdId);
  }
  return NextResponse.json({ ok: true });
}
