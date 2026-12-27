import { NextRequest, NextResponse } from "next/server";
import { attachSessionCookie, sanitizeMember } from "@/lib/auth";
import { markInvoicePaidAndProvision } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      externalId?: string;
      paymentChannel?: string;
    };

    if (!body.externalId) {
      return NextResponse.json({ error: "externalId is required." }, { status: 400 });
    }

    const result = await markInvoicePaidAndProvision(
      body.externalId,
      body.paymentChannel || "QRIS"
    );

    const response = NextResponse.json({
      invoice: result.invoice,
      member: sanitizeMember(result.member),
      createdBooking: result.createdBooking || null,
      createdBookings: result.createdBookings || [],
      depositedSummary: result.depositedSummary,
    });

    await attachSessionCookie(response, result.member);
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not simulate payment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
