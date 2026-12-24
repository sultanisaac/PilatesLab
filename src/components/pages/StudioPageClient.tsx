"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  Check,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  ShowerHead,
  Sparkles,
} from "lucide-react";
import { STUDIO_SPACES } from "@/lib/pages-content";
import { useLanguage } from "@/lib/i18n/context";
import type { SiteConfig } from "@/lib/types";
import { PhilosophyAndStandards } from "@/components/home/PhilosophyAndStandards";
import { PrivateEventsReviewsFaq } from "@/components/home/PrivateEventsReviewsFaq";

export function StudioPageClient({ siteConfig }: { siteConfig: SiteConfig }) {
  const { t, bi } = useLanguage();
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const guideCards = [
    { icon: Sparkles, title: t("guide.card1Title"), body: t("guide.card1Body") },
    { icon: Clock, title: t("guide.card2Title"), body: t("guide.card2Body") },
    { icon: ShowerHead, title: t("guide.card3Title"), body: t("guide.card3Body") },
    { icon: ShieldCheck, title: t("guide.card4Title"), body: t("guide.card4Body") },
  ];

  return (
    <div className="w-full">
      {/* Studio Page Hero Header */}
      <section className="w-full bg-cream-soft border-b border-ink/10 py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("pages.studioEyebrow")}
            </p>
            <h1 className="text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.2] text-ink">
              {t("pages.studioTitle")}
            </h1>
            <p className="text-sm sm:text-base text-ink/75 leading-relaxed">
              {t("pages.studioSubtitle")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/schedule" className="btn-pill-dark text-xs sm:text-sm px-6">
              <span>{t("hero.ctaBook")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/classes" className="btn-pill-outline text-xs sm:text-sm px-6">
              <span>{t("nav.classes")}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Philosophy, Three Pillars & Studio Standards */}
      <PhilosophyAndStandards />

      {/* Four Dedicated Spaces Walkthrough */}
      <section className="w-full bg-cream-soft border-y border-ink/10 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("pages.spacesEyebrow")}
            </p>
            <h2 className="text-[24px] sm:text-[34px] font-extrabold leading-[1.25] text-ink">
              {t("pages.spacesTitle")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {STUDIO_SPACES.map((space) => (
              <article
                key={space.id}
                className="rounded-card bg-cream border border-ink/10 overflow-hidden flex flex-col min-w-0"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={space.image}
                    alt={bi(space.name)}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-pill bg-cream/95 px-3 py-1 text-xs font-bold text-espresso">
                    {bi(space.capacityLabel)}
                  </span>
                </div>
                <div className="p-5 sm:p-6 space-y-3.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg sm:text-xl font-extrabold text-ink">
                      {bi(space.name)}
                    </h3>
                    <p className="text-sm text-ink/75 leading-relaxed">
                      {bi(space.description)}
                    </p>
                  </div>
                  <ul className="space-y-1.5 pt-2 border-t border-ink/10">
                    {space.highlights.map((h, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-ink/85"
                      >
                        <Check className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
                        <span>{bi(h)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* First Timer Guide & Luxury Sanctuary Amenities */}
      <section className="w-full bg-camel py-14 lg:py-20 border-b border-ink/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-2 mb-9">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("guide.eyebrow")}
            </p>
            <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.25] text-ink">
              {t("guide.title")}
            </h2>
            <p className="text-sm sm:text-base text-ink/80">{t("guide.subtitle")}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {guideCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-card bg-oat border border-ink/10 p-5 space-y-3 min-w-0"
                >
                  <div className="h-10 w-10 rounded-full bg-espresso text-cream flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-ink">{card.title}</h3>
                  <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Senopati Location & Valet Info */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-14 lg:pt-20">
        <div className="rounded-card bg-cream border border-ink/12 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-espresso flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              <span>{t("footer.visitTitle")}</span>
            </p>
            <p className="text-sm font-semibold text-ink">{bi(siteConfig.locationAddress)}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-espresso flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              <span>{t("footer.hoursLabel")}</span>
            </p>
            <p className="text-sm font-semibold text-ink">{bi(siteConfig.studioHours)}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-espresso flex items-center gap-1.5">
              <Phone className="h-4 w-4" />
              <span>{t("footer.whatsappLabel")}</span>
            </p>
            <p className="text-sm font-semibold text-ink">{siteConfig.whatsappNumber}</p>
            <p className="text-xs text-ink/70 flex items-center gap-1.5">
              <Car className="h-3.5 w-3.5 text-espresso shrink-0" />
              <span>{t("footer.parkingNote")}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Private Events Inquiry + Reviews */}
      <PrivateEventsReviewsFaq
        siteConfig={{ ...siteConfig, faqs: [] }}
        inquiryModalOpen={inquiryOpen}
        setInquiryModalOpen={setInquiryOpen}
      />
    </div>
  );
}

