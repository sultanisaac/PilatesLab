"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Clock,
  CreditCard,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  EXTRA_FAQS,
  getFaqCategory,
  type ExtendedFaqItem,
  type FaqCategoryId,
} from "@/lib/pages-content";
import { useLanguage } from "@/lib/i18n/context";
import type { SiteConfig } from "@/lib/types";

export function FaqPageClient({ siteConfig }: { siteConfig: SiteConfig }) {
  const { t, bi, lang } = useLanguage();
  const [category, setCategory] = useState<FaqCategoryId>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(siteConfig.faqs[0]?.id || null);

  const allFaqs: ExtendedFaqItem[] = useMemo(() => {
    const core: ExtendedFaqItem[] = siteConfig.faqs.map((f) => ({
      id: f.id,
      category: getFaqCategory(f.id),
      question: f.question,
      answer: f.answer,
    }));
    return [...core, ...EXTRA_FAQS];
  }, [siteConfig.faqs]);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allFaqs.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.question[lang].toLowerCase().includes(q) ||
        item.answer[lang].toLowerCase().includes(q)
      );
    });
  }, [allFaqs, category, query, lang]);

  const tabs: { id: FaqCategoryId; label: string }[] = [
    { id: "all", label: t("pages.faqAll") },
    { id: "first_visit", label: t("pages.faqFirstVisit") },
    { id: "booking_policy", label: t("pages.faqBooking") },
    { id: "wallet_billing", label: t("pages.faqWallet") },
    { id: "recovery_safety", label: t("pages.faqRecovery") },
  ];

  const policyCards = [
    {
      icon: Sparkles,
      title: lang === "id" ? "Maks 12 Bed per Ruang" : "Max 12 Beds per Room",
      desc:
        lang === "id"
          ? "Ruang Reformer intim dengan perhatian postur personal di setiap sesi."
          : "Intimate oak Reformer classes with hands on alignment cues.",
    },
    {
      icon: Clock,
      title: lang === "id" ? "Batal Gratis 12 Jam" : "12 Hour Free Cancel",
      desc:
        lang === "id"
          ? "Batalkan lebih dari 12 jam sebelumnya maka +1 kredit kembali otomatis."
          : "Cancel more than 12 hours before start and +1 credit returns instantly.",
    },
    {
      icon: ShieldCheck,
      title: lang === "id" ? "Wajib Kaus Kaki Grip" : "Grip Socks Required",
      desc:
        lang === "id"
          ? "Wajib untuk seluruh kelas Reformer. Tersedia di studio Rp 165.000."
          : "Required on all Reformers. Available at reception for Rp 165.000.",
    },
    {
      icon: CreditCard,
      title: lang === "id" ? "100% Rupiah via Xendit" : "100% IDR via Xendit",
      desc:
        lang === "id"
          ? "QRIS, Virtual Account BCA/Mandiri/BNI/BRI, GoPay, OVO, DANA & Kartu."
          : "QRIS, BCA/Mandiri/BNI/BRI Virtual Accounts, E Wallets & Cards.",
    },
  ];

  return (
    <div className="w-full">
      {/* Page Hero Header */}
      <section className="w-full bg-cream-soft border-b border-ink/10 py-12 lg:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso">
            {t("pages.faqEyebrow")}
          </p>
          <h1 className="text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.2] text-ink">
            {t("pages.faqTitle")}
          </h1>
          <p className="text-sm sm:text-base text-ink/75 max-w-2xl mx-auto leading-relaxed">
            {t("pages.faqSubtitle")}
          </p>
        </div>
      </section>

      {/* Quick Studio Policy Highlights */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {policyCards.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="rounded-card bg-cream border border-ink/10 p-5 space-y-2 min-w-0"
              >
                <div className="h-9 w-9 rounded-full bg-espresso text-cream flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-extrabold text-ink">{p.title}</h2>
                <p className="text-xs text-ink/75 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Search + Category Filter Tabs + Expanded Accordion */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-6">
        <div className="relative">
          <Search className="h-4 w-4 text-ink/50 absolute left-4 top-3.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "id"
                ? "Cari pertanyaan tentang Reformer, QRIS, Cold Plunge, atau prenatal..."
                : "Search questions about Reformer, QRIS, Cold Plunge, or prenatal..."
            }
            className="w-full min-h-[46px] rounded-pill border border-ink/20 bg-cream pl-11 pr-4 text-sm text-ink"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 snap-x">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              data-testid={`faq-category-${tab.id}`}
              className={`snap-start shrink-0 rounded-pill px-4 min-h-[42px] text-xs sm:text-sm font-semibold transition-colors ${
                category === tab.id
                  ? "bg-ink text-oat"
                  : "bg-cream border border-ink/15 text-ink hover:bg-taupe hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-card bg-cream border border-ink/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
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
                  <div className="px-5 pb-5 pt-1 text-sm text-ink/80 leading-relaxed border-t border-ink/10">
                    {bi(faq.answer)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Concierge Card */}
        <div className="mt-8 rounded-card bg-taupe p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-extrabold text-ink">
              {t("pages.stillHaveQuestions")}
            </h2>
            <p className="text-xs sm:text-sm text-ink/85">
              {t("pages.stillHaveQuestionsBody")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href="https://wa.me/6281288904420"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-white text-xs sm:text-sm px-5"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>{t("privateEvents.ctaWhatsapp")}</span>
            </a>
            <Link href="/schedule" className="btn-pill-dark text-xs sm:text-sm px-5">
              <span>{t("hero.ctaBook")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

