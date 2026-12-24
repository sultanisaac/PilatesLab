"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
  Star,
  ThermometerSnowflake,
  Users,
  Wallet,
} from "lucide-react";
import { formatDateLocalized } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { Instructor, SiteConfig, StudioSession } from "@/lib/types";

export function StudioTeaser() {
  const { t } = useLanguage();

  const standards = [
    { icon: ShieldCheck, value: t("standards.s1Value"), label: t("standards.s1Label") },
    { icon: Calendar, value: t("standards.s2Value"), label: t("standards.s2Label") },
    { icon: ThermometerSnowflake, value: t("standards.s3Value"), label: t("standards.s3Label") },
    { icon: Wallet, value: t("standards.s4Value"), label: t("standards.s4Label") },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 min-w-0">
          <div className="overflow-hidden rounded-photo border border-ink/10">
            <img
              src="/images/studio-lounge.jpg"
              alt="PilatesLab Travertine Tea Lounge & Reception"
              className="w-full aspect-[16/10] object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4 min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("philosophy.eyebrow")}
          </p>
          <h2 className="text-[24px] sm:text-[32px] lg:text-[36px] font-extrabold leading-[1.25] text-ink">
            {t("philosophy.title")}
          </h2>
          <p className="text-sm sm:text-base text-ink/75 leading-relaxed">
            {t("philosophy.intro")}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="rounded-pill bg-cream border border-ink/10 px-3.5 py-1.5 text-xs font-semibold text-espresso">
              {t("philosophy.pillar1Title")}
            </span>
            <span className="rounded-pill bg-cream border border-ink/10 px-3.5 py-1.5 text-xs font-semibold text-espresso">
              {t("philosophy.pillar2Title")}
            </span>
            <span className="rounded-pill bg-cream border border-ink/10 px-3.5 py-1.5 text-xs font-semibold text-espresso">
              {t("philosophy.pillar3Title")}
            </span>
          </div>
          <div className="pt-2">
            <Link
              href="/studio"
              data-testid="home-explore-studio-btn"
              className="btn-pill-dark text-xs sm:text-sm px-6"
            >
              <span>{t("pages.exploreStudioCta")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Studio Proof Strip */}
      <div className="rounded-card bg-taupe p-5 sm:p-7">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {standards.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.value}
                className="rounded-photo bg-oat border border-ink/10 p-4 flex flex-col justify-between gap-2.5 min-w-0"
              >
                <div className="h-9 w-9 rounded-full bg-espresso text-cream flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-base sm:text-lg font-extrabold text-ink leading-tight">
                    {s.value}
                  </p>
                  <p className="text-xs text-ink/70 leading-snug">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ClassesTeaser() {
  const { t, lang } = useLanguage();

  const highlights = [
    {
      href: "/classes?modality=reformer",
      image: "/images/modality-reformer.jpg",
      badge: { en: "Reformer Pilates · 50 min", id: "Reformer Pilates · 50 mnt" },
      title: { en: "Reformer Foundations & Sculpt", id: "Reformer Foundations & Sculpt" },
      summary: {
        en: "Spring loaded precision on custom light oak Reformers capped at 12 beds per room.",
        id: "Presisi resistansi pegas di atas Reformer kayu ek kustom dengan batas 12 bed per ruang.",
      },
    },
    {
      href: "/classes?modality=reformer",
      image: "/images/Reformer_jump_and_cardio_workout.jpg",
      badge: { en: "Jumpboard · 50 min", id: "Jumpboard · 50 mnt" },
      title: { en: "Reformer Jump & Cardio", id: "Reformer Jump & Cardio" },
      summary: {
        en: "Low impact horizontal plyometric jumpboard intervals for heart rate and joint safe stamina.",
        id: "Interval plyometrik jumpboard ramah sendi untuk detak jantung sehat dan stamina.",
      },
    },
    {
      href: "/classes?modality=yoga",
      image: "/images/modality-yoga.jpg",
      badge: { en: "Yoga & Breath · 60 min", id: "Yoga & Napas · 60 mnt" },
      title: { en: "Slow Align Vinyasa & Sound Bath", id: "Slow Align Vinyasa & Sound Bath" },
      summary: {
        en: "Breath led mobility flows and supported Yin postures with live crystal singing bowls.",
        id: "Aliran mobilitas selaras napas dan postur Yin bertopang mangkuk kristal suara.",
      },
    },
    {
      href: "/classes?modality=recovery",
      image: "/images/modality-recovery.jpg",
      badge: { en: "Thermal Suite · 45 min", id: "Suite Termal · 45 mnt" },
      title: { en: "Infrared Sauna & 8°C Cold Plunge", id: "Sauna Inframerah & Cold Plunge 8°C" },
      summary: {
        en: "Private Nordic Japandi contrast therapy pods with continuous UV + ozone sanitation.",
        id: "Pod terapi kontras privat bergaya Nordic Japandi dengan sanitasi UV + ozon berkelanjutan.",
      },
    },
  ];

  return (
    <section id="classes" className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 lg:pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("catalog.eyebrow")}
          </p>
          <h2 className="text-[24px] sm:text-[32px] lg:text-[36px] font-extrabold leading-[1.25] text-ink">
            {t("pages.classesTeaserTitle")}
          </h2>
          <p className="text-sm sm:text-base text-ink/70 leading-relaxed">
            {t("pages.classesTeaserSubtitle")}
          </p>
        </div>
        <Link
          href="/classes"
          data-testid="home-explore-classes-btn"
          className="btn-pill-primary text-xs sm:text-sm px-6 shrink-0 self-start md:self-auto"
        >
          <span>{t("pages.exploreClassesCta")}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {highlights.map((card) => (
          <Link
            key={card.title.en}
            href={card.href}
            className="group rounded-card bg-cream border border-ink/10 hover:border-espresso overflow-hidden flex flex-col justify-between transition-colors min-w-0"
          >
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={card.image}
                  alt={card.title[lang]}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(transparent 45%, rgba(0,0,0,0.58) 100%)",
                  }}
                />
                <span className="absolute bottom-3 left-3 rounded-pill bg-cream/95 px-2.5 py-1 text-[11px] font-bold text-espresso">
                  {card.badge[lang]}
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-2">
                <h3 className="text-base font-extrabold text-ink leading-snug group-hover:text-espresso transition-colors">
                  {card.title[lang]}
                </h3>
                <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                  {card.summary[lang]}
                </p>
              </div>
            </div>

            <div className="px-4 sm:px-5 pb-4 pt-1 flex items-center gap-1.5 text-xs font-bold text-espresso">
              <span>{t("pages.viewClassDetails")}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function LiveTimetablePreviewBand({ sessions }: { sessions: StudioSession[] }) {
  const { t, bi, lang } = useLanguage();
  const previewSessions = sessions.filter((s) => s.status === "active").slice(0, 6);

  return (
    <section className="w-full bg-cream-soft py-14 lg:py-20 border-y border-ink/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("preview.eyebrow")}
            </p>
            <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.25] text-ink">
              {t("preview.title")}
            </h2>
            <p className="text-sm text-ink/70">{t("preview.subtitle")}</p>
          </div>
          <Link href="/schedule" className="btn-pill-outline text-xs sm:text-sm shrink-0">
            <span>{t("preview.viewFull")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {previewSessions.map((ses) => {
            const bookedCount = Object.keys(ses.bookedSpots).length;
            const spotsLeft = Math.max(0, ses.capacity - bookedCount);
            const isFull = spotsLeft === 0;
            const ctaText = isFull
              ? t("preview.joinWaitlist")
              : ses.spotType === "bed"
                ? t("preview.pickSpot")
                : ses.spotType === "mat"
                  ? t("preview.pickMat")
                  : t("preview.pickPod");

            return (
              <div
                key={ses.id}
                className="rounded-card bg-taupe p-4 sm:p-5 flex flex-col justify-between gap-3.5 min-w-0"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink/80">
                      {formatDateLocalized(ses.date, lang)} · {ses.startTime} ({ses.durationMin}{" "}
                      {t("catalog.min")})
                    </p>
                    <h3 className="text-base sm:text-lg font-extrabold text-ink truncate mt-0.5">
                      {bi(ses.title)}
                    </h3>
                    <p className="text-xs font-medium text-ink/80 mt-0.5">
                      {ses.instructorName} · {bi(ses.room)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-pill bg-cream px-2.5 py-1 text-[11px] font-bold uppercase text-espresso">
                    {ses.modality}
                  </span>
                </div>

                <div className="rounded-photo bg-cream p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Users className="h-4 w-4 text-espresso shrink-0" />
                    {isFull ? (
                      <span className="text-status-err">
                        {t("preview.fullLabel")} · {ses.waitlist.length}{" "}
                        {t("preview.waitlistCount")}
                      </span>
                    ) : (
                      <span className="text-status-ok">
                        {spotsLeft} {t("preview.bedsLeft")} {ses.capacity}{" "}
                        {t("preview.spotsLeftLabel")}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/schedule?sessionId=${ses.id}&date=${ses.date}`}
                    className={
                      isFull
                        ? "btn-pill-outline text-xs px-4 min-h-[40px]"
                        : "btn-pill-dark text-xs px-4 min-h-[40px]"
                    }
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>{ctaText}</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function InstructorsTeaser({ instructors }: { instructors: Instructor[] }) {
  const { t, bi } = useLanguage();

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("instructors.eyebrow")}
          </p>
          <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.25] text-ink">
            {t("instructors.title")}
          </h2>
          <p className="text-sm sm:text-base text-ink/70">{t("instructors.subtitle")}</p>
        </div>
        <Link
          href="/instructors"
          data-testid="home-explore-instructors-btn"
          className="btn-pill-outline text-xs sm:text-sm px-6 shrink-0 self-start md:self-auto"
        >
          <span>{t("pages.meetInstructorsCta")}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {instructors.map((inst) => (
          <Link
            key={inst.id}
            href={`/instructors#${inst.id}`}
            className="group rounded-card bg-cream border border-ink/10 hover:border-espresso p-5 flex flex-col justify-between gap-4 transition-colors min-w-0"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span
                  className="h-12 w-12 rounded-full flex items-center justify-center font-serif text-lg font-bold text-cream shrink-0"
                  style={{ backgroundColor: inst.accentColor || "#5B3415" }}
                >
                  {inst.avatarInitials}
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-ink truncate group-hover:text-espresso transition-colors">
                    {inst.name}
                  </h3>
                  <p className="text-xs text-espresso leading-snug">{bi(inst.role)}</p>
                </div>
              </div>
              <p className="text-xs text-ink/75 leading-relaxed line-clamp-3">
                {bi(inst.bio)}
              </p>
            </div>
            <div className="flex items-center justify-between text-[11px] font-bold text-espresso pt-2 border-t border-ink/10">
              <span>{inst.languages}</span>
              <span className="inline-flex items-center gap-1">
                {t("pages.viewClassDetails")}
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ReviewsAndFaqTeaser({ siteConfig }: { siteConfig: SiteConfig }) {
  const { t, bi } = useLanguage();
  const [reviewIdx, setReviewIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    siteConfig.faqs[0]?.id || null
  );

  const reviews = siteConfig.testimonials;
  const visibleReviews = [
    reviews[reviewIdx % reviews.length],
    reviews[(reviewIdx + 1) % reviews.length],
    reviews[(reviewIdx + 2) % reviews.length],
  ].filter(Boolean);

  const teaserFaqs = siteConfig.faqs.slice(0, 4);

  return (
    <>
      {/* Reviews Carousel */}
      <section className="w-full bg-cream-soft py-14 lg:py-20 border-y border-ink/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-widest text-espresso">
                {t("reviews.eyebrow")}
              </p>
              <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.25] text-ink">
                {t("reviews.title")}
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={t("reviews.prev")}
                onClick={() =>
                  setReviewIdx((prev) => (prev - 1 + reviews.length) % reviews.length)
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-ink bg-cream text-ink hover:bg-ink hover:text-oat transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label={t("reviews.next")}
                onClick={() => setReviewIdx((prev) => (prev + 1) % reviews.length)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-ink bg-cream text-ink hover:bg-ink hover:text-oat transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {visibleReviews.map((rev, idx) => (
              <article
                key={`${rev.id}-${idx}`}
                className={`rounded-card bg-cream border border-ink/10 p-6 flex flex-col justify-between gap-4 min-w-0 ${
                  idx > 0 ? "hidden md:flex" : "flex"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-espresso">
                      {Array.from({ length: rev.rating }).map((_, sIdx) => (
                        <Star key={sIdx} className="h-4 w-4 fill-espresso" />
                      ))}
                    </div>
                    <span className="rounded-pill bg-oat px-2.5 py-0.5 text-[11px] font-semibold text-espresso">
                      {bi(rev.tag)}
                    </span>
                  </div>
                  <p className="text-sm text-ink/85 leading-relaxed">
                    &ldquo;{bi(rev.quote)}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-ink/10">
                  <p className="text-sm font-bold text-ink">{rev.author}</p>
                  <p className="text-xs text-ink/60">{bi(rev.role)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Compact FAQ Teaser */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="text-center space-y-2 mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("faq.eyebrow")}
          </p>
          <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.25] text-ink">
            {t("faq.title")}
          </h2>
          <p className="text-sm sm:text-base text-ink/70">{t("faq.subtitle")}</p>
        </div>

        <div className="space-y-3">
          {teaserFaqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-card bg-cream border border-ink/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 min-h-[54px] text-left font-bold text-sm sm:text-base text-ink hover:bg-cream-soft transition-colors"
                >
                  <span>{bi(faq.question)}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-espresso transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-sm text-ink/75 leading-relaxed border-t border-ink/10">
                    {bi(faq.answer)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-7 text-center">
          <Link
            href="/faq"
            data-testid="home-explore-faq-btn"
            className="btn-pill-outline text-xs sm:text-sm px-7"
          >
            <span>{t("pages.readAllFaqCta")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

