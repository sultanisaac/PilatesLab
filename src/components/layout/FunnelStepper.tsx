"use client";

import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export function FunnelStepper({ activeStep }: { activeStep: 1 | 2 | 3 | 4 }) {
  const { t } = useLanguage();

  const steps = [
    { num: 1, label: t("funnel.step1"), href: "/memberships" },
    { num: 2, label: t("funnel.step2"), href: "/schedule" },
    { num: 3, label: t("funnel.step3"), href: "/checkout" },
    { num: 4, label: t("funnel.step4"), href: "/member/login" },
  ] as const;

  return (
    <div className="w-full bg-cream-soft border-b border-ink/10">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-3">
        <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
          {steps.map((step) => {
            const isActive = step.num === activeStep;
            const isCompleted = step.num < activeStep;
            return (
              <Link
                key={step.num}
                href={step.href}
                className={`flex items-center justify-center sm:justify-start gap-2 rounded-pill px-2 sm:px-3.5 py-2 min-h-[40px] text-xs font-semibold transition-colors min-w-0 ${
                  isActive
                    ? "bg-ink text-oat"
                    : isCompleted
                      ? "bg-taupe text-white"
                      : "bg-cream text-ink/70 border border-ink/10 hover:border-ink/30"
                }`}
              >
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    isActive
                      ? "bg-oat text-ink"
                      : isCompleted
                        ? "bg-white text-espresso"
                        : "bg-oat text-ink/80"
                  }`}
                >
                  {isCompleted ? <Check className="h-3 w-3" /> : step.num}
                </span>
                <span className="hidden md:inline truncate">{step.label}</span>
                <span className="md:hidden text-[11px] truncate">
                  {step.num === 1
                    ? "1"
                    : step.num === 2
                      ? "2"
                      : step.num === 3
                        ? "3"
                        : "4"}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

