"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Sparkles,
  Star,
  X,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { SiteConfig } from "@/lib/types";

export function PrivateEventsReviewsFaq({
  siteConfig,
  inquiryModalOpen,
  setInquiryModalOpen,
}: {
  siteConfig: SiteConfig;
  inquiryModalOpen: boolean;
  setInquiryModalOpen: (open: boolean) => void;
}) {
  const { t, bi } = useLanguage();
  const [reviewIdx, setReviewIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    siteConfig.faqs[0]?.id || null
  );

  // Inquiry Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+62 ");
  const [category, setCategory] = useState<"private" | "bridal" | "corporate">("private");
  const [groupSize, setGroupSize] = useState("1");
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");

  const reviews = siteConfig.testimonials;
  const visibleReviews = [
    reviews[reviewIdx % reviews.length],
    reviews[(reviewIdx + 1) % reviews.length],
    reviews[(reviewIdx + 2) % reviews.length],
  ].filter(Boolean);

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          category,
          groupSize,
          preferredDate,
          notes,
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Could not submit inquiry.");
      }
      setSubmitted(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Band 12: Private 1:1, Bridal & Corporate Wellness */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="rounded-card bg-taupe p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" />
              <span>{t("privateEvents.eyebrow")}</span>
            </p>
            <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.25] text-ink">
              {t("privateEvents.title")}
            </h2>
            <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
              {t("privateEvents.subtitle")}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setInquiryModalOpen(true);
              }}
              className="btn-pill-dark px-6"
            >
              {t("privateEvents.ctaInquire")}
            </button>
            <a
              href="https://wa.me/6281288904420"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-white px-6"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>{t("privateEvents.ctaWhatsapp")}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Band 13: Member Reviews Carousel */}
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

          {/* 1 card on mobile, 3 cards on desktop */}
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

      {/* Band 14: Comprehensive Studio FAQ Accordion */}
      {siteConfig.faqs.length > 0 && (
      <section id="faq" className="mx-auto max-w-4xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="text-center space-y-2 mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("faq.eyebrow")}
          </p>
          <h2 className="text-[24px] sm:text-[34px] font-extrabold leading-[1.25] text-ink">
            {t("faq.title")}
          </h2>
          <p className="text-sm sm:text-base text-ink/70">{t("faq.subtitle")}</p>
        </div>

        <div className="space-y-3">
          {siteConfig.faqs.map((faq) => {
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
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 min-h-[56px] text-left font-bold text-sm sm:text-base text-ink hover:bg-cream-soft transition-colors"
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
      </section>
      )}

      {/* Private Inquiry Modal */}
      {inquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink/50">
          <div
            role="dialog"
            aria-modal="true"
            className="w-[calc(100vw-24px)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-card bg-cream border border-ink/15 p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-ink/10">
              <div>
                <h3 className="text-lg font-extrabold text-ink">
                  {t("privateEvents.modalTitle")}
                </h3>
                <p className="text-xs text-ink/65 mt-0.5">
                  {t("privateEvents.modalSubtitle")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInquiryModalOpen(false)}
                aria-label={t("common.close")}
                className="inline-flex h-10 w-10 items-center justify-center rounded-pill bg-oat text-ink shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitted ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="h-12 w-12 text-status-ok mx-auto" />
                <h4 className="text-lg font-bold text-ink">
                  {t("privateEvents.successTitle")}
                </h4>
                <p className="text-sm text-ink/75">{t("privateEvents.successBody")}</p>
                <button
                  type="button"
                  onClick={() => setInquiryModalOpen(false)}
                  className="btn-pill-dark mt-2 px-8"
                >
                  {t("common.close")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="mt-4 space-y-3.5">
                {formError && (
                  <p className="rounded-chip bg-status-err-bg text-status-err text-xs font-semibold p-3">
                    {formError}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    {t("privateEvents.name")}
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {t("privateEvents.email")}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {t("privateEvents.phone")}
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    {t("privateEvents.category")}
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as "private" | "bridal" | "corporate")
                    }
                    className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                  >
                    <option value="private">{t("privateEvents.catPrivate")}</option>
                    <option value="bridal">{t("privateEvents.catBridal")}</option>
                    <option value="corporate">{t("privateEvents.catCorporate")}</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {t("privateEvents.groupSize")}
                    </label>
                    <input
                      value={groupSize}
                      onChange={(e) => setGroupSize(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {t("privateEvents.preferredDate")}
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    {t("privateEvents.notes")}
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-chip border border-ink/20 bg-white p-3 text-sm text-ink"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-pill-dark w-full"
                >
                  {submitting ? t("privateEvents.submitting") : t("privateEvents.submit")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

