"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export function WhatsAppFab() {
  const { t, lang } = useLanguage();
  const pathname = usePathname();
  const isSchedulePage = pathname === "/schedule";
  const text =
    lang === "id"
      ? "Halo PilatesLab Senopati, saya ingin bertanya tentang kelas Reformer & Pemulihan Termal."
      : "Hello PilatesLab Senopati, I would love to inquire about Reformer Pilates and Thermal Recovery.";
  const href = `https://wa.me/6281288904420?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("footer.whatsappLabel")}
      className={`fixed right-4 z-30 inline-flex items-center gap-2 rounded-pill bg-whatsapp px-4 min-h-[46px] text-white font-semibold text-sm shadow-ambient hover:brightness-95 transition-all no-print ${
        isSchedulePage ? "bottom-24 lg:bottom-4" : "bottom-4"
      }`}
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">{t("footer.whatsappLabel")}</span>
    </a>
  );
}

