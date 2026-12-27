"use client";

import React from "react";
import { Check, Clock, Filter, SlidersHorizontal } from "lucide-react";
import { getSlotDropInPriceIDR, type PickedSlotInput } from "@/lib/calendar";
import { formatShortIDR, getPodShortName } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { Instructor, StudioSession } from "@/lib/types";

export function HourlySlotGrid({
  selectedDate,
  sessions,
  heldBySession,
  loadingDate,
  instructors,
  modality,
  setModality,
  instructorId,
  setInstructorId,
  pickedBySessionId,
  userId,
  onToggleSlot,
  onOpenSpotCustomizer,
  onOpenWaitlist,
}: {
  selectedDate: string;
  sessions: StudioSession[];
  heldBySession: Record<string, number[]>;
  loadingDate: boolean;
  instructors: Instructor[];
  modality: string;
  setModality: (m: string) => void;
  instructorId: string;
  setInstructorId: (id: string) => void;
  pickedBySessionId: Map<string, PickedSlotInput>;
  userId?: string;
  onToggleSlot: (session: StudioSession) => void;
  onOpenSpotCustomizer: (session: StudioSession) => void;
  onOpenWaitlist: (session: StudioSession) => void;
}) {
  const { t, bi, lang } = useLanguage();

  const formattedFullHeaderDate = React.useMemo(() => {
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

  const filtered = sessions.filter((s) => {
    if (s.status !== "active") return false;
    if (modality !== "all" && s.modality !== modality) return false;
    if (instructorId !== "all" && s.instructorId !== instructorId) return false;
    return true;
  });

  return (
    <section
      data-testid="hourly-slot-panel"
      className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 space-y-4 min-w-0"
    >
      {/* Live Selected Date Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-ink/10">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
            {t("schedule.selectedDateHeader")}
          </p>
          <h2
            data-testid="selected-date-heading"
            className="text-lg sm:text-xl font-extrabold text-ink leading-tight"
          >
            {formattedFullHeaderDate}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-oat px-3 py-1 text-xs font-bold text-espresso self-start sm:self-center shrink-0">
          <Clock className="h-3.5 w-3.5" />
          <span>
            {filtered.length} {t("schedule.slotsCountLabel")}
          </span>
        </span>
      </div>

      {/* Compact Modality Filter Pills + Instructor Select */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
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
              className={`rounded-pill px-3 min-h-[36px] text-[11px] sm:text-xs font-semibold transition-colors ${
                modality === mod.id
                  ? "bg-espresso text-cream"
                  : "bg-oat text-ink hover:bg-taupe hover:text-white"
              }`}
            >
              {mod.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-espresso shrink-0" />
          <select
            aria-label="Filter instructor"
            value={instructorId}
            onChange={(e) => setInstructorId(e.target.value)}
            className="flex-1 min-h-[40px] rounded-chip border border-ink/15 bg-white px-3 text-xs sm:text-sm font-medium text-ink"
          >
            <option value="all">{t("schedule.instructorAll")}</option>
            {instructors.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>

        <p className="text-[11px] text-ink/65">{t("schedule.tapToSelectHint")}</p>
      </div>

      {/* Compact Hourly Slot Grid: 3 per row on mobile, 4 per row on desktop */}
      {loadingDate ? (
        <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="h-[92px] rounded-chip bg-oat/60 animate-pulse border border-ink/5"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-photo bg-oat/60 p-6 text-center space-y-2">
          <p className="text-xs sm:text-sm font-medium text-ink/75">
            {t("schedule.noSessions")}
          </p>
          <button
            type="button"
            onClick={() => {
              setModality("all");
              setInstructorId("all");
            }}
            className="btn-pill-outline text-xs px-4 min-h-[38px]"
          >
            {t("schedule.clearFilters")}
          </button>
        </div>
      ) : (
        <div
          data-testid="hourly-slot-grid"
          className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5"
        >
          {filtered.map((ses) => {
            const bookedCount = Object.keys(ses.bookedSpots).length;
            const heldCount = (heldBySession[ses.id] || []).filter(
              (sp) => !ses.bookedSpots[String(sp)]
            ).length;
            const spotsLeft = Math.max(0, ses.capacity - bookedCount - heldCount);
            const isFull = spotsLeft === 0;
            const picked = pickedBySessionId.get(ses.id);
            const alreadyBooked = userId
              ? Object.values(ses.bookedSpots).some((b) => b.memberId === userId)
              : false;
            const onWaitlist = userId
              ? ses.waitlist.some((w) => w.memberId === userId)
              : false;
            const dropInIDR = getSlotDropInPriceIDR(ses.modality);

            const compactSpotChip = picked
              ? ses.spotType === "pod"
                ? getPodShortName(picked.spot)
                : `#${picked.spot}`
              : null;

            return (
              <div
                key={ses.id}
                className="flex flex-col min-w-0"
              >
                <button
                  type="button"
                  disabled={alreadyBooked}
                  onClick={() => {
                    if (alreadyBooked) return;
                    if (isFull) {
                      onOpenWaitlist(ses);
                    } else {
                      onToggleSlot(ses);
                    }
                  }}
                  data-testid={`slot-tile-${ses.startTime.slice(0, 2)}`}
                  data-session-id={ses.id}
                  data-slot-selected={picked ? "true" : "false"}
                  className={`w-full min-h-[92px] rounded-chip p-2 sm:p-2.5 text-left border flex flex-col justify-between gap-1 transition-all min-w-0 ${
                    alreadyBooked
                      ? "bg-status-ok-bg/70 border-status-ok/40 text-status-ok cursor-not-allowed"
                      : picked
                        ? "bg-ink border-ink text-oat"
                        : isFull
                          ? "bg-camel/40 border-ink/15 text-ink/70 hover:border-status-warn"
                          : "bg-cream-soft border-ink/15 text-ink hover:border-espresso hover:bg-oat"
                  }`}
                >
                  {/* Row 1: Hour + Check / Full */}
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span className="text-xs sm:text-sm font-extrabold leading-none">
                      {ses.startTime}
                    </span>
                    {picked ? (
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-oat text-ink shrink-0">
                        <Check className="h-3 w-3" />
                      </span>
                    ) : isFull ? (
                      <span className="rounded-pill bg-status-err-bg text-status-err px-1.5 py-0.5 text-[9px] font-extrabold leading-none">
                        {onWaitlist
                          ? t("schedule.slotWaitlistBadge")
                          : t("schedule.slotFullBadge")}
                      </span>
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-status-ok shrink-0" />
                    )}
                  </div>

                  {/* Row 2: Modality & Short Title */}
                  <div className="min-w-0">
                    <span
                      className={`block text-[9px] font-bold uppercase tracking-wide truncate ${
                        picked ? "text-taupe" : "text-espresso"
                      }`}
                    >
                      {ses.modality}
                    </span>
                    <span className="block text-[10px] sm:text-[11px] font-semibold leading-tight line-clamp-2">
                      {bi(ses.title)}
                    </span>
                  </div>

                  {/* Row 3: Capacity or Picked Bed + IDR */}
                  <div className="flex items-center justify-between gap-1 w-full pt-0.5 text-[9px] sm:text-[10px] font-bold">
                    <span
                      className={
                        picked
                          ? "text-white"
                          : isFull
                            ? "text-status-err"
                            : "text-ink/65"
                      }
                    >
                      {alreadyBooked
                        ? "Booked"
                        : compactSpotChip
                          ? compactSpotChip
                          : isFull
                            ? `${ses.waitlist.length} WL`
                            : `${spotsLeft} ${t("schedule.slotLeftUnit")}`}
                    </span>
                    <span className={picked ? "text-oat" : "text-espresso"}>
                      {formatShortIDR(dropInIDR)}
                    </span>
                  </div>
                </button>

                {/* Quick visual bed/mat/pod customizer trigger when picked */}
                {picked && !isFull && (
                  <button
                    type="button"
                    onClick={() => onOpenSpotCustomizer(ses)}
                    data-testid={`customize-spot-${ses.id}`}
                    className="mt-1 inline-flex items-center justify-center gap-1 rounded-pill bg-oat hover:bg-taupe hover:text-white px-2 py-1 text-[10px] font-bold text-espresso transition-colors"
                  >
                    <SlidersHorizontal className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">{compactSpotChip}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

