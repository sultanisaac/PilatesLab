import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getInvoiceById, markInvoicePaidAndProvision } from "@/lib/redis";
import { fetchXenditInvoiceStatus } from "@/lib/xendit";

export const dynamic = "force-dynamic";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  const invoice = await getInvoiceById(id);
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  if (invoice.status === "PAID") {
    return NextResponse.json({ invoice, synced: true });
  }

  if (invoice.mode === "xendit_live" && invoice.xenditInvoiceId) {
    const live = await fetchXenditInvoiceStatus(invoice.xenditInvoiceId);
    if (live?.status === "PAID") {
      const res = await markInvoicePaidAndProvision(
        invoice.externalId,
        live.paymentChannel || invoice.paymentChannel
      );
      return NextResponse.json({ invoice: res.invoice, synced: true });
    }
    return NextResponse.json({ invoice, synced: true });
  }

  // In Sandbox mode, admin sync settles pending sandbox invoice for testing
  const res = await markInvoicePaidAndProvision(invoice.externalId, "QRIS");
  return NextResponse.json({ invoice: res.invoice, synced: true });
}

