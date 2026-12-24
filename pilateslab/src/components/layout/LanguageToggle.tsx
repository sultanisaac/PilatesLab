"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language switch"
      className={`inline-flex items-center rounded-pill bg-cream/90 border border-ink/15 p-0.5 shrink-0 ${
        compact ? "h-9" : "h-10"
      }`}
    >
      <button
        type="button"
        onClick={() => setLang("id")}
        aria-pressed={lang === "id"}
        data-testid="lang-toggle-id"
        className={`rounded-pill px-2.5 h-full text-xs font-semibold transition-colors ${
          lang === "id"
            ? "bg-ink text-oat"
            : "text-ink/70 hover:text-ink"
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        data-testid="lang-toggle-en"
        className={`rounded-pill px-2.5 h-full text-xs font-semibold transition-colors ${
          lang === "en"
            ? "bg-ink text-oat"
            : "text-ink/70 hover:text-ink"
        }`}
      >
        EN
      </button>
    </div>
  );
}

