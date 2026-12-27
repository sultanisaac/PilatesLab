import { parseISODate } from "./calendar";
import type { CreditBucket, StudioSession } from "./types";

interface HourlyTemplate {
  hour: string; // "07:00" .. "18:00"
  classSlug: string;
  title: { en: string; id: string };
  modality: CreditBucket;
  instructorId: string;
  instructorName: string;
  durationMin: number;
  room: { en: string; id: string };
  level: StudioSession["level"];
  levelLabel: { en: string; id: string };
  capacity: number;
  spotType: "bed" | "mat" | "pod";
}

const DAILY_12_HOUR_TEMPLATES: HourlyTemplate[] = [
  {
    hour: "07:00",
    classSlug: "reformer-foundations",
    title: { en: "Reformer Foundations", id: "Reformer Foundations" },
    modality: "reformer",
    instructorId: "inst-sinta",
    instructorName: "Sinta Wijaya",
    durationMin: 50,
    room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
    level: "beginner",
    levelLabel: { en: "Beginner Friendly", id: "Ramah Pemula" },
    capacity: 12,
    spotType: "bed",
  },
  {
    hour: "08:00",
    classSlug: "reformer-sculpt-burn",
    title: { en: "Reformer Sculpt & Burn", id: "Reformer Sculpt & Burn" },
    modality: "reformer",
    instructorId: "inst-alya",
    instructorName: "Alya Mahendra",
    durationMin: 50,
    room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
    level: "intermediate",
    levelLabel: { en: "Intermediate", id: "Menengah" },
    capacity: 12,
    spotType: "bed",
  },
  {
    hour: "09:00",
    classSlug: "reformer-sculpt-burn",
    title: { en: "Reformer Sculpt & Burn", id: "Reformer Sculpt & Burn" },
    modality: "reformer",
    instructorId: "inst-alya",
    instructorName: "Alya Mahendra",
    durationMin: 50,
    room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
    level: "intermediate",
    levelLabel: { en: "Intermediate", id: "Menengah" },
    capacity: 12,
    spotType: "bed",
  },
  {
    hour: "10:00",
    classSlug: "slow-align-vinyasa",
    title: { en: "Slow Align Vinyasa", id: "Slow Align Vinyasa" },
    modality: "yoga",
    instructorId: "inst-dimas",
    instructorName: "Dimas Pratama",
    durationMin: 55,
    room: { en: "Studio B: Zen Yoga", id: "Studio B: Zen Yoga" },
    level: "all",
    levelLabel: { en: "All Levels", id: "Semua Level" },
    capacity: 16,
    spotType: "mat",
  },
  {
    hour: "11:00",
    classSlug: "slow-align-vinyasa",
    title: { en: "Slow Align Vinyasa", id: "Slow Align Vinyasa" },
    modality: "yoga",
    instructorId: "inst-dimas",
    instructorName: "Dimas Pratama",
    durationMin: 55,
    room: { en: "Studio B: Zen Yoga", id: "Studio B: Zen Yoga" },
    level: "all",
    levelLabel: { en: "All Levels", id: "Semua Level" },
    capacity: 16,
    spotType: "mat",
  },
  {
    hour: "12:00",
    classSlug: "thermal-contrast-recovery",
    title: { en: "Thermal Contrast Recovery Suite", id: "Suite Pemulihan Termal Kontras" },
    modality: "recovery",
    instructorId: "inst-clara",
    instructorName: "Clara Santoso",
    durationMin: 45,
    room: { en: "Recovery Suite: Nordic Pods", id: "Ruang Pemulihan: Pod Nordic" },
    level: "all",
    levelLabel: { en: "All Levels", id: "Semua Level" },
    capacity: 4,
    spotType: "pod",
  },
  {
    hour: "13:00",
    classSlug: "thermal-contrast-recovery",
    title: { en: "Thermal Contrast Recovery Suite", id: "Suite Pemulihan Termal Kontras" },
    modality: "recovery",
    instructorId: "inst-clara",
    instructorName: "Clara Santoso",
    durationMin: 45,
    room: { en: "Recovery Suite: Nordic Pods", id: "Ruang Pemulihan: Pod Nordic" },
    level: "all",
    levelLabel: { en: "All Levels", id: "Semua Level" },
    capacity: 4,
    spotType: "pod",
  },
  {
    hour: "14:00",
    classSlug: "prenatal-postnatal-reformer",
    title: {
      en: "Prenatal & Postnatal Gentle Reformer",
      id: "Prenatal & Postnatal Gentle Reformer",
    },
    modality: "reformer",
    instructorId: "inst-sinta",
    instructorName: "Sinta Wijaya",
    durationMin: 50,
    room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
    level: "specialized",
    levelLabel: { en: "Prenatal / Specialized", id: "Prenatal / Khusus" },
    capacity: 12,
    spotType: "bed",
  },
  {
    hour: "15:00",
    classSlug: "reformer-foundations",
    title: { en: "Reformer Foundations", id: "Reformer Foundations" },
    modality: "reformer",
    instructorId: "inst-sinta",
    instructorName: "Sinta Wijaya",
    durationMin: 50,
    room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
    level: "beginner",
    levelLabel: { en: "Beginner Friendly", id: "Ramah Pemula" },
    capacity: 12,
    spotType: "bed",
  },
  {
    hour: "16:00",
    classSlug: "thermal-contrast-recovery",
    title: { en: "Thermal Contrast Recovery Suite", id: "Suite Pemulihan Termal Kontras" },
    modality: "recovery",
    instructorId: "inst-clara",
    instructorName: "Clara Santoso",
    durationMin: 45,
    room: { en: "Recovery Suite: Nordic Pods", id: "Ruang Pemulihan: Pod Nordic" },
    level: "all",
    levelLabel: { en: "All Levels", id: "Semua Level" },
    capacity: 4,
    spotType: "pod",
  },
  {
    hour: "17:00",
    classSlug: "restorative-yin-sound",
    title: { en: "Restorative Yin & Sound Bath", id: "Restorative Yin & Sound Bath" },
    modality: "yoga",
    instructorId: "inst-dimas",
    instructorName: "Dimas Pratama",
    durationMin: 55,
    room: { en: "Studio B: Zen Yoga", id: "Studio B: Zen Yoga" },
    level: "beginner",
    levelLabel: { en: "Beginner Friendly", id: "Ramah Pemula" },
    capacity: 16,
    spotType: "mat",
  },
  {
    hour: "18:00",
    classSlug: "reformer-jump-cardio",
    title: { en: "Reformer Jump & Cardio", id: "Reformer Jump & Cardio" },
    modality: "reformer",
    instructorId: "inst-alya",
    instructorName: "Alya Mahendra",
    durationMin: 50,
    room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
    level: "intermediate",
    levelLabel: { en: "Intermediate", id: "Menengah" },
    capacity: 12,
    spotType: "bed",
  },
];

