import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  createInvoiceRecord,
  getAllInvoices,
  getMemberById,
  getSiteConfig,
  pushActivity,
} from "@/lib/redis";
import { createXenditInvoice, getAppBaseUrl } from "@/lib/xendit";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const invoices = await getAllInvoices();
  return NextResponse.json({ invoices });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      memberId?: string;
      planSlug?: string;
      customAmountIDR?: number;
      description?: string;
    };

    if (!body.memberId) {
      return NextResponse.json({ error: "Member is required." }, { status: 400 });
    }
    const [member, config] = await Promise.all([
      getMemberById(body.memberId),
      getSiteConfig(),
    ]);
    if (!member) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const plan =
      config.plans.find((p) => p.slug === body.planSlug) ||
      config.plans.find((p) => p.slug === "private-assessment") ||
      config.plans[0];

    const amountIDR =
      body.customAmountIDR && Number(body.customAmountIDR) >= 10000
        ? Math.round(Number(body.customAmountIDR))
        : plan.priceIDR;

    const externalId = `INVPL${new Date().getFullYear()}${String(Date.now()).slice(-5)}`;
    const baseUrl = getAppBaseUrl(request.headers);

    const xenditRes = await createXenditInvoice({
      externalId,
      amountIDR,
      payerEmail: member.email,
      payerName: member.name,
      description: body.description?.trim() || `PilatesLab ${plan.name.en}`,
      successRedirectUrl: `${baseUrl}/checkout?status=success&ref=${externalId}`,
      failureRedirectUrl: `${baseUrl}/checkout?status=failed&ref=${externalId}`,
    });

    const invoice = await createInvoiceRecord({
      externalId,
      xenditInvoiceId: xenditRes.xenditInvoiceId,
      xenditInvoiceUrl: xenditRes.invoiceUrl,
      mode: xenditRes.mode,
      member,
      plan: body.description?.trim()
        ? {
            ...plan,
            name: { en: body.description.trim(), id: body.description.trim() },
          }
        : plan,
      addOns: [],
      subtotalIDR: amountIDR,
      discountIDR: 0,
      totalIDR: amountIDR,
      paymentChannel: "Xendit Custom Invoice",
    });

    await pushActivity("admin", {
      en: `Issued custom IDR invoice ${externalId} (Rp ${amountIDR.toLocaleString("id-ID")}) for ${member.name}`,
      id: `Menerbitkan tagihan IDR kustom ${externalId} (Rp ${amountIDR.toLocaleString("id-ID")}) untuk ${member.name}`,
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not issue invoice.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

