"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Users, X } from "lucide-react";
import { formatDateLocalized } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/components/layout/AuthContext";
import type { StudioSession } from "@/lib/types";

export function WaitlistModal({
  session,
  onClose,
  onJoined,
}: {
  session: StudioSession;
  onClose: () => void;
  onJoined: () => Promise<void>;
}) {
  const { t, bi, lang } = useLanguage();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [queuePos, setQueuePos] = useState<number | null>(null);

  async function handleJoin() {
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id }),
      });
      const data = (await res.json()) as { position?: number; error?: string };
      if (!res.ok || !data.position) {
        throw new Error(data.error || "Could not join waitlist.");
      }
      setQueuePos(data.position);
      await onJoined();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not join waitlist.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink/55">
      <div
        role="dialog"
        aria-modal="true"
        data-testid="waitlist-modal"
        className="w-[calc(100vw-24px)] max-w-md max-h-[90dvh] overflow-y-auto rounded-card bg-cream border border-ink/15 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-ink/10">
          <div>
            <p className="text-xs font-bold text-espresso">
              {formatDateLocalized(session.date, lang)} · {session.startTime}
            </p>
            <h3 className="text-lg font-extrabold text-ink">{bi(session.title)}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-pill bg-oat text-ink shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {queuePos !== null ? (
          <div className="py-4 text-center space-y-3">
            <CheckCircle2 className="h-12 w-12 text-status-ok mx-auto" />
            <h4 className="text-lg font-extrabold text-ink">
              {t("schedule.waitlistSuccess")}
            </h4>
            <p className="inline-flex items-center gap-2 rounded-pill bg-status-warn-bg text-status-warn px-4 py-1.5 text-sm font-bold">
              <Clock className="h-4 w-4" />
              <span>
                {t("schedule.waitlistQueuePos")}: #{queuePos}
              </span>
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/member" className="btn-pill-dark w-full text-sm">
                {t("schedule.viewWallet")}
              </Link>
              <button type="button" onClick={onClose} className="btn-pill-outline w-full text-sm">
                {t("common.close")}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-photo bg-oat p-4 space-y-2">
              <p className="text-sm font-bold text-ink">{t("schedule.waitlistTitle")}</p>
              <p className="text-xs text-ink/75 leading-relaxed">{t("schedule.waitlistDesc")}</p>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso pt-1">
                <Users className="h-4 w-4" />
                <span>
                  {t("schedule.waitlistPosition")}: {session.waitlist.length}
                </span>
              </p>
            </div>

            {errorMsg && (
              <p className="rounded-chip bg-status-err-bg text-status-err text-xs font-semibold p-3">
                {errorMsg}
              </p>
            )}

            {user ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleJoin}
                data-testid="confirm-join-waitlist-btn"
                className="btn-pill-dark w-full"
              >
                {submitting ? t("common.loading") : t("schedule.waitlistJoinBtn")}
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-ink/75">{t("schedule.waitlistGuestNote")}</p>
                <Link href="/member/login?next=/schedule" className="btn-pill-dark w-full">
                  {t("nav.memberLogin")}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