const DETERMINISTIC_FILLERS = [
  { id: "mem-audrey", name: "Audrey Tanuwijaya" },
  { id: "mem-kevin", name: "Kevin Hartono" },
  { id: "mem-putri", name: "Putri Larasati" },
  { id: "mem-reza", name: "Reza Maheswara" },
];

export function makeDynamicSessionId(dateISO: string, hour: string): string {
  const compactDate = dateISO.replace(/-/g, "");
  const hh = hour.slice(0, 2);
  return `ses-cal-${compactDate}-${hh}`;
}

export function parseDynamicSessionId(
  sessionId: string
): { dateISO: string; hour: string } | null {
  const m = /^ses-cal-(\d{4})(\d{2})(\d{2})-(\d{2})$/.exec(sessionId);
  if (!m) return null;
  const dateISO = `${m[1]}-${m[2]}-${m[3]}`;
  if (!parseISODate(dateISO)) return null;
  return { dateISO, hour: `${m[4]}:00` };
}

/**
 * Deterministically builds 12 hourly studio sessions (07:00 to 18:00) for any valid
 * future date up to 12 months ahead, keeping realistic availability while leaving
 * plenty of open spots (including Reformer #5) ready to pick!
 */
export function buildDailyHourlySessions(dateISO: string): StudioSession[] {
  const parsed = parseISODate(dateISO);
  if (!parsed) return [];
  const seedNum = parsed.year * 31 + parsed.month * 13 + parsed.day;

  return DAILY_12_HOUR_TEMPLATES.map((tpl, idx) => {
    const id = makeDynamicSessionId(dateISO, tpl.hour);
    const bookedSpots: StudioSession["bookedSpots"] = {};

    // Pre-fill 2-3 realistic early spots while keeping spots 4, 5, 6 open across contiguous hours
    const prefillSpots =
      tpl.spotType === "bed"
        ? [1, 2, 7]
        : tpl.spotType === "mat"
          ? [1, 2, 3]
          : idx % 2 === 0
            ? [2]
            : [];

    prefillSpots.forEach((sp, sIdx) => {
      const filler = DETERMINISTIC_FILLERS[(seedNum + idx + sIdx) % DETERMINISTIC_FILLERS.length];
      bookedSpots[String(sp)] = {
        bookingId: `bkg-dyn-${id}-${sp}`,
        memberId: filler.id,
        memberName: filler.name,
      };
    });

    return {
      id,
      classSlug: tpl.classSlug,
      title: tpl.title,
      modality: tpl.modality,
      instructorId: tpl.instructorId,
      instructorName: tpl.instructorName,
      date: dateISO,
      startTime: tpl.hour,
      durationMin: tpl.durationMin,
      room: tpl.room,
      level: tpl.level,
      levelLabel: tpl.levelLabel,
      capacity: tpl.capacity,
      spotType: tpl.spotType,
      bookedSpots,
      waitlist: [],
      creditBucket: tpl.modality,
      creditCost: 1,
      status: "active",
    };
  });
}

export function buildSingleDynamicSession(sessionId: string): StudioSession | null {
  const parsed = parseDynamicSessionId(sessionId);
  if (!parsed) return null;
  const daySessions = buildDailyHourlySessions(parsed.dateISO);
  return daySessions.find((s) => s.id === sessionId) || null;
}

