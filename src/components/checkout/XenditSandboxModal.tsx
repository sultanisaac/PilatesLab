"use client";

import React, { useState } from "react";
import { CheckCircle2, CreditCard, QrCode, Smartphone, X } from "lucide-react";
import { formatIDR } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { Invoice } from "@/lib/types";

export function XenditSandboxModal({
  invoice,
  onClose,
  onSimulatePaid,
}: {
  invoice: Invoice;
  onClose: () => void;
  onSimulatePaid: (paymentChannel: string) => Promise<void>;
}) {
  const { t } = useLanguage();
  const [channel, setChannel] = useState("QRIS");
  const [processing, setProcessing] = useState(false);

  const channels = [
    { id: "QRIS", label: "QRIS (Instant Scan)", icon: QrCode },
    { id: "BCA Virtual Account", label: "BCA Virtual Account", icon: CreditCard },
    { id: "GoPay", label: "GoPay / OVO / DANA", icon: Smartphone },
  ];

  async function handleConfirm() {
    setProcessing(true);
    try {
      await onSimulatePaid(channel);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink/60">
      <div
        role="dialog"
        aria-modal="true"
        data-testid="xendit-sandbox-modal"
        className="w-[calc(100vw-24px)] max-w-md max-h-[90dvh] overflow-y-auto rounded-card bg-cream border border-ink/15 p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-ink/12">
          <div>
            <span className="inline-block rounded-pill bg-status-warn-bg text-status-warn px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              {t("checkout.sandboxBadge")}
            </span>
            <h3 className="text-lg font-extrabold text-ink mt-1">
              {t("checkout.sandboxTitle")}
            </h3>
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

        <p className="text-xs text-ink/75 leading-relaxed">{t("checkout.sandboxDesc")}</p>

        <div className="rounded-photo bg-oat p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-ink/65">{invoice.externalId}</p>
            <p className="text-xs font-bold text-ink">{invoice.memberEmail}</p>
          </div>
          <p className="text-xl font-extrabold text-espresso">
            {formatIDR(invoice.totalIDR)}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-ink">{t("checkout.sandboxChannel")}</p>
          <div className="space-y-2">
            {channels.map((ch) => {
              const Icon = ch.icon;
              const selected = channel === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannel(ch.id)}
                  className={`w-full min-h-[48px] rounded-chip px-4 py-2.5 border flex items-center justify-between text-sm font-semibold transition-colors ${
                    selected
                      ? "bg-ink text-oat border-ink"
                      : "bg-white text-ink border-ink/15 hover:border-espresso"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    <span>{ch.label}</span>
                  </span>
                  {selected && <CheckCircle2 className="h-4 w-4" />}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={processing}
          onClick={handleConfirm}
          data-testid="simulate-paid-webhook-btn"
          className="btn-pill-primary w-full text-sm"
        >
          {processing ? t("checkout.sandboxProcessing") : t("checkout.sandboxSimulateBtn")}
        </button>
      </div>
    </div>
  );
}

