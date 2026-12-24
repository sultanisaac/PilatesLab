"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, Check, Clock, Sparkles } from "lucide-react";
import { INSTRUCTOR_EXTENDED } from "@/lib/pages-content";
import { useLanguage } from "@/lib/i18n/context";
import type { Instructor } from "@/lib/types";

export function InstructorsPageClient({ instructors }: { instructors: Instructor[] }) {
  const { t, bi } = useLanguage();

  return (
    <div className="w-full">
      {/* Page Hero Header */}
      <section className="w-full bg-cream-soft border-b border-ink/10 py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("pages.instructorsEyebrow")}
            </p>
            <h1 className="text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.2] text-ink">
              {t("pages.instructorsTitle")}
            </h1>
            <p className="text-sm sm:text-base text-ink/75 leading-relaxed">
              {t("pages.instructorsSubtitle")}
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

      {/* Rich Expanded Faculty Profiles */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 lg:py-16 space-y-6">
        {instructors.map((inst) => {
          const ext = INSTRUCTOR_EXTENDED[inst.id];
          return (
            <article
              key={inst.id}
              id={inst.id}
              className="rounded-card bg-cream border border-ink/12 p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            >
              {/* Left Identity & Credentials */}
              <div className="lg:col-span-4 space-y-4 min-w-0">
                <div className="flex items-center gap-4">
                  <div
                    className="h-16 w-16 sm:h-20 sm:w-20 rounded-full flex items-center justify-center font-serif text-2xl sm:text-3xl font-bold text-cream shrink-0"
                    style={{ backgroundColor: inst.accentColor || "#5B3415" }}
                  >
                    {inst.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
                      {inst.name}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-espresso mt-0.5">
                      {bi(inst.role)}
                    </p>
                    <p className="text-xs text-ink/65 mt-1">
                      {t("instructors.languagesLabel")}: <strong>{inst.languages}</strong>
                    </p>
                  </div>
                </div>

                <div className="rounded-photo bg-oat border border-ink/10 p-4 space-y-2.5 text-xs">
                  <p className="flex items-start gap-2 font-semibold text-ink">
                    <Award className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
                    <span>{bi(inst.certifications)}</span>
                  </p>
                  {ext && (
                    <>
                      <p className="flex items-start gap-2 text-ink/80">
                        <Clock className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
                        <span>
                          <strong>{t("pages.experienceLabel")}: </strong>
                          {bi(ext.experience)}
                        </span>
                      </p>
                      <p className="flex items-start gap-2 text-ink/80">
                        <BookOpen className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
                        <span>
                          <strong>{t("pages.trainingLabel")}: </strong>
                          {bi(ext.trainingHours)}
                        </span>
                      </p>
                    </>
                  )}
                </div>

                <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                  {bi(inst.style)}
                </p>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 pt-1">
                  <Link
                    href={`/schedule?instructor=${inst.id}`}
                    className="btn-pill-dark w-full text-xs sm:text-sm"
                  >
                    <span>{t("instructors.viewClasses")}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/checkout?plan=private-assessment"
                    className="btn-pill-outline w-full text-xs"
                  >
                    <span>{t("catalog.bookPrivate")}</span>
                  </Link>
                </div>
              </div>

              {/* Right Deep Philosophy, Signature Classes & Focus Areas */}
              <div className="lg:col-span-8 space-y-5 min-w-0">
                <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
                  {bi(inst.bio)}
                </p>

                {ext && (
                  <>
                    <div className="rounded-photo bg-cream-soft border border-ink/10 p-4 sm:p-5 space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-espresso flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{t("pages.philosophyLabel")}</span>
                      </p>
                      <p className="font-serif italic text-lg sm:text-xl text-ink leading-relaxed">
                        &ldquo;{bi(ext.philosophy)}&rdquo;
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-photo bg-oat/70 border border-ink/10 p-4 space-y-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-espresso">
                          {t("pages.signatureClassesLabel")}
                        </h3>
                        <ul className="space-y-1.5">
                          {ext.signatureClasses.map((sc, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs sm:text-sm text-ink/85"
                            >
                              <Check className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
                              <span>{bi(sc)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-photo bg-oat/70 border border-ink/10 p-4 space-y-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-espresso">
                          {t("pages.focusAreasLabel")}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {ext.focusAreas.map((area, idx) => (
                            <span
                              key={idx}
                              className="rounded-pill bg-cream border border-ink/10 px-3 py-1.5 text-xs font-semibold text-ink"
                            >
                              {bi(area)}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-ink/70 pt-1">{bi(ext.privateNote)}</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

