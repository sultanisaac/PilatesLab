import { NextRequest, NextResponse } from "next/server";
import { markInvoicePaidAndProvision } from "@/lib/redis";
import { verifyXenditWebhookToken } from "@/lib/xendit";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const token = request.headers.get("x-callback-token");
  if (!verifyXenditWebhookToken(token)) {
    return NextResponse.json({ error: "Invalid webhook token." }, { status: 401 });
  }

  try {
    const payload = (await request.json()) as {
      external_id?: string;
      status?: string;
      payment_channel?: string;
      payment_method?: string;
    };

    if (!payload.external_id) {
      return NextResponse.json({ error: "Missing external_id." }, { status: 400 });
    }

    if (payload.status === "PAID" || payload.status === "SETTLED") {
      const res = await markInvoicePaidAndProvision(
        payload.external_id,
        payload.payment_channel || payload.payment_method || "QRIS"
      );
      return NextResponse.json({ ok: true, status: res.invoice.status });
    }

    return NextResponse.json({ ok: true, ignoredStatus: payload.status || "unknown" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook processing error.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

