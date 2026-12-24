"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { BiText, Lang } from "../types";
import { en, type Dictionary } from "./en";
import { id } from "./id";

const COOKIE_NAME = "pilateslab_lang";
const STORAGE_KEY = "pilateslab_lang";

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  dict: Dictionary;
  t: (path: string) => string;
  bi: (text: BiText | string | undefined) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function resolvePath(obj: unknown, path: string): string {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof current === "string" ? current : path;
}

function readCookieLang(): Lang | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)pilateslab_lang=(en|id)(?:;|$)/);
  return match ? (match[1] as Lang) : null;
}

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const persistLang = useCallback((next: Lang) => {
    setLangState(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage quota errors
      }
      document.cookie = `${COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const cookieLang = readCookieLang();
    let storedLang: Lang | null = null;
    try {
      const val = window.localStorage.getItem(STORAGE_KEY);
      if (val === "en" || val === "id") storedLang = val;
    } catch {
      storedLang = null;
    }
    const resolved = cookieLang || storedLang || initialLang;
    if (resolved !== lang) {
      setLangState(resolved);
    }
    if (storedLang !== resolved) {
      try {
        window.localStorage.setItem(STORAGE_KEY, resolved);
      } catch {
        // Ignore
      }
    }
    if (cookieLang !== resolved) {
      document.cookie = `${COOKIE_NAME}=${resolved}; path=/; max-age=31536000; SameSite=Lax`;
    }
    document.documentElement.lang = resolved;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dict = lang === "id" ? id : en;

  const t = useCallback(
    (path: string) => {
      return resolvePath(dict, path);
    },
    [dict]
  );

  const bi = useCallback(
    (text: BiText | string | undefined): string => {
      if (!text) return "";
      if (typeof text === "string") return text;
      return text[lang] || text.en || text.id || "";
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang: persistLang, dict, t, bi }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

