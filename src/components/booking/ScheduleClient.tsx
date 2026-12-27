"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import {
  getSlotDropInPriceIDR,
  getTodayISO,
  parseISODate,
  type ContiguousBookingBlock,
  type PickedSlotInput,
} from "@/lib/calendar";
import { formatDateLocalized, formatIDR, getSpotLabel } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/components/layout/AuthContext";
import { FunnelStepper } from "@/components/layout/FunnelStepper";
import type { Booking, Instructor, SafeMember, StudioSession } from "@/lib/types";
import { MonthCalendar } from "./MonthCalendar";
import { HourlySlotGrid } from "./HourlySlotGrid";
import { BookingSummarySidebar } from "./BookingSummarySidebar";
import { ReformerBedPickerModal } from "./ReformerBedPickerModal";
import { WaitlistModal } from "./WaitlistModal";

function pickFirstAvailableSpot(
  session: StudioSession,
  heldSpots: number[],
  preferredSpot?: number
): number | null {
  const unavailable = new Set<number>([
    ...Object.keys(session.bookedSpots).map(Number),
    ...heldSpots,
  ]);
  if (
    preferredSpot &&
    preferredSpot >= 1 &&
    preferredSpot <= session.capacity &&
    !unavailable.has(preferredSpot)
  ) {
    return preferredSpot;
  }
  for (let i = 1; i <= session.capacity; i++) {
    if (!unavailable.has(i)) return i;
  }
  return null;
}

