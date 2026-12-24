"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award, Sparkles, Clock, ShowerHead, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { Instructor } from "@/lib/types";

export function InstructorsAndGuide({ instructors }: { instructors: Instructor[] }) {
  const { t, bi } = useLanguage();

  const guideCards = [
    { icon: Sparkles, title: t("guide.card1Title"), body: t("guide.card1Body") },
    { icon: Clock, title: t("guide.card2Title"), body: t("guide.card2Body") },
    { icon: ShowerHead, title: t("guide.card3Title"), body: t("guide.card3Body") },
    { icon: ShieldCheck, title: t("guide.card4Title"), body: t("guide.card4Body") },
  ];

  return (
    <>
      {/* Band 10: Meet the Certified Instructors */}
      <section id="instructors" className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="max-w-2xl space-y-2 mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("instructors.eyebrow")}
          </p>
          <h2 className="text-[24px] sm:text-[34px] font-extrabold leading-[1.25] text-ink">
            {t("instructors.title")}
          </h2>
          <p className="text-sm sm:text-base text-ink/70 leading-relaxed">
            {t("instructors.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {instructors.map((inst) => (
            <article
              key={inst.id}
              className="rounded-card bg-cream border border-ink/10 p-5 flex flex-col justify-between gap-5 min-w-0"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="h-14 w-14 rounded-full flex items-center justify-center font-serif text-xl font-bold text-cream shrink-0"
                    style={{ backgroundColor: inst.accentColor || "#5B3415" }}
                  >
                    {inst.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-ink truncate">{inst.name}</h3>
                    <p className="text-xs font-medium text-espresso leading-snug">
                      {bi(inst.role)}
                    </p>
                  </div>
                </div>

                <div className="rounded-chip bg-oat p-3 space-y-1.5 text-xs">
                  <p className="flex items-start gap-1.5 font-semibold text-ink">
                    <Award className="h-3.5 w-3.5 text-espresso shrink-0 mt-0.5" />
                    <span>{bi(inst.certifications)}</span>
                  </p>
                  <p className="text-ink/70">
                    <span className="font-semibold text-ink">{t("instructors.languagesLabel")}: </span>
                    {inst.languages}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                  {bi(inst.bio)}
                </p>

                <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                  {bi(inst.style)}
                </p>
              </div>

              <Link
                href={`/schedule?instructor=${inst.id}`}
                className="btn-pill-outline w-full text-xs"
              >
                <span>{t("instructors.viewClasses")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Band 11: First Timer Guide, Luxury Amenities & Studio Etiquette */}
      <section className="w-full bg-camel py-14 lg:py-20 border-y border-ink/10">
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
    </>
  );
}

