"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { formatIDR } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { PlanItem } from "@/lib/types";

export function PricingSection({ plans }: { plans: PlanItem[] }) {
  const { t, bi, lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<"membership" | "pack" | "recovery">("membership");
  const [showMatrix, setShowMatrix] = useState(false);

  const introPlan = plans.find((p) => p.slug === "intro-discovery");
  const memberships = plans.filter((p) => p.category === "membership");
  const packs = plans.filter((p) => p.category === "pack");
  const recoveryAndPrivate = plans.filter(
    (p) => p.category === "recovery" || p.category === "private"
  );

  const visiblePlans =
    activeTab === "membership"
      ? memberships
      : activeTab === "pack"
        ? packs
        : recoveryAndPrivate;

  return (
    <section id="memberships" className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
      <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-espresso">
          {t("pricing.eyebrow")}
        </p>
        <h2 className="text-[24px] sm:text-[34px] lg:text-[38px] font-extrabold leading-[1.25] text-ink">
          {t("pricing.title")}
        </h2>
        <p className="text-sm sm:text-base text-ink/70 leading-relaxed">
          {t("pricing.subtitle")}
        </p>
      </div>

      {/* Spotlight: First Timer Intro Discovery Ritual */}
      {introPlan && (
        <div className="mb-10 rounded-card bg-cream border-2 border-espresso p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-espresso px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cream">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t("pricing.introBadge")}</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-ink">
                {bi(introPlan.name)}
              </h3>
              <p className="text-sm sm:text-base font-medium text-ink/85">
                {bi(introPlan.tagline)}
              </p>
              <p className="text-xs text-ink/65">{t("pricing.introLimit")}</p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0">
              <div className="lg:text-right">
                {introPlan.compareAtIDR && (
                  <p className="text-xs text-ink/55 line-through">
                    {t("pricing.introNormal")} {formatIDR(introPlan.compareAtIDR)}
                  </p>
                )}
                <p className="text-2xl sm:text-3xl font-extrabold text-espresso">
                  {formatIDR(introPlan.priceIDR)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
                <Link
                  href={`/checkout?plan=${introPlan.slug}`}
                  className="btn-pill-dark flex-1 sm:flex-initial px-6 text-xs sm:text-sm"
                >
                  <span>{t("pricing.introCta")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/schedule?plan=${introPlan.slug}`}
                  className="btn-pill-outline flex-1 sm:flex-initial px-5 text-xs sm:text-sm"
                >
                  <span>{t("pricing.browseTimetable")}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Pricing Tabs */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex flex-wrap justify-center gap-2 rounded-card sm:rounded-pill bg-cream-soft border border-ink/10 p-1.5 w-full sm:w-auto">
          {(
            [
              { id: "membership", label: t("pricing.tabMemberships") },
              { id: "pack", label: t("pricing.tabPacks") },
              { id: "recovery", label: t("pricing.tabRecovery") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              data-testid={`pricing-tab-${tab.id}`}
              className={`rounded-pill px-4 sm:px-5 min-h-[44px] text-xs sm:text-sm font-semibold transition-colors flex-1 sm:flex-initial ${
                activeTab === tab.id
                  ? "bg-ink text-oat"
                  : "text-ink/80 hover:text-espresso"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Signature Moon Studio Tonal Package Cards */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          visiblePlans.length === 3
            ? "md:grid-cols-3"
            : "md:grid-cols-2 lg:grid-cols-4"
        }`}
      >
        {visiblePlans.map((plan) => (
          <div
            key={plan.slug}
            className={`rounded-card p-5 flex flex-col justify-between min-w-0 ${
              plan.highlight
                ? "bg-taupe ring-2 ring-espresso"
                : "bg-taupe"
            }`}
          >
            {/* Outer Taupe Header & IDR Price */}
            <div className="space-y-2 pb-4">
              <div className="flex items-start justify-between gap-2 min-h-[26px]">
                <h3 className="text-lg sm:text-xl font-extrabold text-ink leading-snug">
                  {bi(plan.name)}
                </h3>
                {plan.badge && (
                  <span className="shrink-0 rounded-pill bg-espresso px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-cream">
                    {bi(plan.badge)}
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1.5 pt-1">
                <span className="text-2xl sm:text-[26px] font-extrabold text-ink">
                  {formatIDR(plan.priceIDR)}
                </span>
                {plan.billingCycle === "monthly" && (
                  <span className="text-xs font-semibold text-ink/75">
                    {t("pricing.perMonth")}
                  </span>
                )}
              </div>

              <p className="text-xs font-medium text-ink/85 leading-snug">
                {bi(plan.tagline)}
              </p>

              <p className="text-[11px] font-semibold text-ink/70">
                {t("pricing.validFor")} {plan.validityDays} {t("pricing.days")}
                {plan.perClassRateIDR
                  ? ` · ${formatIDR(plan.perClassRateIDR)} ${
                      plan.category === "recovery" || plan.category === "private"
                        ? t("pricing.perSession")
                        : t("pricing.perClass")
                    }`
                  : ""}
              </p>
            </div>

            {/* Inset Oat Facts Box (Moon Studio Signature) */}
            <div className="rounded-photo bg-oat border border-[#EDEDED] p-4 flex-1 flex flex-col justify-between gap-4">
              <ul className="space-y-2">
                {plan.features.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs sm:text-[13px] text-ink/85 leading-snug"
                  >
                    <Check className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
                    <span>{bi(feat)}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 pt-2">
                <Link
                  href={`/checkout?plan=${plan.slug}`}
                  data-testid={`select-plan-${plan.slug}`}
                  className="btn-pill-dark w-full text-xs"
                >
                  <span>{t("pricing.selectCheckout")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/schedule?plan=${plan.slug}`}
                  className="btn-pill-outline w-full text-xs"
                >
                  <span>{t("pricing.browseTimetable")}</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Expandable Full Comparison Matrix */}
      <div className="mt-8 text-center">
        <button
          type="button"
          onClick={() => setShowMatrix((prev) => !prev)}
          className="btn-pill-outline text-xs sm:text-sm px-6"
        >
          <span>
            {showMatrix
              ? t("pricing.compareToggleHide")
              : t("pricing.compareToggleShow")}
          </span>
          {showMatrix ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showMatrix && (
          <div className="mt-6 rounded-card bg-cream border border-ink/12 p-4 sm:p-6 text-left overflow-x-auto">
            <table className="w-full min-w-[620px] text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-ink/15">
                  <th className="py-3 pr-4 font-bold text-ink">{t("pricing.matrixFeature")}</th>
                  <th className="py-3 px-3 font-bold text-ink">Essential Flow</th>
                  <th className="py-3 px-3 font-bold text-espresso">Signature Unlimited</th>
                  <th className="py-3 px-3 font-bold text-ink">Ritual All Access</th>
                  <th className="py-3 pl-3 font-bold text-ink">
                    {lang === "id" ? "Paket Kelas" : "Class Packs"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                <tr>
                  <td className="py-3 pr-4 font-medium">{t("pricing.matrixReformer")}</td>
                  <td className="py-3 px-3">{lang === "id" ? "8 / bln" : "8 / mo"}</td>
                  <td className="py-3 px-3 font-semibold text-espresso">{t("pricing.unlimited")}</td>
                  <td className="py-3 px-3 font-semibold">{t("pricing.unlimited")}</td>
                  <td className="py-3 pl-3">{t("pricing.walletCredits")}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">{t("pricing.matrixYoga")}</td>
                  <td className="py-3 px-3">{lang === "id" ? "8 / bln" : "8 / mo"}</td>
                  <td className="py-3 px-3 font-semibold text-espresso">{t("pricing.unlimited")}</td>
                  <td className="py-3 px-3 font-semibold">{t("pricing.unlimited")}</td>
                  <td className="py-3 pl-3">{t("pricing.walletCredits")}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">{t("pricing.matrixRecovery")}</td>
                  <td className="py-3 px-3">
                    {lang === "id" ? "Diskon 10% tambahan" : "10% off add on"}
                  </td>
                  <td className="py-3 px-3 font-semibold text-espresso">
                    {lang === "id" ? "2 / bln" : "2 / mo"}
                  </td>
                  <td className="py-3 px-3 font-semibold">
                    {lang === "id" ? "Hingga 12 / bln" : "Up to 12 / mo"}
                  </td>
                  <td className="py-3 pl-3">
                    {lang === "id" ? "Paket Pemulihan" : "Recovery Pack"}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">{t("pricing.matrixWindow")}</td>
                  <td className="py-3 px-3">14 {t("pricing.days")}</td>
                  <td className="py-3 px-3 font-semibold text-espresso">21 {t("pricing.days")}</td>
                  <td className="py-3 px-3 font-semibold">30 {t("pricing.days")}</td>
                  <td className="py-3 pl-3">
                    {lang === "id" ? "14 hingga 21 hari" : "14 to 21 days"}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">{t("pricing.matrixGuest")}</td>
                  <td className="py-3 px-3">
                    {lang === "id" ? "1 / kuartal" : "1 / quarter"}
                  </td>
                  <td className="py-3 px-3 font-semibold text-espresso">
                    {lang === "id" ? "1 / bln" : "1 / mo"}
                  </td>
                  <td className="py-3 px-3 font-semibold">
                    {lang === "id" ? "2 / bln" : "2 / mo"}
                  </td>
                  <td className="py-3 pl-3">
                    {lang === "id" ? "Paket 20: 1 tiket" : "20 Pack: 1 pass"}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">{t("pricing.matrixFreeze")}</td>
                  <td className="py-3 px-3">{lang === "id" ? "1x / thn" : "1x / yr"}</td>
                  <td className="py-3 px-3 font-semibold text-espresso">
                    {lang === "id" ? "1x 14 hari / thn" : "1x 14d / yr"}
                  </td>
                  <td className="py-3 px-3 font-semibold">
                    {lang === "id" ? "2x 14 hari / thn" : "2x 14d / yr"}
                  </td>
                  <td className="py-3 pl-3">
                    {lang === "id" ? "Berlaku 60 hingga 180 hari" : "60 to 180d validity"}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">{t("pricing.matrixCancel")}</td>
                  <td className="py-3 px-3 text-status-ok font-semibold">{t("pricing.yes")}</td>
                  <td className="py-3 px-3 text-status-ok font-semibold">{t("pricing.yes")}</td>
                  <td className="py-3 px-3 text-status-ok font-semibold">{t("pricing.yes")}</td>
                  <td className="py-3 pl-3 text-status-ok font-semibold">{t("pricing.yes")}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
