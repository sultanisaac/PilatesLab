import { NextRequest, NextResponse } from "next/server";
import { attachSessionCookie, getCurrentMember, sanitizeMember } from "@/lib/auth";
import { CHECKOUT_ADD_ONS, evaluatePromoCode } from "@/lib/catalog";
import {
  createInvoiceRecord,
  createMember,
  getMemberByEmail,
  getSiteConfig,
  saveMember,
} from "@/lib/redis";
import { createXenditInvoice, getAppBaseUrl } from "@/lib/xendit";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      planSlug?: string;
      addOnIds?: string[];
      promoCode?: string;
      holdId?: string;
      paymentChannel?: string;
      waiverSignature?: string;
      account?: {
        name?: string;
        email?: string;
        phone?: string;
        password?: string;
        injuryNotes?: string;
        preferredLang?: "en" | "id";
      };
    };

    const siteConfig = await getSiteConfig();
    const plan = siteConfig.plans.find((p) => p.slug === body.planSlug);
    if (!plan) {
      return NextResponse.json({ error: "Selected plan was not found." }, { status: 400 });
    }

    if (!body.waiverSignature || body.waiverSignature.trim().length < 2) {
      return NextResponse.json(
        { error: "Please complete your digital liability waiver signature." },
        { status: 400 }
      );
    }

    // Resolve or register member account
    let member = await getCurrentMember();
    let newlySignedIn = false;

    if (!member) {
      const acc = body.account;
      if (!acc?.name?.trim() || !acc?.email?.trim() || !acc?.password || acc.password.length < 6) {
        return NextResponse.json(
          { error: "Please provide your name, email, and a password of at least 6 characters." },
          { status: 400 }
        );
      }

      const existing = await getMemberByEmail(acc.email);
      if (existing) {
        return NextResponse.json(
          {
            error:
              "An account with this email already exists. Please sign in at Member Login to continue.",
          },
          { status: 409 }
        );
      }

      member = await createMember({
        name: acc.name,
        email: acc.email,
        phone: acc.phone || "+62 812 0000 0000",
        password: acc.password,
        injuryNotes: acc.injuryNotes,
        preferredLang: acc.preferredLang || "en",
        waiverSignature: body.waiverSignature,
      });
      newlySignedIn = true;
    } else {
      // Update waiver signature & optional injury notes on existing member
      member.waiver = {
        signed: true,
        signatureName: body.waiverSignature.trim(),
        signedAt: new Date().toISOString(),
        version: "PilatesLab Waiver v2.4 (2026)",
      };
      if (body.account?.injuryNotes !== undefined && body.account.injuryNotes.trim()) {
        member.injuryNotes = body.account.injuryNotes.trim();
      }
      await saveMember(member);
    }

    const selectedAddOns = CHECKOUT_ADD_ONS.filter((a) =>
      (body.addOnIds || []).includes(a.id)
    );
    const addOnTotal = selectedAddOns.reduce((sum, a) => sum + a.priceIDR, 0);
    const subtotalIDR = plan.priceIDR + addOnTotal;
    const promo = evaluatePromoCode(body.promoCode, plan, subtotalIDR);
    const discountIDR = promo.valid ? promo.discountIDR : 0;
    const totalIDR = Math.max(10000, subtotalIDR - discountIDR);

    const externalId = `INVPL${new Date().getFullYear()}${String(Date.now()).slice(-5)}`;
    const baseUrl = getAppBaseUrl(request.headers);

    const xenditResult = await createXenditInvoice({
      externalId,
      amountIDR: totalIDR,
      payerEmail: member.email,
      payerName: member.name,
      description: `PilatesLab ${plan.name.en}`,
      successRedirectUrl: `${baseUrl}/checkout?status=success&ref=${externalId}`,
      failureRedirectUrl: `${baseUrl}/checkout?status=failed&ref=${externalId}`,
    });

    const invoice = await createInvoiceRecord({
      externalId,
      xenditInvoiceId: xenditResult.xenditInvoiceId,
      xenditInvoiceUrl: xenditResult.invoiceUrl,
      mode: xenditResult.mode,
      member,
      plan,
      addOns: selectedAddOns,
      promoCode: promo.valid ? promo.code : undefined,
      subtotalIDR,
      discountIDR,
      totalIDR,
      paymentChannel: body.paymentChannel || xenditResult.paymentChannel || "QRIS",
      holdId: body.holdId,
    });

    const response = NextResponse.json({
      invoice,
      mode: xenditResult.mode,
      invoiceUrl: xenditResult.invoiceUrl || null,
      member: sanitizeMember(member),
    });

    if (newlySignedIn) {
      await attachSessionCookie(response, member);
    }

    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

