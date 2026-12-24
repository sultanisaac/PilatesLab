"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ShieldCheck, Thermometer } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { Modality, SiteConfig } from "@/lib/types";
import { ModalityCatalog } from "@/components/home/ModalityCatalog";
import { PrivateEventsReviewsFaq } from "@/components/home/PrivateEventsReviewsFaq";

export function ClassesPageClient({ siteConfig }: { siteConfig: SiteConfig }) {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const rawModality = searchParams.get("modality");
  const initialFilter: "all" | Modality =
    rawModality === "reformer" ||
    rawModality === "yoga" ||
    rawModality === "recovery" ||
    rawModality === "private"
      ? rawModality
      : "all";

  const [inquiryOpen, setInquiryOpen] = useState(false);

  const protocolSteps = [
    { time: t("recovery.step1Time"), title: t("recovery.step1Title"), desc: t("recovery.step1Desc") },
    { time: t("recovery.step2Time"), title: t("recovery.step2Title"), desc: t("recovery.step2Desc") },
    { time: t("recovery.step3Time"), title: t("recovery.step3Title"), desc: t("recovery.step3Desc") },
    { time: t("recovery.step4Time"), title: t("recovery.step4Title"), desc: t("recovery.step4Desc") },
  ];

  return (
    <div className="w-full">
      {/* Page Hero Header */}
      <section className="w-full bg-cream-soft border-b border-ink/10 py-12 lg:py-16 mb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("pages.classesEyebrow")}
            </p>
            <h1 className="text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.2] text-ink">
              {t("pages.classesTitle")}
            </h1>
            <p className="text-sm sm:text-base text-ink/75 leading-relaxed">
              {t("pages.classesSubtitle")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/schedule" className="btn-pill-dark text-xs sm:text-sm px-6">
              <span>{t("hero.ctaBook")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/memberships" className="btn-pill-outline text-xs sm:text-sm px-6">
              <span>{t("hero.ctaMemberships")}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Complete 8 Signature Modalities Catalog */}
      <ModalityCatalog
        initialFilter={initialFilter}
        onOpenPrivateInquiry={() => setInquiryOpen(true)}
      />

      {/* Full 45 Minute Thermal Contrast Recovery Sanctuary Deep Dive */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 lg:pb-20">
        <div className="rounded-card bg-cream border border-ink/10 p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4 min-w-0">
              <div className="overflow-hidden rounded-photo border border-ink/10">
                <img
                  src="/images/modality-recovery.jpg"
                  alt="PilatesLab Cedar Infrared Sauna and Travertine Cold Plunge"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
              <div className="rounded-photo bg-oat p-4 flex items-start gap-3 border border-ink/10">
                <ShieldCheck className="h-5 w-5 text-espresso shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-ink">{t("recovery.hygieneTitle")}</p>
                  <p className="text-xs text-ink/75 leading-relaxed">
                    {t("recovery.hygieneDesc")}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5 min-w-0">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-espresso flex items-center gap-1.5">
                  <Thermometer className="h-4 w-4" />
                  <span>{t("recovery.eyebrow")}</span>
                </p>
                <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.28] text-ink">
                  {t("recovery.title")}
                </h2>
                <p className="text-sm sm:text-base text-ink/75 leading-relaxed">
                  {t("recovery.subtitle")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {protocolSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="rounded-photo bg-cream-soft border border-ink/10 p-4 space-y-1.5"
                  >
                    <span className="inline-block rounded-pill bg-espresso px-2.5 py-0.5 text-[11px] font-bold text-cream">
                      {step.time}
                    </span>
                    <h3 className="text-sm font-bold text-ink">{step.title}</h3>
                    <p className="text-xs text-ink/75 leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <Link
                  href="/schedule?modality=recovery"
                  className="btn-pill-primary px-7 text-sm"
                >
                  <span>{t("recovery.ctaReserve")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Private 1:1 / Bridal / Corporate Inquiry Band & Modal */}
      <PrivateEventsReviewsFaq
        siteConfig={{ ...siteConfig, faqs: [] }}
        inquiryModalOpen={inquiryOpen}
        setInquiryModalOpen={setInquiryOpen}
      />
    </div>
  );
}

