"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarPlus, Clock } from "lucide-react";
import { getTodayISO } from "@/lib/calendar";
import { formatDateLocalized } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import {
  MonthCalendar,
  type CalendarDateMarker,
} from "@/components/booking/MonthCalendar";
import type { BiText, Booking, CreditBucket } from "@/lib/types";

export interface MemberWaitlistItem {
  sessionId: string;
  title: BiText;
  modality: CreditBucket;
  date: string;
  startTime: string;
  instructorName: string;
  room: BiText;
  position: number;
  totalWaitlist: number;
}

export function MemberCalendarView({
  bookings,
  waitlists,
  onSelectCancel,
}: {
  bookings: Booking[];
  waitlists: MemberWaitlistItem[];
  onSelectCancel: (booking: Booking) => void;
}) {
  const { t, bi, lang } = useLanguage();
  const todayISO = useMemo(() => getTodayISO(), []);

  // Default to earliest upcoming confirmed booking date, otherwise today
  const defaultDate = useMemo(() => {
    const upcomingDates = bookings
      .filter((b) => b.status === "confirmed" && b.date >= todayISO)
      .map((b) => b.date)
      .sort();
    return upcomingDates[0] || todayISO;
  }, [bookings, todayISO]);

  const [selectedDate, setSelectedDate] = useState<string>(defaultDate);

  // Build color-coded date markers across confirmed, waitlist, and past bookings
  const dateMarkers = useMemo(() => {
    const map: Record<string, CalendarDateMarker> = {};
    for (const b of bookings) {
      if (!map[b.date]) map[b.date] = {};
      if (b.status === "confirmed") {
        map[b.date].primaryDot = true;
      } else {
        map[b.date].mutedDot = true;
      }
    }
    for (const w of waitlists) {
      if (!map[w.date]) map[w.date] = {};
      map[w.date].warningDot = true;
    }
    return map;
  }, [bookings, waitlists]);

  const dayBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [bookings, selectedDate]
  );

  const dayWaitlists = useMemo(
    () =>
      waitlists
        .filter((w) => w.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [waitlists, selectedDate]
  );

  const formattedSelectedDate = useMemo(() => {
    const parts = selectedDate.split("-").map(Number);
    if (parts.length !== 3) return selectedDate;
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return dt.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [selectedDate, lang]);

  const isFutureOrToday = selectedDate >= todayISO;

  return (
    <div
      data-testid="member-calendar-view"
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
    >
      {/* Left: Personal Interactive Month Calendar */}
      <div className="lg:col-span-5 space-y-3 min-w-0">
        <MonthCalendar
          selectedDate={selectedDate}
          onSelectDate={(iso) => setSelectedDate(iso)}
          dateMarkers={dateMarkers}
          title={t("memberPortal.calendarTitle")}
          allowPastDates
          testIdPrefix="member-cal"
        />

        {/* Color-Coded Status Legend */}
        <div className="rounded-card bg-cream border border-ink/12 px-4 py-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-ink/75">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-espresso" />
            <span>{t("memberPortal.calendarLegendConfirmed")}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-status-warn" />
            <span>{t("memberPortal.calendarLegendWaitlist")}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-ink/40" />
            <span>{t("memberPortal.calendarLegendPast")}</span>
          </span>
        </div>
      </div>

      {/* Right: Selected-Date Member Schedule Panel */}
      <section
        data-testid="member-calendar-day-panel"
        className="lg:col-span-7 rounded-card bg-cream border border-ink/12 p-4 sm:p-5 space-y-4 min-w-0"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-ink/10">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
              {t("memberPortal.calendarSelectedDay")}
            </p>
            <h2
              data-testid="member-calendar-date-heading"
              className="text-lg sm:text-xl font-extrabold text-ink leading-tight"
            >
              {formattedSelectedDate}
            </h2>
          </div>

          {isFutureOrToday && (
            <Link
              href={`/schedule?date=${encodeURIComponent(selectedDate)}`}
              data-testid="member-cal-book-date-btn"
              className="btn-pill-outline text-xs px-4 min-h-[38px] self-start sm:self-center shrink-0"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>{t("memberPortal.calendarBookThisDate")}</span>
            </Link>
          )}
        </div>

        {dayBookings.length === 0 && dayWaitlists.length === 0 ? (
          <div className="rounded-photo bg-oat/65 p-6 text-center space-y-3">
            <p className="text-sm font-extrabold text-ink">
              {isFutureOrToday
                ? t("memberPortal.calendarEmptyDayTitle")
                : t("memberPortal.calendarPastDayEmpty")}
            </p>
            {isFutureOrToday && (
              <>
                <p className="text-xs text-ink/70 max-w-md mx-auto">
                  {t("memberPortal.calendarEmptyDayDesc")}
                </p>
                <Link
                  href={`/schedule?date=${encodeURIComponent(selectedDate)}`}
                  data-testid="member-cal-empty-book-cta"
                  className="btn-pill-dark text-xs px-5 min-h-[42px]"
                >
                  <CalendarPlus className="h-4 w-4" />
                  <span>{t("memberPortal.calendarBookThisDate")}</span>
                </Link>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {dayBookings.map((b) => (
              <div
                key={b.id}
                data-testid={`member-cal-booking-${b.id}`}
                className="rounded-photo bg-cream-soft border border-ink/12 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-pill bg-oat px-3 py-0.5 text-xs font-bold text-espresso">
                    {b.spotLabel}
                  </span>
                  <span
                    className={`rounded-pill px-2.5 py-0.5 text-[11px] font-bold ${
                      b.status === "confirmed" || b.status === "checked_in"
                        ? "bg-status-ok-bg text-status-ok"
                        : b.status === "cancelled_refunded"
                          ? "bg-status-warn-bg text-status-warn"
                          : "bg-status-err-bg text-status-err"
                    }`}
                  >
                    {b.status === "confirmed"
                      ? t("common.statusConfirmed")
                      : b.status === "checked_in"
                        ? t("common.statusCheckedIn")
                        : b.status === "no_show"
                          ? t("common.statusNoShow")
                          : b.status === "cancelled_refunded"
                            ? t("common.statusCancelledRefunded")
                            : t("common.statusCancelledLate")}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-extrabold text-ink">
                    {bi(b.sessionTitle)}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink/75">
                    {formatDateLocalized(b.date, lang)} · {b.startTime}
                    {b.endTime ? ` ${lang === "id" ? "hingga" : "to"} ${b.endTime}` : ""}{" "}
                    ({b.durationMin} {t("catalog.min")}) · {b.instructorName} · {bi(b.room)}
                  </p>
                </div>

                {b.status === "confirmed" && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={`/api/bookings/${b.id}/ics`}
                      className="btn-pill-outline text-xs px-3.5 min-h-[38px] bg-cream"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      <span>{t("memberPortal.icsBtn")}</span>
                    </a>
                    <Link
                      href={`/schedule?date=${encodeURIComponent(b.date)}`}
                      className="btn-pill-outline text-xs px-3.5 min-h-[38px] bg-cream"
                    >
                      {t("memberPortal.rescheduleBtn")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => onSelectCancel(b)}
                      className="inline-flex items-center justify-center rounded-pill bg-status-err-bg text-status-err border border-status-err/30 px-3.5 min-h-[38px] text-xs font-bold hover:bg-status-err hover:text-white transition-colors"
                    >
                      {t("memberPortal.cancelBtn")}
                    </button>
                  </div>
                )}
              </div>
            ))}

            {dayWaitlists.map((w) => (
              <div
                key={w.sessionId}
                className="rounded-photo bg-oat/75 border border-status-warn/30 p-4 space-y-1.5"
              >
                <span className="inline-flex items-center gap-1 rounded-pill bg-status-warn-bg text-status-warn px-3 py-0.5 text-xs font-bold">
                  <Clock className="h-3.5 w-3.5" />
                  <span>#{w.position} in Waitlist</span>
                </span>
                <h3 className="text-base font-extrabold text-ink">{bi(w.title)}</h3>
                <p className="text-xs text-ink/75">
                  {formatDateLocalized(w.date, lang)} · {w.startTime} · {w.instructorName} ·{" "}
                  {bi(w.room)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

