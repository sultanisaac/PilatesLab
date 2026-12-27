"use client";

import React from "react";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, Printer, Wallet } from "lucide-react";
import { formatDateLocalized, formatFullDateLocalized, formatIDR } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { Booking, Invoice } from "@/lib/types";

export function ReceiptView({
  invoice,
  createdBooking,
  createdBookings,
  depositedSummary,
}: {
  invoice: Invoice;
  createdBooking?: Booking | null;
  createdBookings?: Booking[] | null;
  depositedSummary?: { reformer: number; yoga: number; recovery: number } | null;
}) {
  const { t, bi, lang } = useLanguage();
  const confirmedList: Booking[] =
    createdBookings && createdBookings.length > 0
      ? createdBookings
      : createdBooking
        ? [createdBooking]
        : [];

  return (
    <div
      data-testid="checkout-receipt"
      className="mx-auto max-w-2xl rounded-card bg-cream border border-ink/15 p-6 sm:p-8 space-y-6"
    >
      <div className="text-center space-y-2 pb-5 border-b border-ink/12">
        <CheckCircle2 className="h-14 w-14 text-status-ok mx-auto" />
        <h2 className="text-2xl font-extrabold text-ink">{t("checkout.receiptTitle")}</h2>
        <p className="text-sm text-ink/70">{t("checkout.receiptSubtitle")}</p>
      </div>

      {/* Deposited Credits Pills */}
      {depositedSummary &&
        depositedSummary.reformer + depositedSummary.yoga + depositedSummary.recovery > 0 && (
          <div className="rounded-photo bg-status-ok-bg border border-status-ok/30 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-status-ok">
              {t("checkout.creditsDeposited")}
            </p>
            <div className="flex flex-wrap gap-2">
              {depositedSummary.reformer > 0 && (
                <span className="rounded-pill bg-white px-3.5 py-1 text-xs font-extrabold text-status-ok">
                  +{depositedSummary.reformer} Reformer Credits
                </span>
              )}
              {depositedSummary.yoga > 0 && (
                <span className="rounded-pill bg-white px-3.5 py-1 text-xs font-extrabold text-status-ok">
                  +{depositedSummary.yoga} Yoga Credits
                </span>
              )}
              {depositedSummary.recovery > 0 && (
                <span className="rounded-pill bg-white px-3.5 py-1 text-xs font-extrabold text-status-ok">
                  +{depositedSummary.recovery} Recovery Credits
                </span>
              )}
            </div>
          </div>
        )}

      {/* Auto Confirmed Held Spot(s) */}
      {confirmedList.length > 0 && (
        <div
          data-testid="receipt-confirmed-booking"
          className="rounded-photo bg-oat border border-espresso/30 p-4 space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-espresso shrink-0" />
            <p className="text-xs font-bold uppercase tracking-wider text-espresso">
              {t("checkout.receiptBookedSpot")}
              {confirmedList.length > 1 ? ` (${confirmedList.length})` : ""}
            </p>
          </div>
          <div className="space-y-2">
            {confirmedList.map((booking) => (
              <div
                key={booking.id}
                data-testid={`receipt-booking-item-${booking.id}`}
                className="rounded-chip bg-cream border border-ink/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-sm"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="font-extrabold text-ink">
                    {bi(booking.sessionTitle)} · {booking.spotLabel}
                  </p>
                  <p className="text-xs text-ink/75">
                    {formatDateLocalized(booking.date, lang)} · {booking.startTime}
                    {booking.endTime
                      ? ` ${lang === "id" ? "hingga" : "to"} ${booking.endTime}`
                      : ""}{" "}
                    · {booking.instructorName}
                  </p>
                </div>
                {(booking.slotCount || 1) > 1 && (
                  <span className="rounded-pill bg-oat px-2.5 py-0.5 text-[11px] font-bold text-espresso self-start sm:self-center shrink-0">
                    {booking.slotCount} {t("schedule.hoursUnit")}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable Invoice Receipt Details */}
      <div className="rounded-photo bg-white border border-ink/12 p-5 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-ink/65">{t("checkout.receiptInvoiceId")}</span>
          <span className="font-bold text-ink">{invoice.externalId}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink/65">{t("checkout.receiptChannel")}</span>
          <span className="font-semibold text-ink">{invoice.paymentChannel}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink/65">{t("checkout.receiptStatus")}</span>
          <span className="rounded-pill bg-status-ok-bg text-status-ok px-2.5 py-0.5 text-xs font-extrabold">
            {invoice.status}
          </span>
        </div>
        {invoice.paidAt && (
          <div className="flex items-center justify-between">
            <span className="text-ink/65">Date</span>
            <span className="text-ink">{formatFullDateLocalized(invoice.paidAt, lang)}</span>
          </div>
        )}

        <div className="border-t border-ink/10 pt-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink">{bi(invoice.planName)}</span>
            <span className="font-semibold text-ink">
              {formatIDR(
                invoice.subtotalIDR -
                  invoice.addOns.reduce((sum, a) => sum + a.priceIDR, 0)
              )}
            </span>
          </div>
          {invoice.addOns.map((a) => (
            <div key={a.id} className="flex items-center justify-between text-xs text-ink/75">
              <span>+ {bi(a.name)}</span>
              <span>{formatIDR(a.priceIDR)}</span>
            </div>
          ))}
          {invoice.discountIDR > 0 && (
            <div className="flex items-center justify-between text-xs font-semibold text-status-ok">
              <span>
                {t("checkout.discount")} ({invoice.promoCode})
              </span>
              <span>
                {t("common.used")} {formatIDR(invoice.discountIDR)}
              </span>
            </div>
          )}
        </div>

        <div className="border-t border-ink/15 pt-3 flex items-center justify-between text-base font-extrabold text-espresso">
          <span>{t("checkout.totalDue")}</span>
          <span>{formatIDR(invoice.totalIDR)}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-pill-outline flex-1 text-xs sm:text-sm"
        >
          <Printer className="h-4 w-4" />
          <span>{t("checkout.receiptPrint")}</span>
        </button>
        <Link
          href="/member"
          data-testid="open-wallet-after-checkout"
          className="btn-pill-dark flex-1 text-xs sm:text-sm"
        >
          <Wallet className="h-4 w-4" />
          <span>{t("checkout.receiptOpenWallet")}</span>
        </Link>
      </div>
    </div>
  );
}

