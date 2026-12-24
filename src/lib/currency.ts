import { Lang } from "./types";

/**
 * Formats integer Indonesian Rupiah amounts cleanly with Indonesian dot thousand separators.
 * Example: 3850000 -> "Rp 3.850.000"
 */
export function formatIDR(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  const abs = Math.abs(safe);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return safe < 0 ? `Rp (${formatted})` : `Rp ${formatted}`;
}

export function formatShortIDR(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  if (safe >= 1_000_000) {
    const millions = (safe / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `Rp ${millions} jt`;
  }
  if (safe >= 1_000) {
    return `Rp ${Math.round(safe / 1_000)} rb`;
  }
  return formatIDR(safe);
}

export function formatDateLocalized(isoDate: string, lang: Lang): string {
  const parts = isoDate.slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatFullDateLocalized(isoDate: string, lang: Lang): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function getSpotLabel(
  spotType: "bed" | "mat" | "pod",
  spotNumber: number,
  lang: Lang = "en"
): string {
  if (spotType === "bed") {
    return `Reformer #${spotNumber}`;
  }
  if (spotType === "mat") {
    return lang === "id" ? `Matras #${spotNumber}` : `Mat #${spotNumber}`;
  }
  const podNames = [
    { en: "Pod A: Infrared + 8°C Plunge", id: "Pod A: Inframerah + Plunge 8°C" },
    { en: "Pod B: Infrared + 10°C Plunge", id: "Pod B: Inframerah + Plunge 10°C" },
    { en: "Pod C: Duo Contrast Suite", id: "Pod C: Suite Kontras Duo" },
    { en: "Pod D: Red Light + Compression", id: "Pod D: Terapi Cahaya + Kompresi" },
  ];
  const idx = Math.max(0, Math.min(podNames.length - 1, spotNumber - 1));
  return podNames[idx][lang];
}

export function getPodShortName(spotNumber: number): string {
  const letters = ["A", "B", "C", "D"];
  return `Pod ${letters[Math.max(0, Math.min(3, spotNumber - 1))]}`;
}

