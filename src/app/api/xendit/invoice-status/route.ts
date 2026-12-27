import { NextRequest, NextResponse } from "next/server";
import { sanitizeMember } from "@/lib/auth";
import {
  getBookingById,
  getInvoiceByExternalId,
  getMemberById,
  markInvoicePaidAndProvision,
} from "@/lib/redis";
import type { Booking } from "@/lib/types";
import { fetchXenditInvoiceStatus } from "@/lib/xendit";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const externalId = searchParams.get("ref") || searchParams.get("externalId") || "";
  if (!externalId) {
    return NextResponse.json({ error: "Invoice ref is required." }, { status: 400 });
  }

  const invoice = await getInvoiceByExternalId(externalId);
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  if (invoice.status === "PENDING" && invoice.mode === "xendit_live" && invoice.xenditInvoiceId) {
    const live = await fetchXenditInvoiceStatus(invoice.xenditInvoiceId);
    if (live && live.status === "PAID") {
      const provisioned = await markInvoicePaidAndProvision(
        invoice.externalId,
        live.paymentChannel || invoice.paymentChannel
      );
      return NextResponse.json({
        invoice: provisioned.invoice,
        member: sanitizeMember(provisioned.member),
        createdBooking: provisioned.createdBooking || null,
        createdBookings: provisioned.createdBookings || [],
        depositedSummary: provisioned.depositedSummary,
      });
    }
  }

  const member = await getMemberById(invoice.memberId);
  const bookingIds =
    invoice.createdBookingIds && invoice.createdBookingIds.length > 0
      ? invoice.createdBookingIds
      : invoice.createdBookingId
        ? [invoice.createdBookingId]
        : [];
  const createdBookings = (
    await Promise.all(bookingIds.map((bId) => getBookingById(bId)))
  ).filter((b): b is Booking => Boolean(b));

  return NextResponse.json({
    invoice,
    member: member ? sanitizeMember(member) : null,
    createdBooking: createdBookings[0] || null,
    createdBookings,
  });
}
