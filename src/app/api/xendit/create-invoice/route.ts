import { NextRequest, NextResponse } from "next/server";
import { attachSessionCookie, getCurrentMember, sanitizeMember } from "@/lib/auth";
import { CHECKOUT_ADD_ONS, evaluatePromoCode } from "@/lib/catalog";
import {
  createInvoiceRecord,
  createMember,
  getMemberByEmail,
  getSiteConfig,
  getSpotHold,
  saveMember,
} from "@/lib/redis";
import type { PlanItem } from "@/lib/types";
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
    let plan: PlanItem | undefined = siteConfig.plans.find((p) => p.slug === body.planSlug);

    // Support exact single-invoice multi-date/multi-block Drop In bundle directly from Booking Summary hold
    if (!plan && body.planSlug === "custom-multi-slot" && body.holdId) {
      const hold = await getSpotHold(body.holdId);
      if (!hold) {
        return NextResponse.json(
          { error: "Your spot hold has expired. Please reselect your time slots on /schedule." },
          { status: 400 }
        );
      }
      const totalSlots = hold.items?.length || 1;
      const totalBlocks = hold.blocks?.length || 1;
      const exactTotal = hold.totalDropInIDR || 360000;
      plan = {
        slug: "custom-multi-slot",
        category: "pack",
        name: {
          en: `Selected Studio Sessions (${totalSlots} hrs · ${totalBlocks} ${
            totalBlocks === 1 ? "block" : "blocks"
          })`,
          id: `Sesi Studio Pilihan (${totalSlots} jam · ${totalBlocks} blok)`,
        },
        tagline: {
          en: "Single invoice direct booking for all held time blocks",
          id: "Satu tagihan langsung untuk seluruh blok waktu yang dikunci",
        },
        priceIDR: exactTotal,
        billingCycle: "once",
        validityDays: 30,
        credits: { reformer: 0, yoga: 0, recovery: 0 },
        bookingWindowDays: 365,
        guestPassesPerPeriod: 0,
        freezeAllowance: 0,
        features: [],
      };
    }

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
