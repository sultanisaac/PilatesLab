"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Clock,
  ShieldCheck,
  Sparkles,
  Tag,
  Wallet,
} from "lucide-react";
import { CHECKOUT_ADD_ONS, evaluatePromoCode } from "@/lib/catalog";
import { formatDateLocalized, formatFullDateLocalized, formatIDR } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/components/layout/AuthContext";
import { FunnelStepper } from "@/components/layout/FunnelStepper";
import type {
  Booking,
  Invoice,
  PlanItem,
  SafeMember,
  SpotHold,
  StudioSession,
} from "@/lib/types";
import { XenditSandboxModal } from "./XenditSandboxModal";
import { ReceiptView } from "./ReceiptView";

export function CheckoutClient({ plans }: { plans: PlanItem[] }) {
  const { t, bi, lang } = useLanguage();
  const { user, setUser } = useAuth();
  const searchParams = useSearchParams();

  const planParam = searchParams.get("plan") || "intro-discovery";
  const holdIdParam = searchParams.get("holdId") || "";
  const statusParam = searchParams.get("status");
  const refParam = searchParams.get("ref");

  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    if (planParam === "custom-multi-slot" && holdIdParam) {
      return "custom-multi-slot";
    }
    return plans.some((p) => p.slug === planParam)
      ? planParam
      : plans[0]?.slug || "intro-discovery";
  });
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [promoStatus, setPromoStatus] = useState<"idle" | "valid" | "invalid">("idle");

  // Guest Account Creation Form
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+62 ");
  const [password, setPassword] = useState("");
  const [injuryNotes, setInjuryNotes] = useState("");

  // Digital Waiver E Signature
  const [waiverAgreed, setWaiverAgreed] = useState(false);
  const [waiverSignature, setWaiverSignature] = useState("");

  // Active Hold from Stage 2 (supports single or multi-date / multi-block holds)
  const [holdData, setHoldData] = useState<{
    hold: SpotHold;
    session: StudioSession | null;
  } | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(0);

  // Payment & Receipt States
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [pendingInvoice, setPendingInvoice] = useState<Invoice | null>(null);
  const [paidResult, setPaidResult] = useState<{
    invoice: Invoice;
    createdBooking?: Booking | null;
    createdBookings?: Booking[] | null;
    depositedSummary?: { reformer: number; yoga: number; recovery: number } | null;
  } | null>(null);

  const customHoldPlan = useMemo<PlanItem | null>(() => {
    if (!holdData?.hold) return null;
    const totalSlots = holdData.hold.items?.length || 1;
    const totalBlocks = holdData.hold.blocks?.length || 1;
    const totalPrice = holdData.hold.totalDropInIDR || 360000;
    return {
      slug: "custom-multi-slot",
      category: "pack",
      name: {
        en: `Selected Studio Sessions (${totalSlots} ${
          totalSlots === 1 ? "hr" : "hrs"
        } · ${totalBlocks} ${totalBlocks === 1 ? "block" : "blocks"})`,
        id: `Sesi Studio Pilihan (${totalSlots} jam · ${totalBlocks} blok)`,
      },
      tagline: {
        en: "Single invoice direct booking for all held time blocks",
        id: "Satu tagihan langsung untuk seluruh blok waktu yang dikunci",
      },
      priceIDR: totalPrice,
      billingCycle: "once",
      validityDays: 30,
      credits: { reformer: 0, yoga: 0, recovery: 0 },
      bookingWindowDays: 365,
      guestPassesPerPeriod: 0,
      freezeAllowance: 0,
      features: [],
    };
  }, [holdData]);

  const selectablePlans = useMemo(
    () => (customHoldPlan ? [customHoldPlan, ...plans] : plans),
    [customHoldPlan, plans]
  );

  const selectedPlan = useMemo(
    () => selectablePlans.find((p) => p.slug === selectedSlug) || selectablePlans[0],
    [selectablePlans, selectedSlug]
  );

  // Sync user waiver name if logged in
  useEffect(() => {
    if (user && !waiverSignature) {
      setWaiverSignature(user.name);
      if (user.injuryNotes) setInjuryNotes(user.injuryNotes);
    }
  }, [user, waiverSignature]);

  // Fetch Hold details if coming from /schedule
  useEffect(() => {
    if (!holdIdParam) return;
    let active = true;
    (async () => {
      const res = await fetch(`/api/holds?holdId=${encodeURIComponent(holdIdParam)}`);
      if (!res.ok || !active) return;
      const data = (await res.json()) as {
        hold: SpotHold | null;
        session: StudioSession | null;
      };
      if (data.hold) {
        setHoldData({ hold: data.hold, session: data.session });
        if (planParam === "custom-multi-slot") {
          setSelectedSlug("custom-multi-slot");
        }
        const diff = Math.max(
          0,
          Math.floor((new Date(data.hold.expiresAt).getTime() - Date.now()) / 1000)
        );
        setRemainingSec(diff);
      }
    })();
    return () => {
      active = false;
    };
  }, [holdIdParam, planParam]);

  // Hold Countdown Timer
  useEffect(() => {
    if (remainingSec <= 0) return;
    const timer = setInterval(() => {
      setRemainingSec((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [remainingSec]);

  // Handle Return from Live Xendit Redirect (?status=success&ref=...)
  useEffect(() => {
    if (statusParam !== "success" || !refParam) return;
    (async () => {
      const res = await fetch(
        `/api/xendit/invoice-status?ref=${encodeURIComponent(refParam)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        invoice?: Invoice;
        member?: SafeMember;
        createdBooking?: Booking | null;
        createdBookings?: Booking[] | null;
        depositedSummary?: { reformer: number; yoga: number; recovery: number };
      };
      if (data.invoice && data.invoice.status === "PAID") {
        if (data.member) setUser(data.member);
        setPaidResult({
          invoice: data.invoice,
          createdBooking: data.createdBooking,
          createdBookings: data.createdBookings,
          depositedSummary: data.depositedSummary,
        });
      }
    })();
  }, [statusParam, refParam, setUser]);

  const addOnItems = CHECKOUT_ADD_ONS.filter((a) => selectedAddOns.includes(a.id));
  const addOnTotal = addOnItems.reduce((sum, a) => sum + a.priceIDR, 0);
  const subtotalIDR = (selectedPlan?.priceIDR || 0) + addOnTotal;
  const promoEval = selectedPlan
    ? evaluatePromoCode(appliedPromo, selectedPlan, subtotalIDR)
    : { valid: false, code: "", discountIDR: 0 };
  const discountIDR = promoEval.valid ? promoEval.discountIDR : 0;
  const totalIDR = Math.max(10000, subtotalIDR - discountIDR);

  const expiryPreviewDate = new Date(
    Date.now() + (selectedPlan?.validityDays || 30) * 24 * 60 * 60 * 1000
  ).toISOString();

  function toggleAddOn(id: string) {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleApplyPromo() {
    if (!selectedPlan) return;
    const evalRes = evaluatePromoCode(promoInput, selectedPlan, subtotalIDR);
    if (evalRes.valid) {
      setAppliedPromo(evalRes.code);
      setPromoStatus("valid");
    } else {
      setAppliedPromo("");
      setPromoStatus("invalid");
    }
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!waiverAgreed) {
      setErrorMsg("Please agree to the Digital Liability Waiver and Studio Policy.");
      return;
    }
    if (waiverSignature.trim().length < 2) {
      setErrorMsg("Please type your full name as your digital E Signature.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/xendit/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planSlug: selectedPlan.slug,
          addOnIds: selectedAddOns,
          promoCode: appliedPromo,
          holdId: holdData?.hold.holdId || undefined,
          waiverSignature: waiverSignature.trim(),
          account: user
            ? { injuryNotes }
            : {
                name: fullName,
                email,
                phone,
                password,
                injuryNotes,
                preferredLang: lang,
              },
        }),
      });

      const data = (await res.json()) as {
        invoice?: Invoice;
        mode?: "xendit_live" | "sandbox";
        invoiceUrl?: string | null;
        member?: SafeMember;
        error?: string;
      };

      if (!res.ok || !data.invoice) {
        throw new Error(data.error || "Could not create Xendit invoice.");
      }

      if (data.member) {
        setUser(data.member);
      }

      if (data.mode === "xendit_live" && data.invoiceUrl) {
        window.location.href = data.invoiceUrl;
        return;
      }

      // Open authentic Xendit IDR Sandbox Simulator Modal
      setPendingInvoice(data.invoice);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimulatePaid(paymentChannel: string) {
    if (!pendingInvoice) return;
    const res = await fetch("/api/xendit/simulate-paid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        externalId: pendingInvoice.externalId,
        paymentChannel,
      }),
    });

    const data = (await res.json()) as {
      invoice?: Invoice;
      member?: SafeMember;
      createdBooking?: Booking | null;
      createdBookings?: Booking[] | null;
      depositedSummary?: { reformer: number; yoga: number; recovery: number };
      error?: string;
    };

    if (!res.ok || !data.invoice) {
      setErrorMsg(data.error || "Sandbox simulation failed.");
      setPendingInvoice(null);
      return;
    }

    if (data.member) {
      setUser(data.member);
    }
    setPendingInvoice(null);
    setPaidResult({
      invoice: data.invoice,
      createdBooking: data.createdBooking,
      createdBookings: data.createdBookings,
      depositedSummary: data.depositedSummary,
    });
  }

  const holdMins = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const holdSecs = String(remainingSec % 60).padStart(2, "0");

  return (
    <div className="w-full">
      <FunnelStepper activeStep={3} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12">
        {paidResult ? (
          <ReceiptView
            invoice={paidResult.invoice}
            createdBooking={paidResult.createdBooking}
            createdBookings={paidResult.createdBookings}
            depositedSummary={paidResult.depositedSummary}
          />
        ) : (
          <div className="space-y-6">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-espresso">
                {t("checkout.eyebrow")}
              </p>
              <h1 className="text-[26px] sm:text-[34px] font-extrabold leading-tight text-ink">
                {t("checkout.title")}
              </h1>
              <p className="text-sm text-ink/75">{t("checkout.subtitle")}</p>
            </div>

            {/* Active Held Spot Banner from Stage 2 */}
            {holdData && (
              <div
                data-testid="checkout-hold-banner"
                className="rounded-card bg-espresso text-cream p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    {holdData.hold.blocks && holdData.hold.blocks.length > 1 ? (
                      <p className="text-sm sm:text-base font-extrabold">
                        {t("checkout.holdBannerTitle")} {holdData.hold.blocks.length}{" "}
                        {lang === "id" ? "Blok Waktu" : "Time Blocks"} (
                        {holdData.hold.items?.length || holdData.hold.blocks.length}{" "}
                        {t("schedule.hoursUnit")})
                      </p>
                    ) : holdData.session ? (
                      <p className="text-sm sm:text-base font-extrabold">
                        {t("checkout.holdBannerTitle")} {holdData.hold.spotLabel}{" "}
                        {t("checkout.holdBannerFor")} {bi(holdData.session.title)} (
                        {formatDateLocalized(holdData.session.date, lang)}{" "}
                        {holdData.hold.blocks?.[0]
                          ? `${holdData.hold.blocks[0].startTime} ${
                              lang === "id" ? "hingga" : "to"
                            } ${holdData.hold.blocks[0].endTime}`
                          : holdData.session.startTime}
                        )
                      </p>
                    ) : (
                      <p className="text-sm sm:text-base font-extrabold">
                        {t("checkout.holdBannerTitle")} {holdData.hold.spotLabel}
                      </p>
                    )}
                    <p className="text-xs text-oat">{t("checkout.holdBannerAuto")}</p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-pill bg-cream text-espresso px-4 py-1.5 text-xs font-extrabold shrink-0 self-start sm:self-center">
                    <Clock className="h-4 w-4" />
                    <span>
                      {t("checkout.holdTimerLabel")} {holdMins}:{holdSecs}
                    </span>
                  </div>
                </div>

                {holdData.hold.blocks && holdData.hold.blocks.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-cream/20">
                    {holdData.hold.blocks.map((block) => (
                      <div
                        key={block.blockId}
                        data-testid={`checkout-held-block-${block.blockId}`}
                        className="rounded-chip bg-cream/12 border border-cream/20 px-3 py-2 text-xs flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-cream truncate">
                            {formatDateLocalized(block.date, lang)} · {block.startTime}{" "}
                            {lang === "id" ? "hingga" : "to"} {block.endTime}
                          </p>
                          <p className="text-[11px] text-oat truncate">
                            {bi(block.title)} · {block.spotLabel}
                          </p>
                        </div>
                        <span className="rounded-pill bg-cream text-espresso px-2 py-0.5 text-[10px] font-extrabold shrink-0">
                          {block.slotCount}{" "}
                          {block.slotCount === 1
                            ? t("schedule.hourUnit")
                            : t("schedule.hoursUnit")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <form
              onSubmit={handleCheckoutSubmit}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            >
              {/* Left Column: Checkout Steps */}
              <div className="lg:col-span-7 space-y-5 min-w-0">
                {errorMsg && (
                  <div className="rounded-chip bg-status-err-bg border border-status-err/30 text-status-err p-4 text-sm font-semibold">
                    {errorMsg}
                  </div>
                )}

                {/* 1. Plan / Pack Switcher */}
                <section className="rounded-card bg-cream border border-ink/12 p-5 space-y-3.5">
                  <h2 className="text-base font-extrabold text-ink">
                    {t("checkout.sectionPlan")}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectablePlans.map((p) => {
                      const active = p.slug === selectedPlan?.slug;
                      return (
                        <button
                          key={p.slug}
                          type="button"
                          onClick={() => {
                            setSelectedSlug(p.slug);
                            setPromoStatus("idle");
                          }}
                          data-testid={`checkout-plan-${p.slug}`}
                          className={`rounded-chip p-3.5 text-left border transition-colors min-h-[68px] flex flex-col justify-between ${
                            active
                              ? "bg-ink text-oat border-ink"
                              : "bg-cream-soft text-ink border-ink/15 hover:border-espresso"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs sm:text-sm font-bold leading-snug">
                              {bi(p.name)}
                            </span>
                            {active && <Check className="h-4 w-4 shrink-0 text-oat" />}
                          </div>
                          <span
                            className={`text-sm font-extrabold mt-1 ${
                              active ? "text-white" : "text-espresso"
                            }`}
                          >
                            {formatIDR(p.priceIDR)}
                            {p.billingCycle === "monthly" ? ` ${t("pricing.perMonth")}` : ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 2. Optional Boutique Add Ons */}
                <section className="rounded-card bg-cream border border-ink/12 p-5 space-y-3">
                  <h2 className="text-base font-extrabold text-ink">
                    {t("checkout.sectionAddOns")}
                  </h2>
                  <div className="space-y-2.5">
                    {CHECKOUT_ADD_ONS.map((addOn) => {
                      const checked = selectedAddOns.includes(addOn.id);
                      return (
                        <label
                          key={addOn.id}
                          className={`flex items-center justify-between gap-3 rounded-chip p-3.5 border cursor-pointer min-h-[54px] transition-colors ${
                            checked
                              ? "bg-oat border-espresso"
                              : "bg-white border-ink/12 hover:border-ink/30"
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAddOn(addOn.id)}
                              data-testid={`checkout-addon-${addOn.id}`}
                              className="h-5 w-5 accent-espresso shrink-0"
                            />
                            <span className="text-xs sm:text-sm font-semibold text-ink">
                              {bi(addOn.name)}
                            </span>
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-espresso shrink-0">
                            +{formatIDR(addOn.priceIDR)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Promo Code */}
                <section className="rounded-card bg-cream border border-ink/12 p-5 space-y-3">
                  <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                    <Tag className="h-4 w-4 text-espresso" />
                    <span>{t("checkout.sectionPromo")}</span>
                  </h2>
                  <div className="flex gap-2">
                    <input
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={t("checkout.promoPlaceholder")}
                      data-testid="promo-code-input"
                      className="flex-1 min-w-0 min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      data-testid="apply-promo-btn"
                      className="btn-pill-outline px-5 text-xs shrink-0"
                    >
                      {t("checkout.promoApply")}
                    </button>
                  </div>
                  {promoStatus === "valid" && promoEval.valid && (
                    <p
                      data-testid="promo-success-msg"
                      className="text-xs font-bold text-status-ok"
                    >
                      {t("checkout.promoApplied")}: {promoEval.code} (
                      {formatIDR(promoEval.discountIDR)})
                    </p>
                  )}
                  {promoStatus === "invalid" && (
                    <p className="text-xs font-semibold text-status-err">
                      {t("checkout.promoInvalid")}
                    </p>
                  )}
                </section>

                {/* 4. Member Wallet Account */}
                <section className="rounded-card bg-cream border border-ink/12 p-5 space-y-3.5">
                  <h2 className="text-base font-extrabold text-ink">
                    {t("checkout.sectionAccount")}
                  </h2>
                  {user ? (
                    <div className="rounded-chip bg-oat p-4 space-y-1">
                      <p className="text-xs font-semibold text-espresso">
                        {t("checkout.loggedInAs")}
                      </p>
                      <p className="text-sm font-extrabold text-ink">
                        {user.name} · {user.email}
                      </p>
                      <p className="text-xs text-ink/70">{user.phone}</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1">
                            {t("checkout.fullName")}
                          </label>
                          <input
                            required
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              if (!waiverSignature) setWaiverSignature(e.target.value);
                            }}
                            data-testid="checkout-name-input"
                            className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1">
                            {t("checkout.email")}
                          </label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            data-testid="checkout-email-input"
                            className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1">
                            {t("checkout.phone")}
                          </label>
                          <input
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            data-testid="checkout-phone-input"
                            className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1">
                            {t("checkout.password")}
                          </label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            data-testid="checkout-password-input"
                            className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {t("checkout.injuryNotes")}
                    </label>
                    <input
                      value={injuryNotes}
                      onChange={(e) => setInjuryNotes(e.target.value)}
                      placeholder={t("checkout.injuryPlaceholder")}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                    />
                  </div>
                </section>

                {/* 5. Digital Liability Waiver & E Signature */}
                <section className="rounded-card bg-cream border border-ink/12 p-5 space-y-3.5">
                  <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-espresso" />
                    <span>{t("checkout.sectionWaiver")}</span>
                  </h2>
                  <div className="max-h-36 overflow-y-auto rounded-chip bg-oat p-3.5 text-xs text-ink/80 space-y-2 leading-relaxed border border-ink/10">
                    <p>{t("checkout.waiverSummary1")}</p>
                    <p>{t("checkout.waiverSummary2")}</p>
                    <p>{t("checkout.waiverSummary3")}</p>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-ink">
                    <input
                      type="checkbox"
                      checked={waiverAgreed}
                      onChange={(e) => setWaiverAgreed(e.target.checked)}
                      data-testid="waiver-agree-checkbox"
                      className="h-5 w-5 accent-espresso mt-0.5 shrink-0"
                    />
                    <span className="font-medium leading-snug">{t("checkout.waiverAgree")}</span>
                  </label>

                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {t("checkout.waiverSignLabel")}
                    </label>
                    <input
                      required
                      value={waiverSignature}
                      onChange={(e) => setWaiverSignature(e.target.value)}
                      data-testid="waiver-signature-input"
                      placeholder={fullName || "Your Full Name"}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                    />
                  </div>

                  {waiverSignature.trim() && (
                    <div className="rounded-chip bg-white border border-ink/12 p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-ink/55">
                          {t("checkout.waiverSignPreview")}
                        </p>
                        <p className="font-serif italic text-2xl font-bold text-espresso">
                          {waiverSignature}
                        </p>
                      </div>
                      <span className="text-[11px] text-ink/60">
                        {formatFullDateLocalized(new Date().toISOString(), lang)}
                      </span>
                    </div>
                  )}
                </section>

                {/* 6. Payment Channels & Submit */}
                <section className="rounded-card bg-cream border border-ink/12 p-5 space-y-4">
                  <h2 className="text-base font-extrabold text-ink">
                    {t("checkout.sectionPayment")}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "QRIS",
                      "BCA Virtual Account",
                      "Mandiri · BNI · BRI",
                      "OVO · DANA · GoPay",
                      "Credit / Debit Card",
                    ].map((badge) => (
                      <span
                        key={badge}
                        className="rounded-pill bg-oat px-3 py-1 text-xs font-semibold text-ink"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="checkout-pay-xendit-btn"
                    className="btn-pill-dark w-full text-sm sm:text-base min-h-[52px]"
                  >
                    {submitting
                      ? t("checkout.processing")
                      : `${t("checkout.payBtnPrefix")} ${formatIDR(totalIDR)} ${t(
                          "checkout.payBtnSuffix"
                        )}`}
                  </button>
                </section>
              </div>

              {/* Right Column: Sticky Order Summary */}
              <aside className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
                <div className="rounded-card bg-taupe p-5 space-y-4">
                  <h2 className="text-lg font-extrabold text-ink">
                    {t("checkout.summaryTitle")}
                  </h2>

                  <div className="rounded-photo bg-cream p-4 sm:p-5 space-y-4">
                    {selectedPlan && (
                      <div className="space-y-2 pb-3 border-b border-ink/10">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-ink">
                              {bi(selectedPlan.name)}
                            </p>
                            <p className="text-xs text-ink/70">
                              {bi(selectedPlan.tagline)}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-ink shrink-0">
                            {formatIDR(selectedPlan.priceIDR)}
                          </span>
                        </div>

                        {addOnItems.map((a) => (
                          <div
                            key={a.id}
                            className="flex items-center justify-between gap-2 text-xs text-ink/80"
                          >
                            <span>+ {bi(a.name)}</span>
                            <span className="font-semibold shrink-0">
                              {formatIDR(a.priceIDR)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center justify-between text-ink/75">
                        <span>{t("checkout.subtotal")}</span>
                        <span>{formatIDR(subtotalIDR)}</span>
                      </div>
                      {discountIDR > 0 && (
                        <div className="flex items-center justify-between text-status-ok font-semibold">
                          <span>
                            {t("checkout.discount")} ({promoEval.code})
                          </span>
                          <span>{formatIDR(discountIDR)}</span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-ink/12 flex items-center justify-between text-lg font-extrabold text-espresso">
                        <span>{t("checkout.totalDue")}</span>
                        <span data-testid="checkout-total-idr">{formatIDR(totalIDR)}</span>
                      </div>
                    </div>

                    {holdData?.hold.blocks && holdData.hold.blocks.length > 0 && (
                      <div className="rounded-chip bg-oat/75 border border-ink/10 p-3 space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                          {t("schedule.summaryBlocksLabel")} ({holdData.hold.blocks.length})
                        </p>
                        <div className="space-y-1.5">
                          {holdData.hold.blocks.map((block) => (
                            <div
                              key={block.blockId}
                              className="flex items-start justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-ink truncate">
                                  {formatDateLocalized(block.date, lang)} · {block.startTime}{" "}
                                  {lang === "id" ? "hingga" : "to"} {block.endTime}
                                </p>
                                <p className="text-[11px] text-ink/70 truncate">
                                  {bi(block.title)} · {block.spotLabel}
                                </p>
                              </div>
                              <span className="font-bold text-espresso shrink-0">
                                {formatIDR(block.totalPriceIDR)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedPlan && (
                      <div className="rounded-chip bg-oat p-3.5 space-y-1.5 text-xs">
                        {selectedPlan.slug === "custom-multi-slot" && holdData ? (
                          <>
                            <p className="font-bold text-espresso flex items-center gap-1.5">
                              <Wallet className="h-3.5 w-3.5" />
                              <span>
                                {lang === "id"
                                  ? "Konfirmasi Langsung Blok Waktu"
                                  : "Direct Multi Block Confirmation"}
                              </span>
                            </p>
                            <p className="font-semibold text-ink">
                              {lang === "id"
                                ? `${holdData.hold.blocks?.length || 1} blok waktu (${
                                    holdData.hold.items?.length || 1
                                  } jam) otomatis terkonfirmasi dalam satu tagihan Xendit IDR.`
                                : `${holdData.hold.blocks?.length || 1} time ${
                                    (holdData.hold.blocks?.length || 1) === 1 ? "block" : "blocks"
                                  } (${
                                    holdData.hold.items?.length || 1
                                  } hrs) confirmed automatically on a single Xendit IDR invoice.`}
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="font-bold text-espresso flex items-center gap-1.5">
                              <Wallet className="h-3.5 w-3.5" />
                              <span>{t("checkout.creditsDeposited")}</span>
                            </p>
                            <p className="font-semibold text-ink">
                              {selectedPlan.credits.unlimitedClasses
                                ? `${t("pricing.unlimited")} Reformer & Yoga`
                                : `${selectedPlan.credits.reformer} Reformer / Yoga`}
                              {selectedPlan.credits.recovery > 0
                                ? ` + ${selectedPlan.credits.recovery} Recovery`
                                : ""}
                            </p>
                            <p className="text-ink/65">
                              {t("checkout.validityLabel")}:{" "}
                              {formatFullDateLocalized(expiryPreviewDate, lang)}
                            </p>
                          </>
                        )}
                      </div>
                    )}

                    <ul className="space-y-1.5 text-xs text-ink/75">
                      <li className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-espresso shrink-0" />
                        <span>{t("checkout.guarantee1")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-espresso shrink-0" />
                        <span>{t("checkout.guarantee2")}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </aside>
            </form>
          </div>
        )}
      </div>

      {/* Xendit Sandbox Payment Simulator Modal */}
      {pendingInvoice && (
        <XenditSandboxModal
          invoice={pendingInvoice}
          onClose={() => setPendingInvoice(null)}
          onSimulatePaid={handleSimulatePaid}
        />
      )}
    </div>
  );
}