export function ScheduleClient({
  initialDate,
  initialSessions,
  initialHeldBySession,
  instructors,
}: {
  initialDate: string;
  initialSessions: StudioSession[];
  initialHeldBySession: Record<string, number[]>;
  instructors: Instructor[];
}) {
  const { t, bi, lang } = useLanguage();
  const { user, setUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const todayISO = useMemo(() => getTodayISO(), []);
  const dateParam = searchParams.get("date");
  const validInitialDate =
    dateParam && parseISODate(dateParam) && dateParam >= todayISO
      ? dateParam
      : initialDate;

  const initialModalityParam = searchParams.get("modality") || "all";
  const initialInstructorParam = searchParams.get("instructor") || "all";
  const suggestedPlanParam = searchParams.get("plan") || undefined;
  const openSessionIdParam = searchParams.get("sessionId");

  const [selectedDate, setSelectedDate] = useState<string>(validInitialDate);
  const [sessionsByDate, setSessionsByDate] = useState<Record<string, StudioSession[]>>({
    [initialDate]: initialSessions,
  });
  const [heldBySession, setHeldBySession] = useState<Record<string, number[]>>(
    initialHeldBySession
  );
  const [loadingDate, setLoadingDate] = useState(false);

  const [modality, setModality] = useState<string>(initialModalityParam);
  const [instructorId, setInstructorId] = useState<string>(initialInstructorParam);

  // Multi-date / multi-slot Booking Summary selections
  const [pickedSlots, setPickedSlots] = useState<PickedSlotInput[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [summaryError, setSummaryError] = useState("");
  const [confirmedBookings, setConfirmedBookings] = useState<Booking[] | null>(null);

  // Modals
  const [spotCustomizeTarget, setSpotCustomizeTarget] = useState<{
    session: StudioSession;
    blockSessionIds?: string[];
    currentSpot?: number;
  } | null>(null);
  const [directPickerSession, setDirectPickerSession] = useState<StudioSession | null>(null);
  const [waitlistSession, setWaitlistSession] = useState<StudioSession | null>(null);

  const fetchDateSchedule = useCallback(async (dateISO: string, force = false) => {
    if (!force && sessionsByDate[dateISO]) return;
    setLoadingDate(true);
    try {
      const res = await fetch(`/api/schedule?date=${encodeURIComponent(dateISO)}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        sessions: StudioSession[];
        heldBySession?: Record<string, number[]>;
      };
      setSessionsByDate((prev) => ({ ...prev, [dateISO]: data.sessions || [] }));
      if (data.heldBySession) {
        setHeldBySession((prev) => ({ ...prev, ...data.heldBySession }));
      }
    } finally {
      setLoadingDate(false);
    }
  }, [sessionsByDate]);

  useEffect(() => {
    void fetchDateSchedule(selectedDate);
  }, [selectedDate, fetchDateSchedule]);

  // Auto-open single-session picker if ?sessionId= was passed from homepage preview
  useEffect(() => {
    if (!openSessionIdParam) return;
    const list = sessionsByDate[selectedDate] || [];
    const found = list.find((s) => s.id === openSessionIdParam);
    if (!found) return;
    const isFull = Object.keys(found.bookedSpots).length >= found.capacity;
    if (isFull) {
      setWaitlistSession(found);
    } else {
      setDirectPickerSession(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSessionIdParam, selectedDate]);

  const currentDaySessions = sessionsByDate[selectedDate] || [];

  const pickedBySessionId = useMemo(() => {
    const map = new Map<string, PickedSlotInput>();
    for (const s of pickedSlots) {
      map.set(s.sessionId, s);
    }
    return map;
  }, [pickedSlots]);

  const datesWithSelections = useMemo(() => {
    return new Set(pickedSlots.map((s) => s.date));
  }, [pickedSlots]);

  function handleToggleSlot(session: StudioSession) {
    setSummaryError("");
    if (pickedBySessionId.has(session.id)) {
      setPickedSlots((prev) => prev.filter((p) => p.sessionId !== session.id));
      return;
    }

    const held = heldBySession[session.id] || [];
    // Prefer matching spot from an adjacent already-picked slot on same date/modality so contiguous blocks group naturally!
    const adjacentMatch = pickedSlots.find(
      (p) => p.date === session.date && p.modality === session.modality
    );
    const preferred =
      adjacentMatch?.spot ||
      (session.spotType === "bed" ? user?.preferredBed || 5 : 1);

    const openSpot = pickFirstAvailableSpot(session, held, preferred);
    if (!openSpot) {
      setWaitlistSession(session);
      return;
    }

    const newSlot: PickedSlotInput = {
      sessionId: session.id,
      date: session.date,
      startTime: session.startTime,
      durationMin: session.durationMin,
      modality: session.modality,
      title: session.title,
      room: session.room,
      instructorName: session.instructorName,
      spot: openSpot,
      spotLabel: getSpotLabel(session.spotType, openSpot, "en"),
      spotType: session.spotType,
      priceIDR: getSlotDropInPriceIDR(session.modality),
    };

    setPickedSlots((prev) => [...prev, newSlot]);
  }

  function handleRemoveBlock(block: ContiguousBookingBlock) {
    setSummaryError("");
    const toRemove = new Set(block.sessionIds);
    setPickedSlots((prev) => prev.filter((s) => !toRemove.has(s.sessionId)));
  }

  function handleResetAll() {
    setSummaryError("");
    setPickedSlots([]);
  }

  function handleOpenSpotCustomizerForSession(session: StudioSession) {
    const existing = pickedBySessionId.get(session.id);
    setSpotCustomizeTarget({
      session,
      blockSessionIds: [session.id],
      currentSpot: existing?.spot,
    });
  }

  async function handleOpenSpotCustomizerForBlock(block: ContiguousBookingBlock) {
    const firstId = block.sessionIds[0];
    let list = sessionsByDate[block.date];
    if (!list) {
      await fetchDateSchedule(block.date, true);
      list = sessionsByDate[block.date] || [];
    }
    const ses = list.find((s) => s.id === firstId);
    if (!ses) {
      setSelectedDate(block.date);
      return;
    }
    setSpotCustomizeTarget({
      session: ses,
      blockSessionIds: block.sessionIds,
      currentSpot: block.spot,
    });
  }

  function handleApplyCustomSpot(nextSpot: number) {
    if (!spotCustomizeTarget) return;
    const ids = new Set(spotCustomizeTarget.blockSessionIds || [spotCustomizeTarget.session.id]);
    const label = getSpotLabel(spotCustomizeTarget.session.spotType, nextSpot, "en");
    setPickedSlots((prev) =>
      prev.map((slot) =>
        ids.has(slot.sessionId) ? { ...slot, spot: nextSpot, spotLabel: label } : slot
      )
    );
  }

  async function handleConfirmAllWallet() {
    if (pickedSlots.length === 0) return;
    setSummaryError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: pickedSlots.map((s) => ({ sessionId: s.sessionId, spot: s.spot })),
        }),
      });
      const data = (await res.json()) as {
        bookings?: Booking[];
        member?: SafeMember;
        error?: string;
      };
      if (!res.ok || !data.bookings) {
        throw new Error(data.error || "Could not confirm selected bookings.");
      }
      if (data.member) setUser(data.member);
      setConfirmedBookings(data.bookings);
      setPickedSlots([]);
      await fetchDateSchedule(selectedDate, true);
    } catch (err) {
      setSummaryError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleHoldAllAndCheckout() {
    if (pickedSlots.length === 0) return;
    setSummaryError("");
    setSubmitting(true);
    try {
      const planSlug =
        suggestedPlanParam ||
        (pickedSlots.length > 1
          ? "custom-multi-slot"
          : pickedSlots[0].modality === "recovery"
            ? "recovery-single"
            : "pack-10-signature");

      const res = await fetch("/api/holds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: pickedSlots.map((s) => ({ sessionId: s.sessionId, spot: s.spot })),
          planSlug,
        }),
      });
      const data = (await res.json()) as {
        hold?: { holdId: string };
        error?: string;
      };
      if (!res.ok || !data.hold) {
        throw new Error(data.error || "Could not reserve your selected spots.");
      }
      router.push(
        `/checkout?holdId=${encodeURIComponent(data.hold.holdId)}&plan=${encodeURIComponent(
          planSlug
        )}`
      );
    } catch (err) {
      setSummaryError(err instanceof Error ? err.message : "Could not hold spots.");
      await fetchDateSchedule(selectedDate, true);
    } finally {
      setSubmitting(false);
    }
  }

  const totalIDR = pickedSlots.reduce((sum, s) => sum + s.priceIDR, 0);

  return (
    <div className="w-full pb-20 lg:pb-0">
      <FunnelStepper activeStep={2} />

      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("schedule.eyebrow")}
            </p>
            <h1 className="text-[24px] sm:text-[32px] font-extrabold leading-tight text-ink">
              {t("schedule.title")}
            </h1>
            <p className="text-sm text-ink/75">{t("schedule.subtitle")}</p>
          </div>

          {/* Compact Member Wallet or Guest Intro Pill */}
          {user ? (
            <div className="rounded-card bg-cream border border-ink/12 px-4 py-3 flex flex-wrap items-center gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-espresso shrink-0" />
                <span className="text-xs font-bold text-ink">{user.name}:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                <span className="rounded-pill bg-oat px-2.5 py-0.5">
                  Reformer {user.wallet.reformer}
                </span>
                <span className="rounded-pill bg-oat px-2.5 py-0.5">
                  Yoga {user.wallet.yoga}
                </span>
                <span className="rounded-pill bg-oat px-2.5 py-0.5">
                  Recovery {user.wallet.recovery}
                </span>
              </div>
              <Link
                href="/member"
                className="text-xs font-bold text-espresso underline underline-offset-4"
              >
                {t("nav.wallet")}
              </Link>
            </div>
          ) : (
            <div className="rounded-card bg-cream-soft border border-ink/12 px-4 py-3 flex flex-wrap items-center gap-3 shrink-0">
              <Sparkles className="h-4 w-4 text-espresso shrink-0" />
              <Link href="/member/login" className="btn-pill-outline text-xs px-4 min-h-[38px]">
                {t("nav.memberLogin")}
              </Link>
              <Link
                href="/checkout?plan=intro-discovery"
                className="btn-pill-dark text-xs px-4 min-h-[38px]"
              >
                {t("schedule.guestIntroLink")}
              </Link>
            </div>
          )}
        </div>

        {/* Calendly-Style Side-by-Side Layout (Desktop: Calendar Left + Hourly Slots Center + Sticky Summary Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Full Interactive 12-Month Calendar */}
          <div className="lg:col-span-5 xl:col-span-4 min-w-0">
            <MonthCalendar
              selectedDate={selectedDate}
              onSelectDate={(iso) => setSelectedDate(iso)}
              datesWithSelections={datesWithSelections}
            />
          </div>

          {/* Center / Right: Selected Date Header + Compact Hourly Slot Grid */}
          <div className="lg:col-span-7 xl:col-span-5 min-w-0">
            <HourlySlotGrid
              selectedDate={selectedDate}
              sessions={currentDaySessions}
              heldBySession={heldBySession}
              loadingDate={loadingDate}
              instructors={instructors}
              modality={modality}
              setModality={setModality}
              instructorId={instructorId}
              setInstructorId={setInstructorId}
              pickedBySessionId={pickedBySessionId}
              userId={user?.id}
              onToggleSlot={handleToggleSlot}
              onOpenSpotCustomizer={handleOpenSpotCustomizerForSession}
              onOpenWaitlist={(ses) => setWaitlistSession(ses)}
            />
          </div>

          {/* Right Sticky Booking Summary Sidebar */}
          <div className="lg:col-span-12 xl:col-span-3 min-w-0">
            <BookingSummarySidebar
              pickedSlots={pickedSlots}
              selectedDate={selectedDate}
              user={user}
              submitting={submitting}
              errorMsg={summaryError}
              onJumpToDate={(dateISO) => setSelectedDate(dateISO)}
              onRemoveBlock={handleRemoveBlock}
              onResetAll={handleResetAll}
              onCustomizeBlockSpot={handleOpenSpotCustomizerForBlock}
              onConfirmWallet={handleConfirmAllWallet}
              onHoldAndCheckout={handleHoldAllAndCheckout}
            />
          </div>
        </div>
      </div>

      {/* Mobile Compact Safe-Area Bottom Jump Bar when slots are picked */}
      {pickedSlots.length > 0 && (
        <div
          className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-ink text-oat px-4 pt-3 border-t border-ink/20 flex items-center justify-between gap-3"
          style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
        >
          <div className="min-w-0">
            <p className="text-[11px] text-oat/75 font-semibold">
              {pickedSlots.length}{" "}
              {pickedSlots.length === 1 ? t("schedule.hourUnit") : t("schedule.hoursUnit")} ·{" "}
              {t("schedule.summaryTitle")}
            </p>
            <p className="text-sm font-extrabold text-white">{formatIDR(totalIDR)}</p>
          </div>
          <a
            href="#booking-summary-section"
            className="btn-pill-white text-xs px-4 min-h-[40px] shrink-0"
          >
            <span>{t("schedule.summaryTitle")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* Multi-Block Wallet Booking Confirmation Modal */}
      {confirmedBookings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink/55">
          <div
            role="dialog"
            aria-modal="true"
            data-testid="multi-booking-confirmed-modal"
            className="w-[calc(100vw-24px)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-card bg-cream border border-ink/15 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-8 w-8 text-status-ok shrink-0" />
                <div>
                  <h3 className="text-lg font-extrabold text-ink">
                    {t("schedule.summaryMultiConfirmedTitle")}
                  </h3>
                  <p className="text-xs text-ink/70">
                    {t("schedule.summaryMultiConfirmedDesc")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmedBookings(null)}
                aria-label={t("common.close")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-pill bg-oat shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {confirmedBookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-photo bg-oat border border-ink/10 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 text-xs sm:text-sm min-w-0">
                    <p className="font-extrabold text-ink truncate">{bi(b.sessionTitle)}</p>
                    <p className="text-ink/80">
                      {formatDateLocalized(b.date, lang)} · {b.startTime}
                      {b.endTime ? ` to ${b.endTime}` : ""} ·{" "}
                      <strong className="text-espresso">{b.spotLabel}</strong>
                    </p>
                  </div>
                  <a
                    href={`/api/bookings/${b.id}/ics`}
                    className="btn-pill-outline text-[11px] px-3 min-h-[36px] shrink-0"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    <span>.ics</span>
                  </a>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmedBookings(null)}
                className="btn-pill-outline flex-1 text-xs"
              >
                {t("common.close")}
              </button>
              <Link href="/member" className="btn-pill-dark flex-1 text-xs">
                <Wallet className="h-4 w-4" />
                <span>{t("schedule.viewWallet")}</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Visual Bed / Mat / Pod Customizer Modal (for any picked slot/block) */}
      {spotCustomizeTarget && (
        <ReformerBedPickerModal
          session={spotCustomizeTarget.session}
          initialSpot={spotCustomizeTarget.currentSpot}
          heldSpots={heldBySession[spotCustomizeTarget.session.id] || []}
          onSelectSpot={handleApplyCustomSpot}
          onClose={() => setSpotCustomizeTarget(null)}
          onBooked={async () => {
            await fetchDateSchedule(selectedDate, true);
          }}
        />
      )}

      {/* Direct Single-Session Picker (when opened via ?sessionId= link from homepage) */}
      {directPickerSession && (
        <ReformerBedPickerModal
          session={directPickerSession}
          suggestedPlan={suggestedPlanParam}
          heldSpots={heldBySession[directPickerSession.id] || []}
          onClose={() => setDirectPickerSession(null)}
          onBooked={async () => {
            await fetchDateSchedule(selectedDate, true);
          }}
        />
      )}

      {/* Auto Waitlist Modal */}
      {waitlistSession && (
        <WaitlistModal
          session={waitlistSession}
          onClose={() => setWaitlistSession(null)}
          onJoined={async () => {
            await fetchDateSchedule(selectedDate, true);
          }}
        />
      )}
    </div>
  );
}
