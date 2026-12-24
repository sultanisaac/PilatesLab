import { NextRequest, NextResponse } from "next/server";
import { requireMember } from "@/lib/auth";
import { cancelBookingAndProcessWaitlist, getBookingById } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  const { id } = await context.params;
  const existing = await getBookingById(id);
  if (!existing) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  if (existing.memberId !== member.id && member.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const result = await cancelBookingAndProcessWaitlist({
      bookingId: id,
      forceRefund: false,
    });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not cancel booking.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

