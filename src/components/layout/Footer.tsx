"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Clock, Phone, Car } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { BrandMark } from "./BrandMark";
import { LanguageToggle } from "./LanguageToggle";

export function Footer() {
  const { t, lang } = useLanguage();

  return (
    <footer className="bg-camel text-ink border-t border-white/60 no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Philosophy */}
          <div className="min-w-0 space-y-4">
            <BrandMark />
            <p className="text-sm font-semibold text-espresso">
              {t("brand.tagline")}
            </p>
            <p className="text-sm text-ink/70 leading-relaxed">
              {t("brand.sublabel")}
            </p>
            <div className="pt-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-2">
                {t("footer.languageReminder")}
              </p>
              <LanguageToggle />
            </div>
          </div>

          {/* Location & Hours */}
          <div className="min-w-0 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink">
              {t("footer.visitTitle")}
            </h3>
            <p className="flex items-start gap-2.5 text-sm text-ink/80">
              <MapPin className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
              <span>Jl. Senopati Raya No. 68, Kebayoran Baru, Jakarta Selatan 12190</span>
            </p>
            <p className="flex items-start gap-2.5 text-sm text-ink/80">
              <Clock className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
              <span>
                {lang === "id"
                  ? "Senin hingga Jumat: 06:30 hingga 20:30 · Sabtu hingga Minggu: 07:00 hingga 19:00"
                  : "Mon to Fri: 06:30 to 20:30 · Sat to Sun: 07:00 to 19:00"}
              </span>
            </p>
            <p className="flex items-start gap-2.5 text-sm text-ink/80">
              <Phone className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
              <span>+62 812 8890 4420 · concierge@pilateslab.id</span>
            </p>
            <p className="flex items-start gap-2.5 text-xs text-ink/65">
              <Car className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
              <span>{t("footer.parkingNote")}</span>
            </p>
          </div>

          {/* Studio Links */}
          <div className="min-w-0 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink">
              {t("footer.quickLinks")}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("nav.about")}
                </Link>
              </li>
              <li>
                <Link href="/studio" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("nav.studio")}
                </Link>
              </li>
              <li>
                <Link href="/classes" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("nav.classes")}
                </Link>
              </li>
              <li>
                <Link href="/memberships" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("nav.memberships")}
                </Link>
              </li>
              <li>
                <Link href="/schedule" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("nav.bookClass")}
                </Link>
              </li>
              <li>
                <Link href="/instructors" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("nav.instructors")}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("nav.faq")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div className="min-w-0 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink">
              {t("footer.portals")}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/member/login" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("nav.memberLogin")}
                </Link>
              </li>
              <li>
                <Link href="/member" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("footer.memberPortal")}
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-ink/80 hover:text-espresso transition-colors">
                  {t("footer.adminPortal")}
                </Link>
              </li>
            </ul>
            <div className="pt-3 rounded-chip bg-oat/70 border border-ink/10 p-3 text-xs text-ink/75 space-y-1">
              <p className="font-semibold text-ink">Xendit IDR Channels</p>
              <p>QRIS · BCA · Mandiri · BNI · BRI · OVO · DANA · GoPay · Card</p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink/65">
          <p>© {new Date().getFullYear()} {t("footer.rights")}</p>
          <p>100% IDR (Rp) · Senopati Flagship Sanctuary</p>
        </div>
      </div>
    </footer>
  );
}

