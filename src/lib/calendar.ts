import type { BiText, CreditBucket } from "./types";

export interface CalendarDayCell {
  iso: string;
  day: number;
  month: number;
  year: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isDisabled: boolean;
}

export type DateValidationError =
  | "invalid_format"
  | "impossible_date"
  | "past_date"
  | "out_of_range";

export type DateValidationResult =
  | { ok: true; iso: string; year: number; month: number; day: number }
  | { ok: false; reason: DateValidationError };

export interface PickedSlotInput {
  sessionId: string;
  date: string;
  startTime: string; // "HH:mm"
  durationMin: number;
  modality: CreditBucket;
  title: BiText;
  room: BiText;
  instructorName: string;
  spot: number;
  spotLabel: string;
  spotType: "bed" | "mat" | "pod";
  priceIDR: number;
}

export interface ContiguousBookingBlock {
  blockId: string;
  date: string;
  startTime: string;
  endTime: string;
  modality: CreditBucket;
  title: BiText;
  room: BiText;
  instructorName: string;
  spot: number;
  spotLabel: string;
  spotType: "bed" | "mat" | "pod";
  slotCount: number;
  sessionIds: string[];
  slots: PickedSlotInput[];
  totalPriceIDR: number;
}

export interface DateGroupedSummary {
  date: string;
  blocks: ContiguousBookingBlock[];
  totalSlots: number;
  totalPriceIDR: number;
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function toISODate(year: number, month1Based: number, day: number): string {
  return `${year}-${pad2(month1Based)}-${pad2(day)}`;
}

export function parseISODate(
  iso: string
): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(year, month - 1, day);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function getTodayISO(now: Date = new Date()): string {
  return toISODate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/**
 * Exact +12 calendar months ahead from todayISO (clamped cleanly if Feb 29 -> Feb 28).
 */
export function getMaxBookableISO(todayISO: string): string {
  const parsed = parseISODate(todayISO);
  if (!parsed) return todayISO;
  const targetYear = parsed.year + 1;
  const daysInTargetMonth = new Date(targetYear, parsed.month, 0).getDate();
  const clampedDay = Math.min(parsed.day, daysInTargetMonth);
  return toISODate(targetYear, parsed.month, clampedDay);
}

/**
 * Strict validation for tactile DD / MM / YYYY typed date jumps.
 * Rejects malformed input, impossible calendar dates (e.g. 31/02, 30/02, 31/04, non-leap 29/02),
 * past dates (< todayISO), and out-of-range dates (> +12 months ahead).
 */
export function validateTypedDate(
  ddRaw: string,
  mmRaw: string,
  yyyyRaw: string,
  todayISO: string = getTodayISO(),
  options?: { allowPast?: boolean }
): DateValidationResult {
  const dd = ddRaw.trim();
  const mm = mmRaw.trim();
  const yyyy = yyyyRaw.trim();

  if (!/^\d{1,2}$/.test(dd) || !/^\d{1,2}$/.test(mm) || !/^\d{4}$/.test(yyyy)) {
    return { ok: false, reason: "invalid_format" };
  }

  const day = Number(dd);
  const month = Number(mm);
  const year = Number(yyyy);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { ok: false, reason: "impossible_date" };
  }

  // Round-trip calendar check catches 31/02, 30/02, 29/02 non-leap, 31/04, etc.
  const dt = new Date(year, month - 1, day);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return { ok: false, reason: "impossible_date" };
  }

  const iso = toISODate(year, month, day);
  const maxISO = getMaxBookableISO(todayISO);

  if (!options?.allowPast && iso < todayISO) {
    return { ok: false, reason: "past_date" };
  }
  if (iso > maxISO) {
    return { ok: false, reason: "out_of_range" };
  }

  return { ok: true, iso, year, month, day };
}

/**
 * Builds a 7-column Monday-to-Sunday month calendar grid (35 or 42 cells).
 */
export function buildMondayFirstMonthGrid(
  year: number,
  month1Based: number,
  todayISO: string = getTodayISO(),
  options?: { allowPast?: boolean }
): CalendarDayCell[] {
  const maxISO = getMaxBookableISO(todayISO);
  const firstOfMonth = new Date(year, month1Based - 1, 1);
  const daysInMonth = new Date(year, month1Based, 0).getDate();
  // JS getDay(): Sun=0, Mon=1..Sat=6 -> Monday-first offset: Mon=0..Sun=6
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;
  const totalCells = Math.ceil((leadingBlanks + daysInMonth) / 7) * 7;

  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const dayOffset = i - leadingBlanks + 1;
    const cellDate = new Date(year, month1Based - 1, dayOffset);
    const cYear = cellDate.getFullYear();
    const cMonth = cellDate.getMonth() + 1;
    const cDay = cellDate.getDate();
    const iso = toISODate(cYear, cMonth, cDay);
    const inCurrentMonth = cYear === year && cMonth === month1Based;
    const isDisabled = options?.allowPast
      ? iso > maxISO
      : iso < todayISO || iso > maxISO;

    cells.push({
      iso,
      day: cDay,
      month: cMonth,
      year: cYear,
      inCurrentMonth,
      isToday: iso === todayISO,
      isDisabled,
    });
  }

  return cells;
}

