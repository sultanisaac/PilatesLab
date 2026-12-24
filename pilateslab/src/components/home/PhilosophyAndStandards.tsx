"use client";

import React from "react";
import { Sparkles, Wind, Flame, ShieldCheck, Calendar, ThermometerSnowflake, Wallet } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export function PhilosophyAndStandards() {
  const { t } = useLanguage();

  const pillars = [
    {
      num: "01",
      icon: Sparkles,
      title: t("philosophy.pillar1Title"),
      body: t("philosophy.pillar1Body"),
    },
    {
      num: "02",
      icon: Wind,
      title: t("philosophy.pillar2Title"),
      body: t("philosophy.pillar2Body"),
    },
    {
      num: "03",
      icon: Flame,
      title: t("philosophy.pillar3Title"),
      body: t("philosophy.pillar3Body"),
    },
  ];

  const standards = [
    { icon: ShieldCheck, value: t("standards.s1Value"), label: t("standards.s1Label") },
    { icon: Calendar, value: t("standards.s2Value"), label: t("standards.s2Label") },
    { icon: ThermometerSnowflake, value: t("standards.s3Value"), label: t("standards.s3Label") },
    { icon: Wallet, value: t("standards.s4Value"), label: t("standards.s4Label") },
  ];

  return (
    <>
      {/* Band 3: Philosophy & Three Pillar Method */}
      <section id="philosophy" className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Studio Lounge Photography + Ethos Card */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div className="overflow-hidden rounded-photo border border-ink/10">
              <img
                src="/images/studio-lounge.jpg"
                alt="PilatesLab Travertine Tea Lounge & Reception"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
            <div className="rounded-card bg-cream-soft border border-ink/10 p-5 sm:p-6 space-y-2">
              <h3 className="font-serif text-2xl font-bold text-espresso">
                {t("philosophy.ethosTitle")}
              </h3>
              <p className="text-sm text-ink/75 leading-relaxed">
                {t("philosophy.ethosBody")}
              </p>
            </div>
          </div>

          {/* Right: 3 Pillar Breakdown */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-espresso">
                {t("philosophy.eyebrow")}
              </p>
              <h2 className="text-[24px] sm:text-[32px] lg:text-[36px] font-extrabold leading-[1.28] text-ink">
                {t("philosophy.title")}
              </h2>
              <p className="text-sm sm:text-base text-ink/75 leading-relaxed">
                {t("philosophy.intro")}
              </p>
            </div>

            <div className="space-y-3.5">
              {pillars.map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.num}
                    className="rounded-card bg-cream border border-ink/10 p-5 flex items-start gap-4"
                  >
                    <div className="h-11 w-11 rounded-full bg-taupe/35 text-espresso flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-espresso">{p.num}</span>
                        <h3 className="text-base sm:text-lg font-bold text-ink">
                          {p.title}
                        </h3>
                      </div>
                      <p className="text-sm text-ink/75 leading-relaxed">{p.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Studio Standards & Proof Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-14 lg:pb-20">
        <div className="rounded-card bg-taupe p-5 sm:p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {standards.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.value}
                  className="rounded-photo bg-oat border border-ink/10 p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0"
                >
                  <div className="h-9 w-9 rounded-full bg-espresso text-cream flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base sm:text-lg font-extrabold text-ink leading-tight">
                      {s.value}
                    </p>
                    <p className="text-xs sm:text-sm text-ink/70 leading-snug">
                      {s.label}
                    </p>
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

