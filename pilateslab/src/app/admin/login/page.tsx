"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/components/layout/AuthContext";
import type { SafeMember } from "@/lib/types";

export default function AdminLoginPage() {
  const { t } = useLanguage();
  const { setUser } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { admin?: SafeMember; error?: string };
      if (!res.ok || !data.admin) {
        throw new Error(data.error || "Invalid admin credentials.");
      }
      setUser(data.admin);
      router.push("/admin");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Admin login failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoAdmin() {
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demo: true }),
      });
      const data = (await res.json()) as { admin?: SafeMember; error?: string };
      if (!res.ok || !data.admin) {
        throw new Error(data.error || "Demo admin login failed.");
      }
      setUser(data.admin);
      router.push("/admin");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Demo login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 rounded-card bg-cream border border-ink/12 p-6 sm:p-8 space-y-5 min-w-0">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-widest text-espresso flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            <span>{t("adminLogin.eyebrow")}</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink leading-tight">
            {t("adminLogin.title")}
          </h1>
          <p className="text-xs sm:text-sm text-ink/70 leading-relaxed">
            {t("adminLogin.subtitle")}
          </p>
        </div>

        {errorMsg && (
          <p className="rounded-chip bg-status-err-bg text-status-err text-xs font-semibold p-3">
            {errorMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              {t("adminLogin.emailLabel")}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-testid="admin-email-input"
              placeholder="admin@pilateslab.id"
              className="w-full min-h-[46px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              {t("adminLogin.passwordLabel")}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="admin-password-input"
              placeholder="••••••••"
              className="w-full min-h-[46px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            data-testid="admin-login-submit"
            className="btn-pill-dark w-full min-h-[48px] text-sm"
          >
            <KeyRound className="h-4 w-4" />
            <span>{t("adminLogin.signInBtn")}</span>
          </button>
        </form>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/70 hover:text-espresso"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t("adminLogin.backToSite")}</span>
        </Link>
      </div>

      <div className="lg:col-span-5 rounded-card bg-taupe p-5 sm:p-6 space-y-4 min-w-0">
        <div className="rounded-photo bg-cream border border-ink/12 p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-espresso">
            {t("adminLogin.demoTitle")}
          </p>
          <p className="text-sm font-extrabold text-ink">{t("adminLogin.demoAccount")}</p>
          <p className="text-xs font-mono text-espresso break-all">
            admin@pilateslab.id / admin2026
          </p>
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setEmail("admin@pilateslab.id");
                setPassword("admin2026");
              }}
              className="btn-pill-outline w-full text-xs"
            >
              {t("memberLogin.fillBtn")}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoAdmin}
              data-testid="instant-demo-admin"
              className="btn-pill-primary w-full text-xs"
            >
              <span>{t("adminLogin.demoBtn")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

