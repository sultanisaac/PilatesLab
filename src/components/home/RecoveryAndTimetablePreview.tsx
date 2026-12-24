"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, Thermometer, Users } from "lucide-react";
import { formatDateLocalized } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { StudioSession } from "@/lib/types";

export function RecoveryAndTimetablePreview({
  sessions,
}: {
  sessions: StudioSession[];
}) {
  const { t, bi, lang } = useLanguage();

  const protocolSteps = [
    { time: t("recovery.step1Time"), title: t("recovery.step1Title"), desc: t("recovery.step1Desc") },
    { time: t("recovery.step2Time"), title: t("recovery.step2Title"), desc: t("recovery.step2Desc") },
    { time: t("recovery.step3Time"), title: t("recovery.step3Title"), desc: t("recovery.step3Desc") },
    { time: t("recovery.step4Time"), title: t("recovery.step4Title"), desc: t("recovery.step4Desc") },
  ];

  const previewSessions = sessions.filter((s) => s.status === "active").slice(0, 6);

  return (
    <>
      {/* Band 8: Thermal Recovery Sanctuary Deep Dive */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 lg:pb-24">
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

      {/* Band 9: Live Today & Tomorrow Timetable Preview */}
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
    </>
  );
}

