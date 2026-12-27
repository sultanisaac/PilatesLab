"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import {
  buildMondayFirstMonthGrid,
  getAllowedYearMonthRange,
  getTodayISO,
  isMonthInRange,
  pad2,
  parseISODate,
  validateTypedDate,
  type DateValidationError,
} from "@/lib/calendar";
import { useLanguage } from "@/lib/i18n/context";

const MONTH_NAMES = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  id: [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ],
};

const WEEKDAYS_MON_FIRST = {
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  id: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
};

export interface CalendarDateMarker {
  primaryDot?: boolean;
  warningDot?: boolean;
  mutedDot?: boolean;
}

export function MonthCalendar({
  selectedDate,
  onSelectDate,
  datesWithSelections,
  dateMarkers,
  title,
  allowPastDates = false,
  testIdPrefix = "calendar",
}: {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  datesWithSelections?: Set<string>;
  dateMarkers?: Record<string, CalendarDateMarker>;
  title?: string;
  allowPastDates?: boolean;
  testIdPrefix?: string;
}) {
  const { t, lang } = useLanguage();
  const todayISO = useMemo(() => getTodayISO(), []);
  const range = useMemo(() => {
    const base = getAllowedYearMonthRange(todayISO);
    if (!allowPastDates) return base;
    const minYear = base.minYear - 1;
    const years: number[] = [];
    for (let y = minYear; y <= base.maxYear; y++) years.push(y);
    return { ...base, minYear, minMonth: 1, years };
  }, [todayISO, allowPastDates]);

  const parsedSelected = parseISODate(selectedDate) || parseISODate(todayISO)!;
  const [viewYear, setViewYear] = useState(parsedSelected.year);
  const [viewMonth, setViewMonth] = useState(parsedSelected.month);

  // Tactile DD / MM / YYYY jump bar state
  const [dd, setDd] = useState(pad2(parsedSelected.day));
  const [mm, setMm] = useState(pad2(parsedSelected.month));
  const [yyyy, setYyyy] = useState(String(parsedSelected.year));
  const [jumpError, setJumpError] = useState<DateValidationError | null>(null);

  const ddRef = useRef<HTMLInputElement | null>(null);
  const mmRef = useRef<HTMLInputElement | null>(null);
  const yyyyRef = useRef<HTMLInputElement | null>(null);

  // Sync displayed calendar month & jump inputs whenever selectedDate changes externally
  useEffect(() => {
    const p = parseISODate(selectedDate);
    if (!p) return;
    setViewYear(p.year);
    setViewMonth(p.month);
    setDd(pad2(p.day));
    setMm(pad2(p.month));
    setYyyy(String(p.year));
    setJumpError(null);
  }, [selectedDate]);

  const cells = useMemo(
    () =>
      buildMondayFirstMonthGrid(viewYear, viewMonth, todayISO, {
        allowPast: allowPastDates,
      }),
    [viewYear, viewMonth, todayISO, allowPastDates]
  );

  const checkMonthAllowed = (y: number, m: number) => {
    if (!allowPastDates) return isMonthInRange(y, m, todayISO);
    const val = y * 12 + (m - 1);
    const minVal = range.minYear * 12;
    const maxVal = range.maxYear * 12 + (range.maxMonth - 1);
    return val >= minVal && val <= maxVal;
  };

  const prevMonthTarget =
    viewMonth === 1
      ? { y: viewYear - 1, m: 12 }
      : { y: viewYear, m: viewMonth - 1 };
  const nextMonthTarget =
    viewMonth === 12
      ? { y: viewYear + 1, m: 1 }
      : { y: viewYear, m: viewMonth + 1 };

  const canGoPrev = checkMonthAllowed(prevMonthTarget.y, prevMonthTarget.m);
  const canGoNext = checkMonthAllowed(nextMonthTarget.y, nextMonthTarget.m);

  // Compute allowed months for the currently viewed year
  const availableMonthsForYear = useMemo(() => {
    const list: number[] = [];
    for (let m = 1; m <= 12; m++) {
      if (checkMonthAllowed(viewYear, m)) list.push(m);
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewYear, todayISO, allowPastDates]);

  function handleYearChange(nextYear: number) {
    setViewYear(nextYear);
    if (!checkMonthAllowed(nextYear, viewMonth)) {
      const fallback = nextYear === range.minYear ? range.minMonth : range.maxMonth;
      setViewMonth(fallback);
    }
  }

  function handleDdChange(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    setDd(digits);
    setJumpError(null);
    if (digits.length === 2) {
      mmRef.current?.focus();
      mmRef.current?.select();
    }
  }

  function handleMmChange(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    setMm(digits);
    setJumpError(null);
    if (digits.length === 2) {
      yyyyRef.current?.focus();
      yyyyRef.current?.select();
    }
  }

  function handleYyyyChange(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    setYyyy(digits);
    setJumpError(null);
  }

  function handleJumpSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = validateTypedDate(dd, mm, yyyy, todayISO, {
      allowPast: allowPastDates,
    });
    if (!res.ok) {
      setJumpError(res.reason);
      return;
    }
    setJumpError(null);
    setViewYear(res.year);
    setViewMonth(res.month);
    onSelectDate(res.iso);
  }

  function getErrorText(code: DateValidationError): string {
    switch (code) {
      case "invalid_format":
        return t("schedule.errInvalidFormat");
      case "impossible_date":
        return t("schedule.errImpossibleDate");
      case "past_date":
        return t("schedule.errPastDate");
      case "out_of_range":
        return t("schedule.errOutOfRange");
    }
  }

  const headingLabel = title || t("schedule.calendarTitle");

  return (
    <section
      aria-label={headingLabel}
      data-testid={`${testIdPrefix}-month-card`}
      className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 space-y-4 min-w-0"
    >
      {/* Header Label */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-espresso flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 shrink-0" />
          <span>{headingLabel}</span>
        </p>
      </div>

      {/* Month & Year Dropdowns + < / > Navigation Arrows */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => {
            if (!canGoPrev) return;
            setViewYear(prevMonthTarget.y);
            setViewMonth(prevMonthTarget.m);
          }}
          aria-label={t("schedule.prevMonth")}
          data-testid="calendar-prev-month"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-ink/20 bg-oat/70 text-ink hover:bg-ink hover:text-oat disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex-1 grid grid-cols-12 gap-1.5 min-w-0">
          <select
            aria-label="Select month"
            data-testid="calendar-month-select"
            value={viewMonth}
            onChange={(e) => setViewMonth(Number(e.target.value))}
            className="col-span-7 min-h-[44px] rounded-chip border border-ink/15 bg-white px-2.5 text-sm font-bold text-ink min-w-0"
          >
            {availableMonthsForYear.map((mNum) => (
              <option key={mNum} value={mNum}>
                {MONTH_NAMES[lang][mNum - 1]}
              </option>
            ))}
          </select>

          <select
            aria-label="Select year"
            data-testid="calendar-year-select"
            value={viewYear}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="col-span-5 min-h-[44px] rounded-chip border border-ink/15 bg-white px-2 text-sm font-bold text-ink min-w-0"
          >
            {range.years.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => {
            if (!canGoNext) return;
            setViewYear(nextMonthTarget.y);
            setViewMonth(nextMonthTarget.m);
          }}
          aria-label={t("schedule.nextMonth")}
          data-testid="calendar-next-month"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-ink/20 bg-oat/70 text-ink hover:bg-ink hover:text-oat disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Tactile DD / MM / YYYY + Go Date Jump Bar */}
      <form
        onSubmit={handleJumpSubmit}
        noValidate
        className="rounded-photo bg-oat/75 border border-ink/10 p-3 space-y-2"
      >
        <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
          {t("schedule.jumpDateLabel")}
        </p>
        <div className="flex items-center gap-1.5 min-w-0">
          <input
            ref={ddRef}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={2}
            placeholder="DD"
            aria-label="Day (DD)"
            data-testid="jump-dd-input"
            value={dd}
            onChange={(e) => handleDdChange(e.target.value)}
            className="w-[52px] min-h-[44px] rounded-chip border border-ink/20 bg-white text-center text-sm font-bold text-ink shrink-0"
          />
          <span className="text-ink/50 font-bold select-none">/</span>
          <input
            ref={mmRef}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={2}
            placeholder="MM"
            aria-label="Month (MM)"
            data-testid="jump-mm-input"
            value={mm}
            onChange={(e) => handleMmChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && mm === "") {
                ddRef.current?.focus();
              }
            }}
            className="w-[52px] min-h-[44px] rounded-chip border border-ink/20 bg-white text-center text-sm font-bold text-ink shrink-0"
          />
          <span className="text-ink/50 font-bold select-none">/</span>
          <input
            ref={yyyyRef}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            placeholder="YYYY"
            aria-label="Year (YYYY)"
            data-testid="jump-yyyy-input"
            value={yyyy}
            onChange={(e) => handleYyyyChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && yyyy === "") {
                mmRef.current?.focus();
              }
            }}
            className="flex-1 min-w-[68px] min-h-[44px] rounded-chip border border-ink/20 bg-white text-center text-sm font-bold text-ink"
          />
          <button
            type="submit"
            data-testid="jump-go-btn"
            className="btn-pill-dark px-4 min-h-[44px] text-xs shrink-0"
          >
            {t("schedule.jumpGo")}
          </button>
        </div>

        {jumpError && (
          <p
            role="alert"
            data-testid="jump-date-error"
            className="flex items-start gap-1.5 rounded-chip bg-status-err-bg text-status-err px-2.5 py-2 text-xs font-semibold leading-snug"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>{getErrorText(jumpError)}</span>
          </p>
        )}
      </form>

      {/* Monday to Sunday 7-Column Calendar Grid */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS_MON_FIRST[lang].map((wd) => (
            <span
              key={wd}
              className="py-1 text-[11px] font-bold uppercase tracking-wider text-ink/60"
            >
              {wd}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const isSelected = cell.iso === selectedDate;
            const hasPickedSlots = datesWithSelections?.has(cell.iso) || false;
            const marker = dateMarkers?.[cell.iso];
            const showPrimary = hasPickedSlots || Boolean(marker?.primaryDot);
            const showWarn = Boolean(marker?.warningDot);
            const showMuted = Boolean(marker?.mutedDot);
            const hasAnyMarker = showPrimary || showWarn || showMuted;

            return (
              <button
                key={cell.iso}
                type="button"
                disabled={cell.isDisabled}
                onClick={() => {
                  if (cell.isDisabled) return;
                  if (!cell.inCurrentMonth) {
                    setViewYear(cell.year);
                    setViewMonth(cell.month);
                  }
                  onSelectDate(cell.iso);
                }}
                aria-pressed={isSelected}
                data-testid={`${testIdPrefix}-day-${cell.iso}`}
                className={`relative min-h-[44px] w-full rounded-chip flex flex-col items-center justify-center text-xs sm:text-sm font-bold transition-colors ${
                  cell.isDisabled
                    ? "text-ink/25 cursor-not-allowed"
                    : isSelected
                      ? "bg-ink text-oat"
                      : hasAnyMarker
                        ? "bg-taupe/35 text-ink ring-1 ring-espresso hover:bg-taupe hover:text-white"
                        : cell.inCurrentMonth
                          ? "bg-cream-soft/80 text-ink hover:bg-taupe hover:text-white"
                          : "bg-transparent text-ink/45 hover:bg-oat"
                } ${cell.isToday && !isSelected ? "ring-1 ring-ink/50" : ""}`}
              >
                <span>{cell.day}</span>
                {hasAnyMarker && (
                  <span className="flex items-center justify-center gap-0.5 mt-0.5">
                    {showPrimary && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-oat" : "bg-espresso"
                        }`}
                      />
                    )}
                    {showWarn && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-amber-300" : "bg-status-warn"
                        }`}
                      />
                    )}
                    {showMuted && !showPrimary && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-oat/70" : "bg-ink/40"
                        }`}
                      />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

