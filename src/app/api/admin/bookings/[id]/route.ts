import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateBookingAttendance } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = (await request.json()) as {
      action?: "check_in" | "no_show" | "cancel_refund";
    };
    if (!body.action) {
      return NextResponse.json({ error: "Action is required." }, { status: 400 });
    }
    const booking = await updateBookingAttendance(id, body.action);
    return NextResponse.json({ booking });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update booking.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

