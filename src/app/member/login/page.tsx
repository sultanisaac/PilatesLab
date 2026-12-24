"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, KeyRound, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/components/layout/AuthContext";
import { FunnelStepper } from "@/components/layout/FunnelStepper";
import type { SafeMember } from "@/lib/types";

function MemberLoginInner() {
  const { t } = useLanguage();
  const { setUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/member";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { member?: SafeMember; error?: string };
      if (!res.ok || !data.member) {
        throw new Error(data.error || "Invalid login credentials.");
      }
      setUser(data.member);
      router.push(data.member.role === "admin" ? "/admin" : nextPath);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(account: "nadia" | "raka") {
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account }),
      });
      const data = (await res.json()) as { member?: SafeMember; error?: string };
      if (!res.ok || !data.member) {
        throw new Error(data.error || "Demo login failed.");
      }
      setUser(data.member);
      router.push(nextPath);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Demo login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <FunnelStepper activeStep={4} />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Login Form */}
        <div className="lg:col-span-6 rounded-card bg-cream border border-ink/12 p-6 sm:p-8 space-y-5 min-w-0">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("memberLogin.eyebrow")}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink leading-tight">
              {t("memberLogin.title")}
            </h1>
            <p className="text-xs sm:text-sm text-ink/70 leading-relaxed">
              {t("memberLogin.subtitle")}
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-chip bg-status-err-bg text-status-err text-xs font-semibold p-3">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                {t("memberLogin.emailLabel")}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="member-email-input"
                placeholder="member@pilateslab.id"
                className="w-full min-h-[46px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                {t("memberLogin.passwordLabel")}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="member-password-input"
                placeholder="••••••••"
                className="w-full min-h-[46px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              data-testid="member-login-submit"
              className="btn-pill-dark w-full text-sm min-h-[48px]"
            >
              <KeyRound className="h-4 w-4" />
              <span>{loading ? t("memberLogin.signingIn") : t("memberLogin.signInBtn")}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-ink/10 space-y-2 text-xs text-ink/75">
            <p className="flex items-center justify-between gap-2 flex-wrap">
              <span>{t("memberLogin.newMemberPrompt")}</span>
              <Link
                href="/checkout?plan=intro-discovery"
                className="font-bold text-espresso underline underline-offset-4"
              >
                {t("memberLogin.newMemberLink")}
              </Link>
            </p>
            <p className="flex items-center justify-between gap-2 flex-wrap">
              <span>{t("memberLogin.staffPrompt")}</span>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1 font-bold text-ink hover:text-espresso underline underline-offset-4"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{t("memberLogin.staffLink")}</span>
              </Link>
            </p>
          </div>
        </div>

        {/* Right: Visible Demo Test Accounts Box */}
        <div className="lg:col-span-6 rounded-card bg-taupe p-5 sm:p-6 space-y-4 min-w-0">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-espresso px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cream">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t("memberLogin.demoBoxTitle")}</span>
            </span>
            <p className="text-xs sm:text-sm text-ink/85 pt-1">
              {t("memberLogin.demoBoxSubtitle")}
            </p>
          </div>

          {/* Demo Account 1: Nadia */}
          <div className="rounded-photo bg-cream border border-ink/12 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-espresso text-cream flex items-center justify-center shrink-0">
                <UserCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-ink">
                  {t("memberLogin.demo1Title")}
                </h2>
                <p className="text-xs text-ink/70 mt-0.5">{t("memberLogin.demo1Detail")}</p>
                <p className="text-xs font-mono text-espresso mt-1.5 break-all">
                  member@pilateslab.id / pilates2026
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("member@pilateslab.id");
                  setPassword("pilates2026");
                }}
                data-testid="fill-demo-nadia"
                className="btn-pill-outline text-xs px-3"
              >
                {t("memberLogin.fillBtn")}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin("nadia")}
                data-testid="instant-demo-nadia"
                className="btn-pill-primary text-xs px-3"
              >
                <span>{t("memberLogin.instantLoginBtn")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Demo Account 2: Raka */}
          <div className="rounded-photo bg-cream border border-ink/12 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-taupe text-white flex items-center justify-center shrink-0">
                <UserCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-ink">
                  {t("memberLogin.demo2Title")}
                </h2>
                <p className="text-xs text-ink/70 mt-0.5">{t("memberLogin.demo2Detail")}</p>
                <p className="text-xs font-mono text-espresso mt-1.5 break-all">
                  raka@pilateslab.id / pilates2026
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("raka@pilateslab.id");
                  setPassword("pilates2026");
                }}
                data-testid="fill-demo-raka"
                className="btn-pill-outline text-xs px-3"
              >
                {t("memberLogin.fillBtn")}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin("raka")}
                data-testid="instant-demo-raka"
                className="btn-pill-primary text-xs px-3"
              >
                <span>{t("memberLogin.instantLoginBtn")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MemberLoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading login...</div>}>
      <MemberLoginInner />
    </Suspense>
  );
}

