"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Search,
  Users,
  X,
} from "lucide-react";
import { getTodayISO, toISODate } from "@/lib/calendar";
import { formatDateLocalized, getPodShortName } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { Booking, StudioSession } from "@/lib/types";

function getTomorrowISO(todayISO: string): string {
  const [y, m, d] = todayISO.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + 1);
  return toISODate(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}

export function AdminFrontDeskBoard({
  bookings,
  initialDate,
  initialSessionId,
  onDateChange,
  onBookingAction,
  onPromoteWaitlist,
}: {
  bookings: Booking[];
  initialDate?: string;
  initialSessionId?: string;
  onDateChange?: (dateISO: string) => void;
  onBookingAction: (
    bookingId: string,
    action: "check_in" | "no_show" | "cancel_refund"
  ) => Promise<void>;
  onPromoteWaitlist: (waitlistId: string) => Promise<void>;
}) {
  const { t, bi, lang } = useLanguage();
  const todayISO = useMemo(() => getTodayISO(), []);
  const tomorrowISO = useMemo(() => getTomorrowISO(todayISO), [todayISO]);

  const [selectedDate, setSelectedDate] = useState<string>(initialDate || todayISO);
  const [daySessions, setDaySessions] = useState<StudioSession[]>([]);
  const [loadingDay, setLoadingDay] = useState<boolean>(true);
  const [selectedSessionId, setSelectedSessionId] = useState<string>(initialSessionId || "");
  const [highlightedSpot, setHighlightedSpot] = useState<number | null>(null);
  const [guestSearch, setGuestSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "checked_in">("all");
  const [batchCheckingIn, setBatchCheckingIn] = useState<boolean>(false);

  // Sync external jump from Timetable Calendar ("Open in Check In")
  useEffect(() => {
    if (initialDate) setSelectedDate(initialDate);
  }, [initialDate]);

  useEffect(() => {
    if (initialSessionId) {
      setSelectedSessionId(initialSessionId);
      setHighlightedSpot(null);
    }
  }, [initialSessionId]);

  const fetchDaySessions = useCallback(async (dateISO: string) => {
    setLoadingDay(true);
    try {
      const res = await fetch(`/api/admin/schedule?date=${encodeURIComponent(dateISO)}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const payload = (await res.json()) as { sessions?: StudioSession[] };
      const activeList = (payload.sessions || []).filter((s) => s.status === "active");
      setDaySessions(activeList);
      setSelectedSessionId((prev) => {
        if (prev && activeList.some((s) => s.id === prev)) return prev;
        const withWaitlistOrBookings =
          activeList.find((s) => s.waitlist.length > 0) ||
          activeList.find((s) => Object.keys(s.bookedSpots).length > 0) ||
          activeList[0];
        return withWaitlistOrBookings?.id || "";
      });
    } finally {
      setLoadingDay(false);
    }
  }, []);

  useEffect(() => {
    void fetchDaySessions(selectedDate);
  }, [selectedDate, fetchDaySessions, bookings]);

  const activeSession = useMemo(() => {
    return daySessions.find((s) => s.id === selectedSessionId) || daySessions[0] || null;
  }, [daySessions, selectedSessionId]);

  // Real booking records for this active session
  const sessionBookings = useMemo(() => {
    if (!activeSession) return [];
    return bookings
      .filter(
        (b) =>
          b.sessionId === activeSession.id ||
          (Array.isArray(b.sessionIds) && b.sessionIds.includes(activeSession.id))
      )
      .sort((a, b) => a.spot - b.spot);
  }, [bookings, activeSession]);

  const bookingBySpot = useMemo(() => {
    const map = new Map<number, Booking>();
    for (const b of sessionBookings) {
      if (b.status !== "cancelled_refunded" && b.status !== "cancelled_late") {
        map.set(b.spot, b);
      }
    }
    return map;
  }, [sessionBookings]);

  const waitingBookings = useMemo(
    () => sessionBookings.filter((b) => b.status === "confirmed"),
    [sessionBookings]
  );

  const filteredRoster = useMemo(() => {
    const q = guestSearch.trim().toLowerCase();
    return sessionBookings.filter((b) => {
      if (highlightedSpot !== null && b.spot !== highlightedSpot) return false;
      if (statusFilter === "pending" && b.status !== "confirmed") return false;
      if (statusFilter === "checked_in" && b.status !== "checked_in") return false;
      if (!q) return true;
      return (
        b.memberName.toLowerCase().includes(q) ||
        b.memberEmail.toLowerCase().includes(q) ||
        b.spotLabel.toLowerCase().includes(q)
      );
    });
  }, [sessionBookings, highlightedSpot, statusFilter, guestSearch]);

  async function handleCheckInAllWaiting() {
    if (waitingBookings.length === 0) return;
    setBatchCheckingIn(true);
    try {
      for (const b of waitingBookings) {
        await onBookingAction(b.id, "check_in");
      }
      await fetchDaySessions(selectedDate);
    } finally {
      setBatchCheckingIn(false);
    }
  }

  async function handleSingleAction(
    bookingId: string,
    action: "check_in" | "no_show" | "cancel_refund"
  ) {
    await onBookingAction(bookingId, action);
    await fetchDaySessions(selectedDate);
  }

  async function handlePromote(waitlistId: string) {
    await onPromoteWaitlist(waitlistId);
    await fetchDaySessions(selectedDate);
  }

  return (
    <div className="space-y-5">
      {/* Top Date Switcher + Session Cards Strip */}
      <section className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
              {t("admin.frontDeskTitle")}
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-ink">
              {formatDateLocalized(selectedDate, lang)}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedDate(todayISO);
                onDateChange?.(todayISO);
                setHighlightedSpot(null);
              }}
              data-testid="frontdesk-date-today"
              className={`rounded-pill px-3.5 min-h-[40px] text-xs font-bold transition-colors ${
                selectedDate === todayISO
                  ? "bg-ink text-oat"
                  : "bg-oat text-ink hover:bg-taupe hover:text-white"
              }`}
            >
              {t("admin.frontDeskToday")}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDate(tomorrowISO);
                onDateChange?.(tomorrowISO);
                setHighlightedSpot(null);
              }}
              data-testid="frontdesk-date-tomorrow"
              className={`rounded-pill px-3.5 min-h-[40px] text-xs font-bold transition-colors ${
                selectedDate === tomorrowISO
                  ? "bg-ink text-oat"
                  : "bg-oat text-ink hover:bg-taupe hover:text-white"
              }`}
            >
              {t("admin.frontDeskTomorrow")}
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-pill bg-oat border border-ink/15 px-3 min-h-[40px] text-xs font-bold text-ink">
              <Calendar className="h-3.5 w-3.5 text-espresso shrink-0" />
              <input
                type="date"
                aria-label={t("admin.frontDeskPickDate")}
                data-testid="frontdesk-date-picker"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                    onDateChange?.(e.target.value);
                    setHighlightedSpot(null);
                  }
                }}
                className="bg-transparent text-xs font-bold text-ink outline-none"
              />
            </label>
          </div>
        </div>

        {/* Clickable Session Cards for Selected Day */}
        {loadingDay ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 rounded-chip bg-oat/60 animate-pulse" />
            ))}
          </div>
        ) : daySessions.length === 0 ? (
          <p className="rounded-chip bg-oat/60 p-4 text-xs sm:text-sm text-ink/70">
            {t("admin.frontDeskNoSessionsDay")}
          </p>
        ) : (
          <div
            data-testid="frontdesk-session-cards"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5"
          >
            {daySessions.map((s) => {
              const isSelected = activeSession?.id === s.id;
              const bookedCount = Object.keys(s.bookedSpots).length;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSelectedSessionId(s.id);
                    setHighlightedSpot(null);
                  }}
                  data-testid={`frontdesk-session-card-${s.id}`}
                  className={`rounded-chip p-3 text-left border transition-all min-h-[80px] flex flex-col justify-between gap-1.5 min-w-0 ${
                    isSelected
                      ? "bg-ink text-oat border-ink"
                      : "bg-cream-soft text-ink border-ink/12 hover:border-espresso hover:bg-oat"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>{s.startTime}</span>
                    </span>
                    {s.waitlist.length > 0 && (
                      <span className="rounded-pill bg-status-warn-bg text-status-warn px-1.5 py-0.5 text-[10px] font-extrabold shrink-0">
                        {s.waitlist.length} {lang === "id" ? "Antre" : "WL"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold leading-snug line-clamp-1">
                    {bi(s.title)}
                  </p>
                  <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                    <span className={isSelected ? "text-taupe uppercase" : "text-espresso uppercase"}>
                      {s.modality}
                    </span>
                    <span className={isSelected ? "text-white" : "text-ink/70"}>
                      {bookedCount}/{s.capacity}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {activeSession && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 8 Cols: Interactive Floor Map + Searchable Roster */}
          <div className="lg:col-span-8 space-y-4 min-w-0">
            {/* Live Studio Floor Map (Beds #1..#12 / Mats / Pods) */}
            <section
              data-testid="frontdesk-floor-map"
              className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-ink/10">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                    {t("admin.frontDeskFloorMapTitle")}
                  </p>
                  <h3 className="text-base sm:text-lg font-extrabold text-ink truncate">
                    {activeSession.startTime} · {bi(activeSession.title)}
                  </h3>
                  <p className="text-xs text-ink/70">
                    {activeSession.instructorName} · {bi(activeSession.room)} ·{" "}
                    {Object.keys(activeSession.bookedSpots).length}/{activeSession.capacity}{" "}
                    {t("admin.frontDeskSpotsBooked")}
                  </p>
                </div>

                {waitingBookings.length > 0 && (
                  <button
                    type="button"
                    disabled={batchCheckingIn}
                    onClick={handleCheckInAllWaiting}
                    data-testid="frontdesk-checkin-all-btn"
                    className="btn-pill-dark text-xs px-4 min-h-[40px] shrink-0"
                  >
                    <CheckCheck className="h-4 w-4" />
                    <span>
                      {t("admin.frontDeskCheckInAll")} ({waitingBookings.length})
                    </span>
                  </button>
                )}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-ink/75">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-oat border border-ink/25" />
                  <span>{t("admin.frontDeskLegendOpen")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-taupe border border-espresso" />
                  <span>{t("admin.frontDeskLegendBooked")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-status-ok" />
                  <span>{t("admin.frontDeskLegendCheckedIn")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-status-err" />
                  <span>{t("admin.frontDeskLegendNoShow")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <AlertTriangle className="h-3 w-3 text-status-warn" />
                  <span>{t("admin.frontDeskLegendInjury")}</span>
                </span>
              </div>

              {/* Floor Map Grid */}
              <div
                className={`grid gap-2 ${
                  activeSession.spotType === "pod"
                    ? "grid-cols-2 sm:grid-cols-4"
                    : "grid-cols-3 sm:grid-cols-4 md:grid-cols-6"
                }`}
              >
                {Array.from({ length: activeSession.capacity }, (_, idx) => {
                  const spotNum = idx + 1;
                  const assignment = activeSession.bookedSpots[String(spotNum)];
                  const booking = bookingBySpot.get(spotNum);
                  const isHighlighted = highlightedSpot === spotNum;
                  const firstName = (
                    booking?.memberName ||
                    assignment?.memberName ||
                    ""
                  ).split(" ")[0];
                  const shortSpotLabel =
                    activeSession.spotType === "pod"
                      ? getPodShortName(spotNum)
                      : `#${spotNum}`;
                  const hasInjury = Boolean(booking?.memberInjuryNotes);

                  let toneClass =
                    "bg-cream-soft border-ink/15 text-ink/55 hover:border-ink/35";
                  if (booking?.status === "checked_in") {
                    toneClass =
                      "bg-status-ok-bg border-status-ok text-status-ok";
                  } else if (booking?.status === "no_show") {
                    toneClass =
                      "bg-status-err-bg border-status-err text-status-err";
                  } else if (assignment || booking) {
                    toneClass =
                      "bg-oat border-espresso text-ink hover:bg-taupe hover:text-white";
                  }

                  return (
                    <button
                      key={spotNum}
                      type="button"
                      disabled={!assignment && !booking}
                      onClick={() =>
                        setHighlightedSpot((prev) =>
                          prev === spotNum ? null : spotNum
                        )
                      }
                      data-testid={`floor-spot-${spotNum}`}
                      className={`relative rounded-chip border p-2 min-h-[60px] flex flex-col items-center justify-center gap-0.5 text-center transition-all ${toneClass} ${
                        isHighlighted ? "ring-2 ring-ink ring-offset-1" : ""
                      } ${!assignment && !booking ? "cursor-default" : "cursor-pointer"}`}
                    >
                      {hasInjury && (
                        <AlertTriangle
                          aria-label={t("admin.frontDeskLegendInjury")}
                          className="h-3 w-3 text-status-warn absolute top-1.5 right-1.5"
                        />
                      )}
                      <span className="text-xs font-extrabold leading-none flex items-center gap-0.5">
                        <span>{shortSpotLabel}</span>
                        {booking?.status === "checked_in" && (
                          <Check className="h-3 w-3 shrink-0" />
                        )}
                      </span>
                      <span className="text-[10px] font-semibold truncate max-w-full">
                        {firstName || t("admin.frontDeskLegendOpen")}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-ink/65">{t("admin.frontDeskFloorMapHint")}</p>
            </section>

            {/* Search & Attendance Status Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search className="h-4 w-4 text-ink/50 absolute left-3.5 top-3" />
                <input
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder={t("admin.frontDeskSearchPlaceholder")}
                  data-testid="frontdesk-guest-search"
                  className="w-full min-h-[42px] rounded-pill border border-ink/20 bg-cream pl-10 pr-4 text-xs sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {(
                  [
                    { id: "all", label: `${t("admin.frontDeskFilterAll")} (${sessionBookings.length})` },
                    { id: "pending", label: `${t("admin.frontDeskFilterPending")} (${waitingBookings.length})` },
                    {
                      id: "checked_in",
                      label: `${t("admin.frontDeskFilterCheckedIn")} (${
                        sessionBookings.filter((b) => b.status === "checked_in").length
                      })`,
                    },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`rounded-pill px-3 min-h-[38px] text-xs font-bold transition-colors ${
                      statusFilter === f.id
                        ? "bg-ink text-oat"
                        : "bg-cream border border-ink/15 text-ink"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}

                {highlightedSpot !== null && (
                  <button
                    type="button"
                    onClick={() => setHighlightedSpot(null)}
                    className="inline-flex items-center gap-1 rounded-pill bg-espresso text-cream px-3 min-h-[38px] text-xs font-bold"
                  >
                    <span>Spot #{highlightedSpot}</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Guest Attendance Roster Cards */}
            {filteredRoster.length === 0 ? (
              <div className="rounded-card bg-cream border border-ink/12 p-6 text-sm text-ink/65 flex items-center gap-2">
                <Users className="h-4 w-4 text-espresso shrink-0" />
                <span>
                  {sessionBookings.length === 0
                    ? lang === "id"
                      ? "Belum ada catatan pesanan member untuk sesi ini."
                      : "No member booking records in this session yet."
                    : t("admin.frontDeskNoMatches")}
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRoster.map((b) => (
                  <div
                    key={b.id}
                    data-testid={`admin-roster-booking-${b.id}`}
                    className={`rounded-card bg-cream border p-4 space-y-3 transition-all ${
                      highlightedSpot === b.spot
                        ? "border-espresso ring-2 ring-espresso/30"
                        : "border-ink/12"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-pill bg-ink text-oat px-2.5 py-0.5 text-xs font-bold">
                            {b.spotLabel}
                          </span>
                          <span className="text-sm font-extrabold text-ink">
                            {b.memberName}
                          </span>
                          <span
                            className={`rounded-pill px-2.5 py-0.5 text-[11px] font-bold ${
                              b.status === "checked_in"
                                ? "bg-status-ok-bg text-status-ok"
                                : b.status === "confirmed"
                                  ? "bg-oat text-espresso"
                                  : "bg-status-err-bg text-status-err"
                            }`}
                          >
                            {b.status === "checked_in"
                              ? t("common.statusCheckedIn")
                              : b.status === "confirmed"
                                ? t("common.statusConfirmed")
                                : b.status === "no_show"
                                  ? t("common.statusNoShow")
                                  : t("common.statusCancelledRefunded")}
                          </span>
                        </div>
                        <p className="text-xs text-ink/65">
                          {b.memberEmail}
                          {b.endTime
                            ? ` · ${b.startTime} ${lang === "id" ? "hingga" : "to"} ${b.endTime}`
                            : ""}
                        </p>
                        {b.memberInjuryNotes && (
                          <p className="inline-flex items-center gap-1 rounded-chip bg-status-warn-bg text-status-warn px-2.5 py-1 text-[11px] font-bold">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {t("admin.injuryAlert")}: {b.memberInjuryNotes}
                            </span>
                          </p>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-status-ok">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t("admin.waiverOk")}
                      </span>
                    </div>

                    {b.status === "confirmed" && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-ink/10">
                        <button
                          type="button"
                          onClick={() => handleSingleAction(b.id, "check_in")}
                          data-testid={`checkin-btn-${b.id}`}
                          className="btn-pill-dark text-xs px-4 min-h-[38px]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{t("admin.checkInBtn")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSingleAction(b.id, "no_show")}
                          className="btn-pill-outline text-xs px-3.5 min-h-[38px]"
                        >
                          {t("admin.noShowBtn")}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSingleAction(b.id, "cancel_refund")}
                          className="inline-flex items-center rounded-pill bg-status-err-bg text-status-err px-3.5 min-h-[38px] text-xs font-bold"
                        >
                          {t("admin.cancelRefundBtn")}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right 4 Cols: Live Waitlist Promotion Panel */}
          <aside className="lg:col-span-4 rounded-card bg-taupe p-4 space-y-3 min-w-0">
            <h3 className="text-sm font-extrabold text-ink">
              {t("admin.waitlistQueueTitle")} ({activeSession.waitlist.length})
            </h3>
            {activeSession.waitlist.length === 0 ? (
              <p className="rounded-photo bg-cream p-4 text-xs text-ink/70">
                {lang === "id"
                  ? "Belum ada member di antrean kelas ini."
                  : "No members waiting for this class."}
              </p>
            ) : (
              activeSession.waitlist.map((wl, idx) => (
                <div
                  key={wl.id}
                  className="rounded-photo bg-cream p-3.5 space-y-2.5"
                >
                  <div>
                    <span className="text-[11px] font-bold text-espresso">
                      #{idx + 1} {lang === "id" ? "Antrean" : "Queue"}
                    </span>
                    <p className="text-sm font-bold text-ink">{wl.memberName}</p>
                    <p className="text-xs text-ink/65">{wl.memberEmail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePromote(wl.id)}
                    data-testid={`promote-waitlist-${wl.id}`}
                    className="btn-pill-primary w-full text-xs min-h-[38px]"
                  >
                    {t("admin.promoteBtn")}
                  </button>
                </div>
              ))
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

