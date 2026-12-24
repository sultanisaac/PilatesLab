import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, sanitizeMember } from "@/lib/auth";
import { adjustMemberCredits, pushActivity } from "@/lib/redis";
import type { CreditBucket } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = (await request.json()) as {
      bucket?: CreditBucket;
      delta?: number;
      note?: string;
      extendDays?: number;
    };

    const bucket: CreditBucket = body.bucket || "reformer";
    const delta = Number(body.delta);
    if (!Number.isFinite(delta) || delta === 0) {
      return NextResponse.json(
        { error: "Credit delta must be a non zero integer." },
        { status: 400 }
      );
    }

    const noteText =
      body.note?.trim() ||
      (delta > 0 ? "Complimentary Studio Adjustment" : "Admin Balance Adjustment");

    const expiresAt = body.extendDays
      ? new Date(Date.now() + Number(body.extendDays) * 24 * 60 * 60 * 1000).toISOString()
      : undefined;

    const updated = await adjustMemberCredits({
      memberId: id,
      bucket,
      delta,
      type: "admin_adjustment",
      description: {
        en: `Studio Admin: ${noteText}`,
        id: `Admin Studio: ${noteText}`,
      },
      expiresAt,
      source: "Studio Admin Adjustment",
    });

    await pushActivity("admin", {
      en: `Adjusted ${updated.name}'s ${bucket} wallet by ${delta > 0 ? `+${delta}` : delta} (${noteText})`,
      id: `Penyesuaian saldo ${bucket} ${updated.name} sebesar ${delta > 0 ? `+${delta}` : delta} (${noteText})`,
    });

    return NextResponse.json({ member: sanitizeMember(updated) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not adjust credits.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

