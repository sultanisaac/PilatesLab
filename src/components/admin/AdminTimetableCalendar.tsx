"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarPlus,
  ClipboardCheck,
  Clock,
  Plus,
  Users,
  X,
} from "lucide-react";
import { getTodayISO } from "@/lib/calendar";
import { useLanguage } from "@/lib/i18n/context";
import {
  MonthCalendar,
  type CalendarDateMarker,
} from "@/components/booking/MonthCalendar";
import type { CreditBucket, Instructor, StudioSession } from "@/lib/types";

export function AdminTimetableCalendar({
  persistedSessions,
  instructors,
  onSessionMutated,
  onOpenCheckIn,
  onToast,
}: {
  persistedSessions: StudioSession[];
  instructors: Instructor[];
  onSessionMutated: () => Promise<void>;
  onOpenCheckIn: (dateISO: string, sessionId: string) => void;
  onToast: (msg: string) => void;
}) {
  const { t, bi, lang } = useLanguage();
  const todayISO = useMemo(() => getTodayISO(), []);

  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
  const [daySessions, setDaySessions] = useState<StudioSession[]>([]);
  const [loadingDay, setLoadingDay] = useState<boolean>(true);
  const [modalityFilter, setModalityFilter] = useState<"all" | CreditBucket>("all");
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Inline Add New Session form (pre-bound to selectedDate)
  const [titleEn, setTitleEn] = useState("Reformer Core Alignment");
  const [titleId, setTitleId] = useState("Reformer Penyelarasan Inti");
  const [modality, setModality] = useState<CreditBucket>("reformer");
  const [instructorId, setInstructorId] = useState(instructors[0]?.id || "inst-sinta");
  const [startTime, setStartTime] = useState("11:30");
  const [capacity, setCapacity] = useState(12);

  const loadSessionsForDate = useCallback(async (dateISO: string) => {
    setLoadingDay(true);
    try {
      const res = await fetch(`/api/admin/schedule?date=${encodeURIComponent(dateISO)}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const payload = (await res.json()) as { sessions?: StudioSession[] };
      setDaySessions(payload.sessions || []);
    } finally {
      setLoadingDay(false);
    }
  }, []);

  useEffect(() => {
    void loadSessionsForDate(selectedDate);
  }, [selectedDate, loadSessionsForDate]);

  // Build calendar date markers from persisted sessions (shows active classes & waitlist alerts)
  const dateMarkers = useMemo(() => {
    const map: Record<string, CalendarDateMarker> = {};
    for (const s of persistedSessions) {
      if (s.status !== "active") continue;
      if (!map[s.date]) map[s.date] = {};
      map[s.date].primaryDot = true;
      if (s.waitlist.length > 0) {
        map[s.date].warningDot = true;
      }
    }
    return map;
  }, [persistedSessions]);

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

  const filteredSessions = useMemo(() => {
    return daySessions.filter((s) => {
      if (modalityFilter !== "all" && s.modality !== modalityFilter) return false;
      return true;
    });
  }, [daySessions, modalityFilter]);

  const activeCount = daySessions.filter((s) => s.status === "active").length;
  const totalBookedDay = daySessions
    .filter((s) => s.status === "active")
    .reduce((sum, s) => sum + Object.keys(s.bookedSpots).length, 0);
  const totalCapDay = daySessions
    .filter((s) => s.status === "active")
    .reduce((sum, s) => sum + s.capacity, 0);

  async function handlePublishSession(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleEn,
          titleId,
          modality,
          instructorId,
          date: selectedDate,
          startTime,
          capacity,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        onToast(err.error || "Could not create session.");
        return;
      }
      onToast(
        lang === "id"
          ? `Sesi ${titleId} diterbitkan ke jadwal ${selectedDate}.`
          : `Published ${titleEn} to live timetable on ${selectedDate}.`
      );
      setShowAddForm(false);
      await Promise.all([loadSessionsForDate(selectedDate), onSessionMutated()]);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelSession(sessionId: string) {
    const res = await fetch(
      `/api/admin/schedule?sessionId=${encodeURIComponent(sessionId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      onToast(
        lang === "id"
          ? "Sesi dibatalkan dan seluruh kredit peserta dikembalikan."
          : "Session cancelled and all booked credits refunded."
      );
      await Promise.all([loadSessionsForDate(selectedDate), onSessionMutated()]);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Full Interactive 12 Month Calendar */}
      <div className="lg:col-span-5 space-y-3 min-w-0">
        <MonthCalendar
          selectedDate={selectedDate}
          onSelectDate={(iso) => setSelectedDate(iso)}
          dateMarkers={dateMarkers}
          title={t("admin.timetableCalendarTitle")}
          testIdPrefix="admin-tt"
        />

        {/* Compact Legend */}
        <div className="rounded-card bg-cream border border-ink/12 px-4 py-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-ink/75">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-espresso" />
            <span>{lang === "id" ? "Kelas Terjadwal" : "Scheduled Classes"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-status-warn" />
            <span>{t("admin.kpiWaitlist")}</span>
          </span>
        </div>
      </div>

      {/* Right: Selected-Day Full Information Inspector + Inline Add Session */}
      <div className="lg:col-span-7 space-y-4 min-w-0">
        <section
          data-testid="admin-timetable-day-panel"
          className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 space-y-4"
        >
          {/* Selected Date Header + Day Fill Summary */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-ink/10">
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                {t("admin.timetableSelectedDay")}
              </p>
              <h2
                data-testid="admin-timetable-date-heading"
                className="text-lg sm:text-xl font-extrabold text-ink leading-tight"
              >
                {formattedSelectedDate}
              </h2>
              <p className="text-xs text-ink/65">
                {activeCount} {lang === "id" ? "sesi aktif" : "active sessions"} ·{" "}
                {totalBookedDay}/{totalCapDay} {t("admin.frontDeskSpotsBooked")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              data-testid="admin-toggle-add-session"
              className="btn-pill-dark text-xs px-4 min-h-[42px] shrink-0"
            >
              {showAddForm ? (
                <>
                  <X className="h-4 w-4" />
                  <span>{t("common.close")}</span>
                </>
              ) : (
                <>
                  <CalendarPlus className="h-4 w-4" />
                  <span>{t("admin.timetableAddForDate")}</span>
                </>
              )}
            </button>
          </div>

          {/* Inline Add New Session Form (pre-bound to selectedDate) */}
          {showAddForm && (
            <form
              onSubmit={handlePublishSession}
              data-testid="admin-add-session-form"
              className="rounded-photo bg-oat/75 border border-ink/12 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-ink">
                  {t("admin.createSessionTitle")} ({selectedDate})
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Title (EN)</label>
                  <input
                    required
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    data-testid="new-session-title-en"
                    className="w-full min-h-[42px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Title (ID)</label>
                  <input
                    required
                    value={titleId}
                    onChange={(e) => setTitleId(e.target.value)}
                    className="w-full min-h-[42px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Modality</label>
                  <select
                    value={modality}
                    onChange={(e) => {
                      const mod = e.target.value as CreditBucket;
                      setModality(mod);
                      setCapacity(mod === "reformer" ? 12 : mod === "yoga" ? 16 : 4);
                    }}
                    className="w-full min-h-[42px] rounded-chip border border-ink/20 bg-white px-2.5 text-sm"
                  >
                    <option value="reformer">Reformer</option>
                    <option value="yoga">Yoga</option>
                    <option value="recovery">Recovery</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Instructor</label>
                  <select
                    value={instructorId}
                    onChange={(e) => setInstructorId(e.target.value)}
                    className="w-full min-h-[42px] rounded-chip border border-ink/20 bg-white px-2.5 text-sm"
                  >
                    {instructors.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    data-testid="new-session-time"
                    className="w-full min-h-[42px] rounded-chip border border-ink/20 bg-white px-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Capacity</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full min-h-[42px] rounded-chip border border-ink/20 bg-white px-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                data-testid="publish-session-btn"
                className="btn-pill-dark text-xs px-5 min-h-[42px]"
              >
                <Plus className="h-4 w-4" />
                <span>{t("admin.createSessionBtn")}</span>
              </button>
            </form>
          )}

          {/* Modality Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: t("admin.timetableAllModalities") },
                { id: "reformer", label: "Reformer" },
                { id: "yoga", label: "Yoga" },
                { id: "recovery", label: "Recovery" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setModalityFilter(f.id)}
                className={`rounded-pill px-3.5 min-h-[36px] text-xs font-semibold transition-colors ${
                  modalityFilter === f.id
                    ? "bg-espresso text-cream"
                    : "bg-oat text-ink hover:bg-taupe hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Sessions List with Complete Details */}
          {loadingDay ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 rounded-photo bg-oat/60 animate-pulse border border-ink/5"
                />
              ))}
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="rounded-photo bg-oat/60 p-6 text-center text-sm text-ink/70">
              {t("admin.timetableNoSessions")}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSessions.map((s) => {
                const booked = Object.keys(s.bookedSpots).length;
                const fillPct = s.capacity > 0 ? Math.min(100, Math.round((booked / s.capacity) * 100)) : 0;
                const isCancelled = s.status === "cancelled";

                return (
                  <div
                    key={s.id}
                    data-testid={`admin-tt-session-${s.id}`}
                    className={`rounded-photo border p-4 space-y-3 ${
                      isCancelled
                        ? "bg-oat/40 border-ink/10 opacity-65"
                        : "bg-cream-soft border-ink/12"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-pill bg-ink text-oat px-2.5 py-0.5 text-xs font-extrabold">
                            <Clock className="h-3 w-3" />
                            <span>{s.startTime}</span>
                          </span>
                          <span className="rounded-pill bg-oat px-2.5 py-0.5 text-[11px] font-bold uppercase text-espresso">
                            {s.modality}
                          </span>
                          <span className="text-[11px] font-semibold text-ink/65">
                            {s.durationMin} {t("catalog.min")} · {bi(s.levelLabel)}
                          </span>
                          {s.waitlist.length > 0 && (
                            <span className="rounded-pill bg-status-warn-bg text-status-warn px-2.5 py-0.5 text-[11px] font-bold">
                              {s.waitlist.length} {t("schedule.slotWaitlistBadge")}
                            </span>
                          )}
                          {isCancelled && (
                            <span className="rounded-pill bg-status-err-bg text-status-err px-2.5 py-0.5 text-[11px] font-bold">
                              {t("admin.timetableCancelledBadge")}
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm sm:text-base font-extrabold text-ink">
                          {bi(s.title)}
                        </h3>
                        <p className="text-xs text-ink/75">
                          {s.instructorName} · {bi(s.room)}
                        </p>
                      </div>

                      {!isCancelled && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenCheckIn(s.date, s.id)}
                            data-testid={`admin-tt-open-checkin-${s.id}`}
                            className="btn-pill-outline text-xs px-3.5 min-h-[38px] bg-cream"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5" />
                            <span>{t("admin.timetableOpenCheckIn")}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelSession(s.id)}
                            className="inline-flex items-center justify-center rounded-pill bg-status-err-bg text-status-err border border-status-err/25 px-3.5 min-h-[38px] text-xs font-bold hover:bg-status-err hover:text-white transition-colors"
                          >
                            {t("admin.cancelSessionBtn")}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Live Capacity Fill Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="inline-flex items-center gap-1 text-ink/75">
                          <Users className="h-3.5 w-3.5 text-espresso" />
                          <span>
                            {booked}/{s.capacity} {t("admin.timetableFillLabel")}
                          </span>
                        </span>
                        <span className="text-espresso">{fillPct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-pill bg-oat overflow-hidden">
                        <div
                          className={`h-full rounded-pill transition-all ${
                            fillPct >= 100
                              ? "bg-status-warn"
                              : fillPct >= 65
                                ? "bg-espresso"
                                : "bg-taupe"
                          }`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

