"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Wallet, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "./AuthContext";
import { BrandMark } from "./BrandMark";
import { LanguageToggle } from "./LanguageToggle";

export function Navbar() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navLinks = [
    { href: "/#philosophy", label: t("nav.studio") },
    { href: "/#classes", label: t("nav.classes") },
    { href: "/memberships", label: t("nav.memberships") },
    { href: "/schedule", label: t("nav.timetable") },
    { href: "/#instructors", label: t("nav.instructors") },
    { href: "/#faq", label: t("nav.faq") },
  ];

  const totalCredits = user
    ? user.wallet.reformer + user.wallet.yoga + user.wallet.recovery
    : 0;

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-camel shadow-ambient border-b border-ink/10 no-print">
        <div className="mx-auto flex h-16 lg:h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Brand Logo */}
          <Link href="/" className="shrink-0 focus:outline-none">
            <BrandMark compact />
          </Link>

          {/* Center: Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "text-espresso font-semibold underline underline-offset-4"
                      : "text-ink/85 hover:text-espresso"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <LanguageToggle />
            {user ? (
              user.role === "admin" ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-pill border border-ink bg-cream px-4 min-h-[44px] text-xs font-semibold text-ink hover:bg-ink hover:text-oat transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="h-4 w-4 text-espresso" />
                  <span>{t("nav.adminConsole")}</span>
                </Link>
              ) : (
                <Link
                  href="/member"
                  className="inline-flex items-center gap-2 rounded-pill border border-ink bg-cream px-4 min-h-[44px] text-xs font-semibold text-ink hover:bg-ink hover:text-oat transition-colors whitespace-nowrap"
                >
                  <Wallet className="h-4 w-4 text-espresso" />
                  <span>
                    {totalCredits} {t("nav.credits")} · {t("nav.wallet")}
                  </span>
                </Link>
              )
            ) : (
              <Link href="/member/login" className="btn-pill-outline text-xs px-4 whitespace-nowrap">
                {t("nav.memberLogin")}
              </Link>
            )}
            <Link href="/schedule" className="btn-pill-dark text-xs px-5 whitespace-nowrap">
              {t("nav.bookClass")}
            </Link>
          </div>

          {/* Mobile: Strictly 3 clean elements (Logo, ID|EN toggle, Hamburger) */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <LanguageToggle compact />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t("nav.openMenu")}
              data-testid="mobile-menu-button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-ink/25 bg-cream/60 text-ink hover:bg-cream transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full Height Dusty Camel Slide Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-ink/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 flex h-full w-[min(86vw,340px)] flex-col bg-camel p-5 overflow-y-auto border-l border-ink/15"
          >
            <div className="flex items-center justify-between pb-4 border-b border-ink/15">
              <BrandMark compact />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t("nav.closeMenu")}
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-ink/25 bg-cream/70 text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-5 flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[46px] items-center rounded-chip px-3 text-base font-semibold text-ink hover:bg-oat/70 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 pt-5 border-t border-ink/15 flex flex-col gap-3">
              {user ? (
                user.role === "admin" ? (
                  <Link
                    href="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-pill-outline w-full bg-cream"
                  >
                    <ShieldCheck className="h-4 w-4 text-espresso" />
                    <span>{t("nav.adminConsole")}</span>
                  </Link>
                ) : (
                  <Link
                    href="/member"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-pill-outline w-full bg-cream"
                  >
                    <Wallet className="h-4 w-4 text-espresso" />
                    <span>
                      {totalCredits} {t("nav.credits")} · {t("nav.wallet")}
                    </span>
                  </Link>
                )
              ) : (
                <Link
                  href="/member/login"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-pill-outline w-full"
                >
                  {t("nav.memberLogin")}
                </Link>
              )}

              <Link
                href="/schedule"
                onClick={() => setDrawerOpen(false)}
                className="btn-pill-dark w-full"
              >
                {t("nav.bookClass")}
              </Link>

              <Link
                href="/admin/login"
                onClick={() => setDrawerOpen(false)}
                className="mt-1 text-center text-xs font-medium text-ink/65 underline underline-offset-4 py-2"
              >
                {t("footer.adminPortal")}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

