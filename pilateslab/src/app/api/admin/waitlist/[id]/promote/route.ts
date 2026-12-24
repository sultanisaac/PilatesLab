import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { promoteWaitlistEntry } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  try {
    const result = await promoteWaitlistEntry(id);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not promote waitlist member.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

