import { NextResponse } from "next/server";
import { requireMember, sanitizeMember } from "@/lib/auth";
import {
  getAllSessions,
  getMemberBookings,
  getMemberInvoices,
  getMemberLedger,
  getSiteConfig,
} from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET() {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  const [bookings, ledger, invoices, sessions, siteConfig] = await Promise.all([
    getMemberBookings(member.id),
    getMemberLedger(member.id),
    getMemberInvoices(member.id),
    getAllSessions(),
    getSiteConfig(),
  ]);

  const waitlists = sessions
    .filter((s) => s.status === "active" && s.waitlist.some((w) => w.memberId === member.id))
    .map((s) => {
      const idx = s.waitlist.findIndex((w) => w.memberId === member.id);
      return {
        sessionId: s.id,
        title: s.title,
        modality: s.modality,
        date: s.date,
        startTime: s.startTime,
        instructorName: s.instructorName,
        room: s.room,
        position: idx + 1,
        totalWaitlist: s.waitlist.length,
      };
    });

  return NextResponse.json({
    member: sanitizeMember(member),
    bookings,
    waitlists,
    ledger,
    invoices,
    cancellationCutoffHours: siteConfig.cancellationCutoffHours,
  });
}

