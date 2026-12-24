"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock } from "lucide-react";
import { CLASS_CATALOG } from "@/lib/catalog";
import { useLanguage } from "@/lib/i18n/context";
import type { Modality } from "@/lib/types";

export function ModalityCatalog({
  onOpenPrivateInquiry,
  initialFilter = "all",
}: {
  onOpenPrivateInquiry: () => void;
  initialFilter?: "all" | Modality;
}) {
  const { t, bi } = useLanguage();
  const [filter, setFilter] = useState<"all" | Modality>(initialFilter);

  const tabs: { id: "all" | Modality; label: string }[] = [
    { id: "all", label: t("catalog.tabAll") },
    { id: "reformer", label: t("catalog.tabReformer") },
    { id: "yoga", label: t("catalog.tabYoga") },
    { id: "recovery", label: t("catalog.tabRecovery") },
    { id: "private", label: t("catalog.tabPrivate") },
  ];

  const items =
    filter === "all"
      ? CLASS_CATALOG
      : CLASS_CATALOG.filter((item) => item.modality === filter);

  return (
    <section id="classes" className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 lg:pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("catalog.eyebrow")}
          </p>
          <h2 className="text-[24px] sm:text-[32px] lg:text-[38px] font-extrabold leading-[1.25] text-ink">
            {t("catalog.title")}
          </h2>
          <p className="text-sm sm:text-base text-ink/70 leading-relaxed">
            {t("catalog.subtitle")}
          </p>
        </div>
      </div>

      {/* Horizontal snap filter pills on mobile */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8 snap-x">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`snap-start shrink-0 rounded-pill px-5 min-h-[44px] text-sm font-semibold transition-colors ${
                active
                  ? "bg-ink text-oat"
                  : "bg-cream border border-ink/15 text-ink hover:bg-taupe hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 8 Boutique Class Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((cls) => (
          <article
            key={cls.id}
            className="rounded-card bg-cream border border-ink/10 overflow-hidden flex flex-col justify-between min-w-0"
          >
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={cls.image}
                  alt={bi(cls.name)}
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(transparent 40%, rgba(0,0,0,0.68) 100%)",
                  }}
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="rounded-pill bg-cream/95 px-2.5 py-1 text-[11px] font-bold text-espresso">
                    {bi(cls.levelLabel)}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {cls.durationMin} {t("catalog.min")}
                  </span>
                  <span className="rounded-pill bg-ink/75 px-2.5 py-0.5 text-[11px]">
                    {bi(cls.creditLabel)}
                  </span>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-3.5">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-ink leading-snug">
                    {bi(cls.name)}
                  </h3>
                  {/* Intensity 1 to 5 dots */}
                  <div className="mt-2 flex items-center gap-2 text-xs text-ink/65">
                    <span>{t("catalog.intensity")}:</span>
                    <span className="inline-flex items-center gap-1" aria-label={`${cls.intensity} of 5`}>
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                          key={dot}
                          className={`h-2 w-2 rounded-full ${
                            dot <= cls.intensity ? "bg-espresso" : "bg-ink/15"
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                  {bi(cls.summary)}
                </p>

                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                    {t("catalog.whatYouExperience")}
                  </p>
                  <ul className="space-y-1">
                    {cls.experienceBullets.map((b, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-ink/80 leading-snug"
                      >
                        <Check className="h-3.5 w-3.5 text-espresso shrink-0 mt-0.5" />
                        <span>{bi(b)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {cls.equipment.map((eq, idx) => (
                    <span
                      key={idx}
                      className="rounded-pill bg-oat px-2.5 py-1 text-[11px] font-medium text-ink/80"
                    >
                      {bi(eq)}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 pt-0">
              {cls.modality === "private" ? (
                <button
                  type="button"
                  onClick={onOpenPrivateInquiry}
                  className="btn-pill-outline w-full text-xs"
                >
                  <span>{t("catalog.bookPrivate")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <Link
                  href={`/schedule?modality=${cls.modality}`}
                  className="btn-pill-primary w-full text-xs"
                >
                  <span>{t("catalog.seeTimes")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

