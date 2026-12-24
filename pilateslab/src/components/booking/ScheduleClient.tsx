"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Calendar, Clock, Filter, Sparkles, Users, Wallet } from "lucide-react";
import { formatDateLocalized } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/components/layout/AuthContext";
import { FunnelStepper } from "@/components/layout/FunnelStepper";
import type { Instructor, StudioSession } from "@/lib/types";
import { ReformerBedPickerModal } from "./ReformerBedPickerModal";
import { WaitlistModal } from "./WaitlistModal";

export function ScheduleClient({
  initialSessions,
  instructors,
}: {
  initialSessions: StudioSession[];
  instructors: Instructor[];
}) {
  const { t, bi, lang } = useLanguage();
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const [sessions, setSessions] = useState<StudioSession[]>(initialSessions);

  // Build unique sorted 7 day date list from active sessions
  const availableDates = useMemo(() => {
    const set = new Set<string>();
    sessions
      .filter((s) => s.status === "active")
      .forEach((s) => set.add(s.date));
    return Array.from(set).sort().slice(0, 7);
  }, [sessions]);

  const initialDateParam = searchParams.get("date");
  const initialModalityParam = searchParams.get("modality") || "all";
  const initialInstructorParam = searchParams.get("instructor") || "all";
  const suggestedPlanParam = searchParams.get("plan") || undefined;
  const openSessionIdParam = searchParams.get("sessionId");

  const [selectedDate, setSelectedDate] = useState<string>(
    initialDateParam && availableDates.includes(initialDateParam)
      ? initialDateParam
      : availableDates[0] || ""
  );
  const [modality, setModality] = useState<string>(initialModalityParam);
  const [instructorId, setInstructorId] = useState<string>(initialInstructorParam);
  const [level, setLevel] = useState<string>("all");

  const [pickerSession, setPickerSession] = useState<StudioSession | null>(null);
  const [waitlistSession, setWaitlistSession] = useState<StudioSession | null>(null);

  const reloadSchedule = useCallback(async () => {
    const res = await fetch("/api/schedule", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { sessions: StudioSession[] };
      setSessions(data.sessions || []);
    }
  }, []);

  // Auto-open session modal if ?sessionId= was passed from homepage preview
  useEffect(() => {
    if (!openSessionIdParam) return;
    const found = sessions.find((s) => s.id === openSessionIdParam);
    if (!found) return;
    setSelectedDate(found.date);
    const isFull = Object.keys(found.bookedSpots).length >= found.capacity;
    if (isFull) {
      setWaitlistSession(found);
    } else {
      setPickerSession(found);
    }
    // Only on initial param load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSessionIdParam]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (s.status !== "active") return false;
      if (selectedDate && s.date !== selectedDate) return false;
      if (modality !== "all" && s.modality !== modality) return false;
      if (instructorId !== "all" && s.instructorId !== instructorId) return false;
      if (level !== "all" && s.level !== level) return false;
      return true;
    });
  }, [sessions, selectedDate, modality, instructorId, level]);

  return (
    <div className="w-full">
      <FunnelStepper activeStep={2} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("schedule.eyebrow")}
            </p>
            <h1 className="text-[26px] sm:text-[34px] font-extrabold leading-tight text-ink">
              {t("schedule.title")}
            </h1>
            <p className="text-sm text-ink/75">{t("schedule.subtitle")}</p>
          </div>
        </div>

        {/* Live Member Credit Banner or Guest Prompt */}
        {user ? (
          <div className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 rounded-full bg-espresso text-cream flex items-center justify-center shrink-0">
                <Wallet className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-espresso">
                  {t("schedule.memberWalletBanner")} · {user.name}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs sm:text-sm font-bold text-ink">
                  <span className="rounded-pill bg-oat px-3 py-0.5">
                    Reformer: {user.wallet.reformer}
                  </span>
                  <span className="rounded-pill bg-oat px-3 py-0.5">
                    Yoga: {user.wallet.yoga}
                  </span>
                  <span className="rounded-pill bg-oat px-3 py-0.5">
                    Recovery: {user.wallet.recovery}
                  </span>
                  {user.membership.unlimitedClasses && user.membership.status === "active" && (
                    <span className="rounded-pill bg-status-ok-bg text-status-ok px-3 py-0.5">
                      {t("memberPortal.unlimitedBadge")}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Link href="/member" className="btn-pill-outline text-xs shrink-0">
              {t("schedule.viewWallet")}
            </Link>
          </div>
        ) : (
          <div className="rounded-card bg-cream-soft border border-ink/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="text-sm font-bold text-ink flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-espresso shrink-0" />
                <span>{t("schedule.guestBannerTitle")}</span>
              </p>
              <p className="text-xs sm:text-sm text-ink/75">{t("schedule.guestBannerDesc")}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href="/member/login" className="btn-pill-outline text-xs px-4">
                {t("nav.memberLogin")}
              </Link>
              <Link
                href="/checkout?plan=intro-discovery"
                className="btn-pill-dark text-xs px-4"
              >
                {t("schedule.guestIntroLink")}
              </Link>
            </div>
          </div>
        )}

        {/* 7 Day Interactive Date Selector Strip (Horizontal snap rail on mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 snap-x">
          {availableDates.map((d) => {
            const active = d === selectedDate;
            const label = formatDateLocalized(d, lang);
            return (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDate(d)}
                data-testid={`date-pill-${d}`}
                className={`snap-start shrink-0 rounded-pill px-4 sm:px-5 min-h-[46px] text-xs sm:text-sm font-bold transition-colors border ${
                  active
                    ? "bg-ink text-oat border-ink"
                    : "bg-cream text-ink border-ink/15 hover:bg-taupe hover:text-white"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 opacity-80" />
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Modality Pills + Instructor & Level Filters */}
        <div className="rounded-card bg-cream border border-ink/12 p-4 space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 snap-x">
            {(
              [
                { id: "all", label: t("schedule.modalityAll") },
                { id: "reformer", label: t("schedule.modalityReformer") },
                { id: "yoga", label: t("schedule.modalityYoga") },
                { id: "recovery", label: t("schedule.modalityRecovery") },
              ] as const
            ).map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => setModality(mod.id)}
                data-testid={`modality-filter-${mod.id}`}
                className={`snap-start shrink-0 rounded-pill px-4 min-h-[42px] text-xs sm:text-sm font-semibold transition-colors ${
                  modality === mod.id
                    ? "bg-espresso text-cream"
                    : "bg-oat text-ink hover:bg-taupe hover:text-white"
                }`}
              >
                {mod.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="flex items-center gap-2 min-w-0">
              <Filter className="h-4 w-4 text-espresso shrink-0" />
              <select
                aria-label="Instructor filter"
                value={instructorId}
                onChange={(e) => setInstructorId(e.target.value)}
                className="w-full min-h-[44px] rounded-chip border border-ink/15 bg-white px-3 text-sm text-ink"
              >
                <option value="all">{t("schedule.instructorAll")}</option>
                {instructors.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <select
                aria-label="Level filter"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full min-h-[44px] rounded-chip border border-ink/15 bg-white px-3 text-sm text-ink"
              >
                <option value="all">{t("schedule.levelAll")}</option>
                <option value="beginner">{t("schedule.levelBeginner")}</option>
                <option value="all">{t("schedule.levelAllLevels")}</option>
                <option value="intermediate">{t("schedule.levelIntermediate")}</option>
                <option value="specialized">{t("schedule.levelSpecialized")}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Session Rows */}
        {filteredSessions.length === 0 ? (
          <div className="rounded-card bg-cream border border-ink/12 p-10 text-center space-y-3">
            <p className="text-sm font-medium text-ink/75">{t("schedule.noSessions")}</p>
            <button
              type="button"
              onClick={() => {
                setModality("all");
                setInstructorId("all");
                setLevel("all");
              }}
              className="btn-pill-outline text-xs"
            >
              {t("schedule.clearFilters")}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSessions.map((ses) => {
              const bookedCount = Object.keys(ses.bookedSpots).length;
              const spotsLeft = Math.max(0, ses.capacity - bookedCount);
              const isFull = spotsLeft === 0;
              const userBooking = user
                ? Object.entries(ses.bookedSpots).find(
                    ([, assign]) => assign.memberId === user.id
                  )
                : null;
              const userOnWaitlist = user
                ? ses.waitlist.findIndex((w) => w.memberId === user.id)
                : -1;

              const creditLabel =
                ses.creditBucket === "reformer"
                  ? t("schedule.reformerCredit")
                  : ses.creditBucket === "yoga"
                    ? t("schedule.yogaCredit")
                    : t("schedule.recoveryCredit");

              const ctaLabel = isFull
                ? t("preview.joinWaitlist")
                : ses.spotType === "bed"
                  ? t("preview.pickSpot")
                  : ses.spotType === "mat"
                    ? t("preview.pickMat")
                    : t("preview.pickPod");

              return (
                <article
                  key={ses.id}
                  data-testid={`session-card-${ses.id}`}
                  className="rounded-card bg-taupe p-4 sm:p-5"
                >
                  <div className="rounded-photo bg-cream p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Time + Info */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                      <div className="sm:w-28 shrink-0 flex sm:flex-col items-baseline sm:items-start gap-2 sm:gap-0.5 sm:border-r sm:border-ink/12 sm:pr-4">
                        <span className="text-xl sm:text-2xl font-extrabold text-ink">
                          {ses.startTime}
                        </span>
                        <span className="text-xs font-semibold text-ink/60 inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {ses.durationMin} {t("catalog.min")}
                        </span>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-pill bg-oat px-2.5 py-0.5 text-[11px] font-bold uppercase text-espresso">
                            {ses.modality}
                          </span>
                          <span className="rounded-pill bg-cream-soft border border-ink/10 px-2.5 py-0.5 text-[11px] font-semibold text-ink/75">
                            {bi(ses.levelLabel)}
                          </span>
                          <span className="text-[11px] font-semibold text-ink/65">
                            {creditLabel}
                          </span>
                        </div>
                        <h2 className="text-base sm:text-lg font-extrabold text-ink leading-snug">
                          {bi(ses.title)}
                        </h2>
                        <p className="text-xs sm:text-sm text-ink/75">
                          {ses.instructorName} · {bi(ses.room)}
                        </p>
                      </div>
                    </div>

                    {/* Availability + Action CTA */}
                    <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end justify-between gap-2.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-ink/10">
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <Users className="h-4 w-4 text-espresso shrink-0" />
                        {isFull ? (
                          <span className="rounded-pill bg-status-err-bg text-status-err px-2.5 py-0.5">
                            {t("preview.fullLabel")} · {ses.waitlist.length}{" "}
                            {t("preview.waitlistCount")}
                          </span>
                        ) : (
                          <span className="rounded-pill bg-status-ok-bg text-status-ok px-2.5 py-0.5">
                            {spotsLeft} / {ses.capacity} {t("preview.spotsLeftLabel")}
                          </span>
                        )}
                      </div>

                      {userBooking ? (
                        <Link
                          href="/member"
                          className="btn-pill-outline text-xs px-5 bg-status-ok-bg border-status-ok text-status-ok"
                        >
                          {t("schedule.alreadyBooked")} (#{userBooking[0]})
                        </Link>
                      ) : userOnWaitlist >= 0 ? (
                        <Link
                          href="/member"
                          className="btn-pill-outline text-xs px-5 bg-status-warn-bg border-status-warn text-status-warn"
                        >
                          {t("schedule.onWaitlistBadge")} (#{userOnWaitlist + 1})
                        </Link>
                      ) : isFull ? (
                        <button
                          type="button"
                          onClick={() => setWaitlistSession(ses)}
                          data-testid={`open-waitlist-${ses.id}`}
                          className="btn-pill-outline text-xs px-5"
                        >
                          {ctaLabel}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPickerSession(ses)}
                          data-testid={`open-picker-${ses.id}`}
                          className="btn-pill-dark text-xs px-5"
                        >
                          {ctaLabel}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Visual Reformer / Yoga / Recovery Spot Picker Modal */}
      {pickerSession && (
        <ReformerBedPickerModal
          session={pickerSession}
          suggestedPlan={suggestedPlanParam}
          onClose={() => setPickerSession(null)}
          onBooked={reloadSchedule}
        />
      )}

      {/* Waitlist Modal */}
      {waitlistSession && (
        <WaitlistModal
          session={waitlistSession}
          onClose={() => setWaitlistSession(null)}
          onJoined={reloadSchedule}
        />
      )}
    </div>
  );
}