/**
 * Returns the valid { year, month } bounds from todayISO through +12 months ahead.
 */
export function getAllowedYearMonthRange(todayISO: string = getTodayISO()): {
  minYear: number;
  minMonth: number;
  maxYear: number;
  maxMonth: number;
  years: number[];
} {
  const minP = parseISODate(todayISO)!;
  const maxP = parseISODate(getMaxBookableISO(todayISO))!;
  const years: number[] = [];
  for (let y = minP.year; y <= maxP.year; y++) {
    years.push(y);
  }
  return {
    minYear: minP.year,
    minMonth: minP.month,
    maxYear: maxP.year,
    maxMonth: maxP.month,
    years,
  };
}

export function isMonthInRange(
  year: number,
  month1Based: number,
  todayISO: string = getTodayISO()
): boolean {
  const { minYear, minMonth, maxYear, maxMonth } = getAllowedYearMonthRange(todayISO);
  const val = year * 12 + (month1Based - 1);
  const minVal = minYear * 12 + (minMonth - 1);
  const maxVal = maxYear * 12 + (maxMonth - 1);
  return val >= minVal && val <= maxVal;
}

export function addOneHour(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const totalMin = (h || 0) * 60 + (m || 0) + 60;
  const nextH = Math.floor(totalMin / 60) % 24;
  const nextM = totalMin % 60;
  return `${pad2(nextH)}:${pad2(nextM)}`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Groups selected slots chronologically by date and merges strictly adjacent hourly slots
 * (same date, consecutive hour such as 08:00 + 09:00, same modality & spot) into contiguous
 * booking blocks while preserving any unpicked gap hours as separate blocks so gaps stay open!
 */
export function groupSlotsIntoContiguousBlocks(
  slots: PickedSlotInput[]
): ContiguousBookingBlock[] {
  if (slots.length === 0) return [];

  const sorted = [...slots].sort((a, b) => {
    const cmp = `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);
    if (cmp !== 0) return cmp;
    return a.sessionId.localeCompare(b.sessionId);
  });

  const blocks: ContiguousBookingBlock[] = [];

  for (const slot of sorted) {
    const slotStartMin = timeToMinutes(slot.startTime);
    const slotEndTime = addOneHour(slot.startTime);
    const last = blocks[blocks.length - 1];

    const isContiguousWithLast =
      last &&
      last.date === slot.date &&
      last.modality === slot.modality &&
      last.spot === slot.spot &&
      timeToMinutes(last.endTime) === slotStartMin;

    if (isContiguousWithLast) {
      last.endTime = slotEndTime;
      last.slotCount += 1;
      last.sessionIds.push(slot.sessionId);
      last.slots.push(slot);
      last.totalPriceIDR += slot.priceIDR;
      last.blockId = `${last.date}_${last.startTime}_${last.endTime}_${last.modality}_${last.spot}`;
    } else {
      blocks.push({
        blockId: `${slot.date}_${slot.startTime}_${slotEndTime}_${slot.modality}_${slot.spot}`,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slotEndTime,
        modality: slot.modality,
        title: slot.title,
        room: slot.room,
        instructorName: slot.instructorName,
        spot: slot.spot,
        spotLabel: slot.spotLabel,
        spotType: slot.spotType,
        slotCount: 1,
        sessionIds: [slot.sessionId],
        slots: [slot],
        totalPriceIDR: slot.priceIDR,
      });
    }
  }

  return blocks;
}

export function groupBlocksByDate(slots: PickedSlotInput[]): DateGroupedSummary[] {
  const blocks = groupSlotsIntoContiguousBlocks(slots);
  const byDate = new Map<string, ContiguousBookingBlock[]>();

  for (const b of blocks) {
    const list = byDate.get(b.date) || [];
    list.push(b);
    byDate.set(b.date, list);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, dateBlocks]) => ({
      date,
      blocks: dateBlocks,
      totalSlots: dateBlocks.reduce((sum, b) => sum + b.slotCount, 0),
      totalPriceIDR: dateBlocks.reduce((sum, b) => sum + b.totalPriceIDR, 0),
    }));
}

export function getSlotDropInPriceIDR(modality: CreditBucket): number {
  return modality === "recovery" ? 275000 : 360000;
}

