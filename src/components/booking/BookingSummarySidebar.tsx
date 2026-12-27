"use client";

import React from "react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
  Wallet,
  X,
} from "lucide-react";
import {
  groupBlocksByDate,
  type ContiguousBookingBlock,
  type PickedSlotInput,
} from "@/lib/calendar";
import { formatDateLocalized, formatIDR } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import type { SafeMember } from "@/lib/types";

export function BookingSummarySidebar({
  pickedSlots,
  selectedDate,
  user,
  submitting,
  errorMsg,
  onJumpToDate,
  onRemoveBlock,
  onResetAll,
  onCustomizeBlockSpot,
  onConfirmWallet,
  onHoldAndCheckout,
}: {
  pickedSlots: PickedSlotInput[];
  selectedDate: string;
  user: SafeMember | null;
  submitting: boolean;
  errorMsg: string;
  onJumpToDate: (dateISO: string) => void;
  onRemoveBlock: (block: ContiguousBookingBlock) => void;
  onResetAll: () => void;
  onCustomizeBlockSpot: (block: ContiguousBookingBlock) => void;
  onConfirmWallet: () => void;
  onHoldAndCheckout: () => void;
}) {
  const { t, bi, lang } = useLanguage();

  const groupedByDate = React.useMemo(
    () => groupBlocksByDate(pickedSlots),
    [pickedSlots]
  );

  const totalSlots = pickedSlots.length;
  const totalBlocks = groupedByDate.reduce((sum, g) => sum + g.blocks.length, 0);
  const totalIDR = pickedSlots.reduce((sum, s) => sum + s.priceIDR, 0);

  // Check if signed-in member has enough wallet credits / unlimited for all picked slots
  const canCoverWithWallet = React.useMemo(() => {
    if (!user || totalSlots === 0) return false;
    const activeUnlimited =
      user.membership.unlimitedClasses && user.membership.status === "active";

    let needRef = 0;
    let needYoga = 0;
    let needRec = 0;
    for (const s of pickedSlots) {
      if (s.modality === "reformer") needRef += 1;
      else if (s.modality === "yoga") needYoga += 1;
      else needRec += 1;
    }

    if (user.wallet.recovery < needRec) return false;
    if (activeUnlimited) return true;

    let remRef = user.wallet.reformer;
    let remYoga = user.wallet.yoga;

    if (remRef < needRef) return false;
    remRef -= needRef;

    const yogaFromYoga = Math.min(remYoga, needYoga);
    remYoga -= yogaFromYoga;
    const remainingYoga = needYoga - yogaFromYoga;
    if (remainingYoga > remRef) return false;

    return true;
  }, [user, pickedSlots, totalSlots]);

  return (
    <aside
      id="booking-summary-section"
      data-testid="booking-summary-sidebar"
      className="lg:sticky lg:top-24 rounded-card bg-taupe p-4 sm:p-5 space-y-4 min-w-0"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <h2 className="text-[15px] sm:text-base font-extrabold text-ink leading-tight">
            {t("schedule.summaryTitle")}
          </h2>
          {totalSlots > 0 && (
            <span
              data-testid="summary-slot-count"
              className="rounded-pill bg-ink text-oat px-2 py-0.5 text-[11px] font-extrabold shrink-0"
            >
              {totalSlots}
            </span>
          )}
        </div>

        {totalSlots > 0 && (
          <button
            type="button"
            onClick={onResetAll}
            data-testid="summary-reset-all"
            className="inline-flex items-center gap-1 rounded-pill bg-cream/90 hover:bg-ink hover:text-oat px-2.5 py-1 text-[11px] font-bold text-ink transition-colors shrink-0"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{t("schedule.summaryResetAll")}</span>
          </button>
        )}
      </div>

      {/* Main Inset Cream Panel */}
      <div className="rounded-photo bg-cream border border-ink/10 p-4 space-y-4">
        {errorMsg && (
          <div
            role="alert"
            data-testid="summary-error-banner"
            className="rounded-chip bg-status-err-bg text-status-err p-3 text-xs font-semibold leading-snug"
          >
            {errorMsg}
          </div>
        )}

        {totalSlots === 0 ? (
          <div className="py-6 text-center space-y-2">
            <Calendar className="h-9 w-9 text-espresso/60 mx-auto" />
            <p className="text-sm font-bold text-ink">{t("schedule.summaryEmptyTitle")}</p>
            <p className="text-xs text-ink/70 leading-relaxed">
              {t("schedule.summaryEmptyDesc")}
            </p>
          </div>
        ) : (
          <>
            {/* Date-Grouped Contiguous Time Blocks */}
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-0.5">
              {groupedByDate.map((group) => {
                const isViewingDate = group.date === selectedDate;
                return (
                  <div
                    key={group.date}
                    data-testid={`summary-date-group-${group.date}`}
                    className="rounded-chip bg-oat/75 border border-ink/10 p-3 space-y-2"
                  >
                    {/* Clickable Date Header -> Jumps Calendar back to this Date */}
                    <button
                      type="button"
                      onClick={() => onJumpToDate(group.date)}
                      title={t("schedule.summaryJumpToDate")}
                      data-testid={`summary-date-jump-${group.date}`}
                      className={`w-full flex items-center justify-between gap-2 text-left rounded-chip px-2 py-1 transition-colors ${
                        isViewingDate
                          ? "bg-ink text-oat"
                          : "bg-cream text-espresso hover:bg-taupe hover:text-white"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold truncate">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatDateLocalized(group.date, lang)}</span>
                      </span>
                      <span className="text-[10px] font-bold shrink-0">
                        {group.totalSlots}{" "}
                        {group.totalSlots === 1
                          ? t("schedule.hourUnit")
                          : t("schedule.hoursUnit")}
                      </span>
                    </button>

                    {/* Individual Contiguous Time Blocks */}
                    <div className="space-y-2">
                      {group.blocks.map((block) => (
                        <div
                          key={block.blockId}
                          data-testid={`summary-block-${block.date}-${block.startTime.slice(0, 2)}`}
                          className="rounded-chip bg-cream border border-ink/10 p-2.5 flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-xs font-extrabold text-ink">
                              {block.startTime} to {block.endTime}{" "}
                              <span className="text-espresso font-bold">
                                ({block.slotCount}{" "}
                                {block.slotCount === 1
                                  ? t("schedule.hourUnit")
                                  : t("schedule.hoursUnit")}
                                )
                              </span>
                            </p>
                            <p className="text-[11px] font-semibold text-ink/80 truncate">
                              {bi(block.title)}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              <button
                                type="button"
                                onClick={() => onCustomizeBlockSpot(block)}
                                className="inline-flex items-center gap-1 rounded-pill bg-oat hover:bg-taupe hover:text-white px-2 py-0.5 text-[10px] font-bold text-espresso transition-colors"
                              >
                                <SlidersHorizontal className="h-2.5 w-2.5" />
                                <span>{block.spotLabel}</span>
                              </button>
                              <span className="text-[11px] font-extrabold text-espresso">
                                {formatIDR(block.totalPriceIDR)}
                              </span>
                            </div>
                          </div>

                          {/* Individual × Remove Button */}
                          <button
                            type="button"
                            onClick={() => onRemoveBlock(block)}
                            aria-label={t("schedule.summaryRemoveBlock")}
                            data-testid={`remove-block-${block.date}-${block.startTime.slice(0, 2)}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-oat/80 text-ink/75 hover:bg-status-err hover:text-white transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Pricing & Block Totals */}
            <div className="border-t border-ink/12 pt-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-ink/75">
                <span>{t("schedule.summaryBlocksLabel")}</span>
                <span data-testid="summary-block-count" className="font-bold text-ink">
                  {totalBlocks}
                </span>
              </div>
              <div className="flex items-center justify-between text-ink/75">
                <span>{t("schedule.summaryTotalSlots")}</span>
                <span className="font-bold text-ink">
                  {totalSlots}{" "}
                  {totalSlots === 1 ? t("schedule.hourUnit") : t("schedule.hoursUnit")}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm font-extrabold text-espresso pt-1 border-t border-ink/10">
                <span>{t("schedule.summaryEstimatedIDR")}</span>
                <span data-testid="summary-total-idr">{formatIDR(totalIDR)}</span>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="space-y-2 pt-1">
              {user && canCoverWithWallet ? (
                <>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={onConfirmWallet}
                    data-testid="summary-confirm-wallet-btn"
                    className="btn-pill-dark w-full text-xs"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {submitting
                        ? t("common.loading")
                        : t("schedule.summaryWalletConfirm")}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={onHoldAndCheckout}
                    data-testid="summary-checkout-btn"
                    className="btn-pill-outline w-full text-xs"
                  >
                    <Wallet className="h-3.5 w-3.5" />
                    <span>{t("schedule.summaryHoldAndCheckout")}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onHoldAndCheckout}
                  data-testid="summary-checkout-btn"
                  className="btn-pill-dark w-full text-xs"
                >
                  <span>
                    {submitting
                      ? t("common.loading")
                      : `${t("schedule.summaryHoldAndCheckout")} (${formatIDR(totalIDR)})`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

