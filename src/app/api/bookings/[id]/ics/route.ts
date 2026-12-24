import { NextRequest, NextResponse } from "next/server";
import { requireMember } from "@/lib/auth";
import { getBookingById } from "@/lib/redis";

export const dynamic = "force-dynamic";

function formatICSDate(dateStr: string, timeStr: string, addMinutes = 0): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, (hh || 0) - 7, (mm || 0) + addMinutes, 0));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(
    dt.getUTCHours()
  )}${pad(dt.getUTCMinutes())}00Z`;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  const { id } = await context.params;
  const booking = await getBookingById(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  if (booking.memberId !== member.id && member.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const dtStart = formatICSDate(booking.date, booking.startTime, 0);
  const dtEnd = formatICSDate(booking.date, booking.startTime, booking.durationMin);
  const dtStamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID://PilatesLab Jakarta//Studio Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${booking.id}@pilateslab.id`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:PilatesLab: ${booking.sessionTitle.en} (${booking.spotLabel})`,
    `LOCATION:PilatesLab Senopati, Jl. Senopati Raya No. 68, Jakarta Selatan (${booking.room.en})`,
    `DESCRIPTION:Instructor: ${booking.instructorName} | Assigned Spot: ${booking.spotLabel} | Grip socks required for Reformer classes. Free cancellation up to 12 hours before start.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(icsLines, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="pilateslab_${booking.id}.ics"`,
    },
  });
}

