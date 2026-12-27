"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  Lock,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { formatDateLocalized, getSpotLabel } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/components/layout/AuthContext";
import type { Booking, SafeMember, StudioSession } from "@/lib/types";

function checkMemberEligible(
  user: SafeMember | null,
  session: StudioSession
): { eligible: boolean; useUnlimited: boolean } {
  if (!user) return { eligible: false, useUnlimited: false };
  const activeUnlimited =
    user.membership.unlimitedClasses && user.membership.status === "active";

  if (session.creditBucket === "reformer") {
    if (user.wallet.reformer >= 1) return { eligible: true, useUnlimited: false };
    if (activeUnlimited) return { eligible: true, useUnlimited: true };
    return { eligible: false, useUnlimited: false };
  }
  if (session.creditBucket === "yoga") {
    if (user.wallet.yoga >= 1) return { eligible: true, useUnlimited: false };
    if (activeUnlimited) return { eligible: true, useUnlimited: true };
    if (user.wallet.reformer >= 1) return { eligible: true, useUnlimited: false };
    return { eligible: false, useUnlimited: false };
  }
  if (user.wallet.recovery >= 1) return { eligible: true, useUnlimited: false };
  return { eligible: false, useUnlimited: false };
}

export function ReformerBedPickerModal({
  session,
  suggestedPlan,
  initialSpot,
  heldSpots = [],
  onSelectSpot,
  onClose,
  onBooked,
}: {
  session: StudioSession;
  suggestedPlan?: string;
  initialSpot?: number;
  heldSpots?: number[];
  onSelectSpot?: (spot: number) => void;
  onClose: () => void;
  onBooked: () => Promise<void>;
}) {
  const { t, bi, lang } = useLanguage();
  const { user, setUser } = useAuth();
  const router = useRouter();

  const [selectedSpot, setSelectedSpot] = useState<number | null>(initialSpot ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const eligibility = checkMemberEligible(user, session);

  const defaultPlanForSession =
    suggestedPlan ||
    (session.modality === "recovery" ? "recovery-single" : "pack-10-signature");

  const pickerHeading =
    session.spotType === "bed"
      ? t("schedule.pickerTitleReformer")
      : session.spotType === "mat"
        ? t("schedule.pickerTitleYoga")
        : t("schedule.pickerTitleRecovery");

  async function handleConfirmOrHold() {
    if (!selectedSpot) return;
    if (onSelectSpot) {
      onSelectSpot(selectedSpot);
      onClose();
      return;
    }
    setErrorMsg("");
    setSubmitting(true);

    try {
      if (user && eligibility.eligible) {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: session.id,
            spot: selectedSpot,
          }),
        });
        const data = (await res.json()) as {
          booking?: Booking;
          member?: SafeMember;
          error?: string;
        };
        if (!res.ok || !data.booking) {
          throw new Error(data.error || "Booking failed.");
        }
        if (data.member) setUser(data.member);
        setConfirmedBooking(data.booking);
        await onBooked();
      } else {
        const res = await fetch("/api/holds", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: session.id,
            spot: selectedSpot,
            planSlug: defaultPlanForSession,
          }),
        });
        const data = (await res.json()) as {
          hold?: { holdId: string };
          error?: string;
        };
        if (!res.ok || !data.hold) {
          throw new Error(data.error || "Could not hold spot.");
        }
        router.push(
          `/checkout?holdId=${encodeURIComponent(data.hold.holdId)}&sessionId=${encodeURIComponent(
            session.id
          )}&spot=${selectedSpot}&plan=${encodeURIComponent(defaultPlanForSession)}`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink/55">
      <div
        role="dialog"
        aria-modal="true"
        data-testid="spot-picker-modal"
        className="w-[calc(100vw-24px)] max-w-xl max-h-[90dvh] flex flex-col rounded-card bg-cream border border-ink/15 overflow-hidden"
      >
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-6 py-4 bg-camel border-b border-ink/12 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
              {formatDateLocalized(session.date, lang)} · {session.startTime} ·{" "}
              {bi(session.room)}
            </p>
            <h3 className="text-base sm:text-lg font-extrabold text-ink truncate">
              {bi(session.title)}
            </h3>
            <p className="text-xs text-ink/75">{session.instructorName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-pill bg-cream text-ink shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Studio Floor Map or Confirmation */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          {confirmedBooking ? (
            <div className="py-4 text-center space-y-4">
              <CheckCircle2 className="h-14 w-14 text-status-ok mx-auto" />
              <div className="space-y-1">
                <h4 className="text-xl font-extrabold text-ink">
                  {t("schedule.bookingConfirmedTitle")}
                </h4>
                <p className="text-sm text-ink/75">{t("schedule.bookingConfirmedDesc")}</p>
              </div>

              <div className="rounded-photo bg-oat border border-ink/12 p-4 text-left space-y-1.5 text-sm">
                <p className="font-extrabold text-ink">{bi(confirmedBooking.sessionTitle)}</p>
                <p className="text-ink/80">
                  {formatDateLocalized(confirmedBooking.date, lang)} ·{" "}
                  {confirmedBooking.startTime} ({confirmedBooking.durationMin}{" "}
                  {t("catalog.min")})
                </p>
                <p className="font-bold text-espresso">{confirmedBooking.spotLabel}</p>
                <p className="text-xs text-ink/65">
                  {confirmedBooking.instructorName} · {bi(confirmedBooking.room)}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <a
                  href={`/api/bookings/${confirmedBooking.id}/ics`}
                  className="btn-pill-outline flex-1 text-xs sm:text-sm"
                >
                  <CalendarPlus className="h-4 w-4" />
                  <span>{t("schedule.downloadIcs")}</span>
                </a>
                <Link href="/member" className="btn-pill-dark flex-1 text-xs sm:text-sm">
                  <Wallet className="h-4 w-4" />
                  <span>{t("schedule.viewWallet")}</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-ink">{pickerHeading}</h4>
                {/* Legend */}
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-espresso bg-cream" />
                    {t("schedule.legendAvailable")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-ink" />
                    {t("schedule.legendSelected")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-camel opacity-60" />
                    {t("schedule.legendBooked")}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-chip bg-status-err-bg text-status-err text-xs font-semibold p-3">
                  {errorMsg}
                </div>
              )}

              {/* REFORMER 12 BED AISLE MAP (2 Columns Left/Right Aisle, Zero Clipping on 375px) */}
              {session.spotType === "bed" && (
                <div className="rounded-photo bg-oat border border-ink/12 p-3.5 sm:p-5 space-y-4">
                  <div className="rounded-pill bg-espresso/90 text-cream py-2 px-4 text-center text-xs font-bold tracking-wide">
                    {t("schedule.instructorPlatform")}
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-5 relative">
                    {/* Left Aisle: Beds 1 to 6 */}
                    <div className="space-y-2.5 min-w-0">
                      <p className="text-[11px] font-bold uppercase text-center text-espresso">
                        {t("schedule.leftAisle")}
                      </p>
                      {[1, 2, 3, 4, 5, 6].map((num) => {
                        const isBooked =
                          Boolean(session.bookedSpots[String(num)]) ||
                          (heldSpots.includes(num) && num !== initialSpot);
                        const isSelected = selectedSpot === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            disabled={isBooked}
                            data-testid={`reformer-bed-${num}`}
                            onClick={() => setSelectedSpot(num)}
                            className={`w-full min-h-[50px] rounded-chip px-3 py-2 flex items-center justify-between text-xs sm:text-sm font-bold transition-colors border ${
                              isBooked
                                ? "bg-camel/50 border-ink/10 text-ink/45 cursor-not-allowed"
                                : isSelected
                                  ? "bg-ink border-ink text-white"
                                  : "bg-cream border-espresso/50 text-ink hover:bg-taupe hover:text-white"
                            }`}
                          >
                            <span>Reformer #{num}</span>
                            {isBooked ? (
                              <Lock className="h-3.5 w-3.5 shrink-0" />
                            ) : isSelected ? (
                              <Check className="h-4 w-4 shrink-0" />
                            ) : (
                              <span className="h-2 w-2 rounded-full bg-status-ok shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Aisle: Beds 7 to 12 */}
                    <div className="space-y-2.5 min-w-0">
                      <p className="text-[11px] font-bold uppercase text-center text-espresso">
                        {t("schedule.rightAisle")}
                      </p>
                      {[7, 8, 9, 10, 11, 12].map((num) => {
                        const isBooked =
                          Boolean(session.bookedSpots[String(num)]) ||
                          (heldSpots.includes(num) && num !== initialSpot);
                        const isSelected = selectedSpot === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            disabled={isBooked}
                            data-testid={`reformer-bed-${num}`}
                            onClick={() => setSelectedSpot(num)}
                            className={`w-full min-h-[50px] rounded-chip px-3 py-2 flex items-center justify-between text-xs sm:text-sm font-bold transition-colors border ${
                              isBooked
                                ? "bg-camel/50 border-ink/10 text-ink/45 cursor-not-allowed"
                                : isSelected
                                  ? "bg-ink border-ink text-white"
                                  : "bg-cream border-espresso/50 text-ink hover:bg-taupe hover:text-white"
                            }`}
                          >
                            <span>Reformer #{num}</span>
                            {isBooked ? (
                              <Lock className="h-3.5 w-3.5 shrink-0" />
                            ) : isSelected ? (
                              <Check className="h-4 w-4 shrink-0" />
                            ) : (
                              <span className="h-2 w-2 rounded-full bg-status-ok shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* YOGA 16 MAT 4x4 MAP */}
              {session.spotType === "mat" && (
                <div className="rounded-photo bg-oat border border-ink/12 p-3.5 sm:p-5 space-y-4">
                  <div className="rounded-pill bg-espresso/90 text-cream py-2 px-4 text-center text-xs font-bold tracking-wide">
                    {t("schedule.instructorPlatform")}
                  </div>
                  <div className="grid grid-cols-4 gap-2 sm:gap-3">
                    {Array.from({ length: session.capacity }, (_, i) => i + 1).map((num) => {
                      const isBooked =
                        Boolean(session.bookedSpots[String(num)]) ||
                        (heldSpots.includes(num) && num !== initialSpot);
                      const isSelected = selectedSpot === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          disabled={isBooked}
                          data-testid={`yoga-mat-${num}`}
                          onClick={() => setSelectedSpot(num)}
                          className={`min-h-[52px] rounded-chip p-2 flex flex-col items-center justify-center gap-0.5 text-xs font-bold border transition-colors ${
                            isBooked
                              ? "bg-camel/50 border-ink/10 text-ink/45 cursor-not-allowed"
                              : isSelected
                                ? "bg-ink border-ink text-white"
                                : "bg-cream border-espresso/50 text-ink hover:bg-taupe hover:text-white"
                          }`}
                        >
                          <span>#{num}</span>
                          {isBooked ? (
                            <Lock className="h-3 w-3" />
                          ) : isSelected ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* RECOVERY 4 PRIVATE POD CARDS */}
              {session.spotType === "pod" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((num) => {
                    const isBooked =
                      Boolean(session.bookedSpots[String(num)]) ||
                      (heldSpots.includes(num) && num !== initialSpot);
                    const isSelected = selectedSpot === num;
                    const label = getSpotLabel("pod", num, lang);
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={isBooked}
                        data-testid={`recovery-pod-${num}`}
                        onClick={() => setSelectedSpot(num)}
                        className={`min-h-[76px] rounded-photo p-4 text-left border flex items-center justify-between gap-3 transition-colors ${
                          isBooked
                            ? "bg-camel/50 border-ink/10 text-ink/45 cursor-not-allowed"
                            : isSelected
                              ? "bg-ink border-ink text-white"
                              : "bg-oat border-espresso/40 text-ink hover:bg-taupe hover:text-white"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase opacity-75">
                            <Sparkles className="h-3 w-3" />
                            45 {t("catalog.min")}
                          </span>
                          <p className="text-sm font-bold leading-snug">{label}</p>
                        </div>
                        {isBooked ? (
                          <Lock className="h-4 w-4 shrink-0" />
                        ) : isSelected ? (
                          <Check className="h-5 w-5 shrink-0" />
                        ) : (
                          <span className="h-2.5 w-2.5 rounded-full bg-status-ok shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Safe Area Bottom Booking Summary Bar */}
        {!confirmedBooking && (
          <div
            className="shrink-0 bg-ink text-oat px-4 sm:px-6 pt-3.5 border-t border-ink/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}
          >
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-oat/70 font-semibold">
                {t("schedule.selectedSpotLabel")}
              </p>
              <p className="text-sm font-bold text-white truncate">
                {selectedSpot
                  ? getSpotLabel(session.spotType, selectedSpot, lang)
                  : t("schedule.noSpotSelected")}
              </p>
            </div>

            <button
              type="button"
              disabled={!selectedSpot || submitting}
              onClick={handleConfirmOrHold}
              data-testid="confirm-or-hold-spot-btn"
              className="btn-pill-white text-xs sm:text-sm px-5 shrink-0 disabled:opacity-45"
            >
              <span>
                {submitting
                  ? t("common.loading")
                  : onSelectSpot
                    ? t("common.save")
                    : user && eligibility.eligible
                      ? eligibility.useUnlimited
                        ? t("schedule.confirmWithUnlimited")
                        : t("schedule.confirmWithCredit")
                      : t("schedule.holdAndCheckout")}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
