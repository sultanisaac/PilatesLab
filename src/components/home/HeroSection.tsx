"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { SiteConfig } from "@/lib/types";

export function HeroSection({ siteConfig }: { siteConfig: SiteConfig }) {
  const { t, bi } = useLanguage();

  const dockSteps = [
    { num: "01", title: t("funnel.dockStep1"), href: "/memberships" },
    { num: "02", title: t("funnel.dockStep2"), href: "/schedule" },
    { num: "03", title: t("funnel.dockStep3"), href: "/checkout" },
    { num: "04", title: t("funnel.dockStep4"), href: "/member/login" },
  ];

  return (
    <div className="w-full">
      {/* Band 1: Slim Espresso Announcement Bar (CMS Editable) */}
      <div className="w-full bg-espresso text-cream px-4 py-2.5 text-center">
        <Link
          href="/checkout?plan=intro-discovery"
          data-testid="announcement-banner"
          className="inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-medium hover:underline underline-offset-4"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-oat" />
          <span>{bi(siteConfig.announcement)}</span>
        </Link>
      </div>

      {/* Band 2: Full Bleed Architectural Hero */}
      <section className="relative w-full overflow-hidden">
        <div className="relative min-h-[560px] sm:min-h-[620px] lg:min-h-[680px] w-full flex flex-col justify-between">
          {/* Background Studio Photography */}
          <img
            src="/images/hero-reformer-studio.jpg"
            alt="PilatesLab Sunlit Oak Reformer Studio"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          {/* Moon Studio Scrim */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(1,1,1,0.34) 0%, rgba(1,1,1,0.30) 55%, rgba(1,1,1,0.58) 100%)",
            }}
          />

          {/* Hero Copy */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-12 sm:pt-20 pb-8">
            <div className="max-w-2xl space-y-5">
              <span className="inline-flex items-center rounded-pill bg-cream/90 px-4 py-1.5 text-[11px] sm:text-xs font-bold tracking-wider uppercase text-espresso">
                {bi(siteConfig.heroEyebrow)}
              </span>

              <h1 className="text-[28px] sm:text-[40px] lg:text-[48px] font-extrabold leading-[1.22] tracking-tight text-white">
                {bi(siteConfig.heroHeadline)}
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
                {bi(siteConfig.heroSubcopy)}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link href="/schedule" className="btn-pill-white px-7">
                  <span>{t("hero.ctaBook")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/memberships" className="btn-pill-outline-white px-7">
                  <span>{t("hero.ctaMemberships")}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Integrated 4 Stage Interactive Flow Dock */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 pb-6 sm:pb-8">
            <div className="rounded-card bg-cream-soft/95 border border-ink/10 p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-espresso">
                  {t("funnel.dockTitle")}
                </p>
                <span className="hidden sm:inline text-xs font-medium text-ink/60">
                  {t("hero.badgeSeats")}
                </span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {dockSteps.map((step) => (
                  <Link
                    key={step.num}
                    href={step.href}
                    className="group flex items-center justify-between gap-2 rounded-chip bg-cream border border-ink/10 hover:border-espresso hover:bg-oat/60 px-3 py-3 min-h-[52px] transition-colors min-w-0"
                  >
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold text-espresso">
                        {step.num}
                      </span>
                      <span className="block text-xs sm:text-sm font-semibold text-ink leading-tight">
                        {step.title}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-espresso transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

