"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, CalendarCheck } from "lucide-react";
import { formatIDR } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { PlanItem } from "@/lib/types";

export function RitualQuizSection({ plans }: { plans: PlanItem[] }) {
  const { t, bi, lang } = useLanguage();
  const [goal, setGoal] = useState<"strength" | "flexibility" | "recovery" | "transform">(
    "strength"
  );
  const [exp, setExp] = useState<"new" | "occasional" | "regular">("new");
  const [freq, setFreq] = useState<"low" | "mid" | "high">("mid");

  const recommendation = useMemo(() => {
    let planSlug = "intro-discovery";
    let modality = "reformer";
    let cadence = {
      en: "2x Reformer Foundations + 1x Thermal Contrast Recovery",
      id: "2x Reformer Foundations + 1x Terapi Pemulihan Termal",
    };

    if (exp === "new" && freq === "low") {
      planSlug = "intro-discovery";
      modality = "reformer";
      cadence = {
        en: "Mon: Reformer Foundations · Thu: Slow Align Yoga · Sat: 45 min Thermal Recovery",
        id: "Senin: Reformer Foundations · Kamis: Slow Align Yoga · Sabtu: 45 mnt Pemulihan Termal",
      };
    } else if (goal === "recovery" && freq === "low") {
      planSlug = "recovery-5-pack";
      modality = "recovery";
      cadence = {
        en: "Wed & Sun: 45 min Cedar Infrared Sauna + 8°C Cold Plunge Pod",
        id: "Rabu & Minggu: 45 mnt Sauna Inframerah Cedar + Cold Plunge 8°C",
      };
    } else if (freq === "high" || goal === "transform") {
      planSlug = goal === "recovery" ? "ritual-all-access" : "signature-unlimited";
      modality = "reformer";
      cadence = {
        en: "Mon & Wed: Reformer Sculpt · Thu: Slow Align Yoga · Sat: Reformer Jump + Contrast Recovery",
        id: "Senin & Rabu: Reformer Sculpt · Kamis: Slow Align Yoga · Sabtu: Reformer Jump + Pemulihan Termal",
      };
    } else if (freq === "mid") {
      planSlug = exp === "regular" ? "signature-unlimited" : "pack-10-signature";
      modality = goal === "flexibility" ? "yoga" : "reformer";
      cadence =
        goal === "flexibility"
          ? {
              en: "Tue & Fri: Slow Align Vinyasa · Thu: Reformer Foundations · Sun: Restorative Yin",
              id: "Selasa & Jumat: Slow Align Vinyasa · Kamis: Reformer Foundations · Minggu: Restorative Yin",
            }
          : {
              en: "Mon & Thu: Reformer Sculpt & Foundations · Sat: Thermal Contrast Recovery",
              id: "Senin & Kamis: Reformer Sculpt & Foundations · Sabtu: Terapi Pemulihan Termal",
            };
    } else {
      planSlug = "pack-5-flow";
      modality = goal === "flexibility" ? "yoga" : "reformer";
      cadence = {
        en: "Tue: Reformer Foundations · Sat: Slow Align Vinyasa",
        id: "Selasa: Reformer Foundations · Sabtu: Slow Align Vinyasa",
      };
    }

    const plan = plans.find((p) => p.slug === planSlug) || plans[0];
    return { plan, modality, cadence };
  }, [goal, exp, freq, plans]);

  return (
    <section className="w-full bg-camel py-14 lg:py-20 border-y border-ink/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Synergy Guide */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("ritual.eyebrow")}
          </p>
          <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.28] text-ink">
            {t("ritual.title")}
          </h2>
          <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
            {t("ritual.subtitle")}
          </p>

          <div className="rounded-card bg-oat border border-ink/10 p-5 space-y-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-espresso flex items-center gap-2">
              <CalendarCheck className="h-4 w-4" />
              <span>{t("ritual.weeklyTitle")}</span>
            </p>
            <div className="space-y-2.5">
              {[
                { day: t("ritual.weeklyDay1"), plan: t("ritual.weeklyPlan1") },
                { day: t("ritual.weeklyDay2"), plan: t("ritual.weeklyPlan2") },
                { day: t("ritual.weeklyDay3"), plan: t("ritual.weeklyPlan3") },
              ].map((row) => (
                <div
                  key={row.day}
                  className="rounded-chip bg-cream px-3.5 py-2.5 border border-ink/10"
                >
                  <span className="block text-xs font-bold text-espresso">{row.day}</span>
                  <span className="block text-sm text-ink/85">{row.plan}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Interactive 3 Question Matcher */}
        <div className="lg:col-span-7 rounded-card bg-cream border border-ink/12 p-5 sm:p-7 space-y-6 min-w-0">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-pill bg-oat px-3 py-1 text-xs font-bold text-espresso mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t("ritual.quizTitle")}</span>
            </div>
            <p className="text-sm text-ink/70">{t("ritual.quizSubtitle")}</p>
          </div>

          {/* Q1 */}
          <div className="space-y-2">
            <p className="text-sm font-bold text-ink">{t("ritual.q1Label")}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  { id: "strength", label: t("ritual.q1Opt1") },
                  { id: "flexibility", label: t("ritual.q1Opt2") },
                  { id: "recovery", label: t("ritual.q1Opt3") },
                  { id: "transform", label: t("ritual.q1Opt4") },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGoal(opt.id)}
                  className={`rounded-chip px-3.5 py-2.5 min-h-[44px] text-left text-xs sm:text-sm font-semibold border transition-colors ${
                    goal === opt.id
                      ? "bg-ink text-oat border-ink"
                      : "bg-cream-soft text-ink border-ink/15 hover:border-espresso"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q2 */}
          <div className="space-y-2">
            <p className="text-sm font-bold text-ink">{t("ritual.q2Label")}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: "new", label: t("ritual.q2Opt1") },
                  { id: "occasional", label: t("ritual.q2Opt2") },
                  { id: "regular", label: t("ritual.q2Opt3") },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExp(opt.id)}
                  className={`rounded-chip px-3 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold border transition-colors ${
                    exp === opt.id
                      ? "bg-ink text-oat border-ink"
                      : "bg-cream-soft text-ink border-ink/15 hover:border-espresso"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q3 */}
          <div className="space-y-2">
            <p className="text-sm font-bold text-ink">{t("ritual.q3Label")}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "low", label: t("ritual.q3Opt1") },
                  { id: "mid", label: t("ritual.q3Opt2") },
                  { id: "high", label: t("ritual.q3Opt3") },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFreq(opt.id)}
                  className={`rounded-chip px-2.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold border transition-colors ${
                    freq === opt.id
                      ? "bg-ink text-oat border-ink"
                      : "bg-cream-soft text-ink border-ink/15 hover:border-espresso"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Matched Output */}
          {recommendation.plan && (
            <div className="rounded-photo bg-oat border border-espresso/30 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                    {t("ritual.resultEyebrow")}
                  </p>
                  <h3 className="text-lg sm:text-xl font-extrabold text-ink">
                    {bi(recommendation.plan.name)}
                  </h3>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-espresso">
                  {formatIDR(recommendation.plan.priceIDR)}
                  {recommendation.plan.billingCycle === "monthly" && (
                    <span className="text-xs font-medium text-ink/65 ml-1">
                      {t("pricing.perMonth")}
                    </span>
                  )}
                </p>
              </div>
              <p className="text-xs sm:text-sm text-ink/80">
                <span className="font-semibold text-ink">{t("ritual.suggestedWeek")}: </span>
                {recommendation.cadence[lang]}
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link
                  href={`/checkout?plan=${recommendation.plan.slug}`}
                  className="btn-pill-primary flex-1 text-xs sm:text-sm"
                >
                  <span>{t("ritual.ctaCheckout")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/schedule?modality=${recommendation.modality}&plan=${recommendation.plan.slug}`}
                  className="btn-pill-outline flex-1 text-xs sm:text-sm"
                >
                  <span>{t("ritual.ctaSchedule")}</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

