"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  CreditCard,
  Gift,
  History,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Printer,
  ShieldCheck,
  Snowflake,
  User,
  Wallet,
  X,
} from "lucide-react";
import {
  formatDateLocalized,
  formatFullDateLocalized,
  formatIDR,
} from "@/lib/currency";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/components/layout/AuthContext";
import { BrandMark } from "@/components/layout/BrandMark";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import type {
  BiText,
  Booking,
  CreditBucket,
  CreditLedgerEntry,
  Invoice,
  SafeMember,
} from "@/lib/types";
import { ConsistencyChart } from "./ConsistencyChart";

interface WaitlistSummary {
  sessionId: string;
  title: BiText;
  modality: CreditBucket;
  date: string;
  startTime: string;
  instructorName: string;
  room: BiText;
  position: number;
  totalWaitlist: number;
}

interface MemberOverviewPayload {
  member: SafeMember;
  bookings: Booking[];
  waitlists: WaitlistSummary[];
  ledger: CreditLedgerEntry[];
  invoices: Invoice[];
  cancellationCutoffHours: number;
}

type PortalTab = "overview" | "bookings" | "ledger" | "membership" | "billing" | "profile";

function getHoursUntil(dateStr: string, startTime: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = startTime.split(":").map(Number);
  const target = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);
  return (target.getTime() - Date.now()) / (1000 * 60 * 60);
}

export function MemberPortalClient() {
  const { t, bi, lang, setLang } = useLanguage();
  const { setUser, logout } = useAuth();
  const router = useRouter();

  const [data, setData] = useState<MemberOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<PortalTab>("overview");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [bookingFilter, setBookingFilter] = useState<"upcoming" | "waitlist" | "past">(
    "upcoming"
  );
  const [ledgerFilter, setLedgerFilter] = useState<string>("all");

  // Modals & Action states
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionBanner, setActionBanner] = useState("");
  const [receiptModal, setReceiptModal] = useState<Invoice | null>(null);
  const [freezeDays, setFreezeDays] = useState<7 | 14>(14);
  const [copiedCode, setCopiedCode] = useState("");

  // Profile Form
  const [phone, setPhone] = useState("");
  const [preferredBed, setPreferredBed] = useState(4);
  const [injuryNotes, setInjuryNotes] = useState("");
  const [prefLang, setPrefLang] = useState<"en" | "id">("en");
  const [profileSaved, setProfileSaved] = useState(false);

  const fetchOverview = useCallback(async () => {
    const res = await fetch("/api/member/overview", { cache: "no-store" });
    if (res.status === 401) {
      router.replace("/member/login");
      return;
    }
    if (!res.ok) return;
    const payload = (await res.json()) as MemberOverviewPayload;
    setData(payload);
    setUser(payload.member);
    setPhone(payload.member.phone);
    setPreferredBed(payload.member.preferredBed || 4);
    setInjuryNotes(payload.member.injuryNotes || "");
    setPrefLang(payload.member.preferredLang || "en");
    setLoading(false);
  }, [router, setUser]);

  useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  const member = data?.member;

  const upcomingBookings = useMemo(
    () => (data?.bookings || []).filter((b) => b.status === "confirmed"),
    [data]
  );

  const pastBookings = useMemo(
    () => (data?.bookings || []).filter((b) => b.status !== "confirmed"),
    [data]
  );

  const filteredLedger = useMemo(() => {
    const list = data?.ledger || [];
    if (ledgerFilter === "all") return list;
    return list.filter((item) => item.type === ledgerFilter);
  }, [data, ledgerFilter]);

  function getNearestLotInfo(bucket: CreditBucket): {
    nearestDate: string | null;
    expiringSoon: boolean;
  } {
    const lots = (member?.wallet.lots || [])
      .filter((l) => l.bucket === bucket && l.remaining > 0)
      .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());
    if (lots.length === 0) return { nearestDate: null, expiringSoon: false };
    const nearest = lots[0].expiresAt;
    const daysLeft = (new Date(nearest).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return { nearestDate: nearest, expiringSoon: daysLeft <= 7 };
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${cancelTarget.id}`, { method: "DELETE" });
      const resData = (await res.json()) as {
        refunded?: boolean;
        promotedMemberName?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(resData.error || "Cancellation failed.");
      setCancelTarget(null);
      setActionBanner(
        resData.refunded
          ? lang === "id"
            ? "Pesanan dibatalkan dan +1 kredit otomatis kembali ke dompet Anda."
            : "Booking cancelled and +1 credit was refunded automatically to your wallet."
          : lang === "id"
            ? "Pesanan dibatalkan (pembatalan kurang dari 12 jam)."
            : "Booking cancelled under 12 hour policy."
      );
      await fetchOverview();
    } catch (err) {
      setActionBanner(err instanceof Error ? err.message : "Could not cancel booking.");
    } finally {
      setCancelling(false);
    }
  }

  async function handleScheduleFreeze(unfreeze = false) {
    const res = await fetch("/api/member/freeze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ days: freezeDays, unfreeze }),
    });
    const payload = (await res.json()) as { error?: string };
    if (!res.ok) {
      setActionBanner(payload.error || "Freeze failed.");
      return;
    }
    setActionBanner(
      unfreeze
        ? lang === "id"
          ? "Keanggotaan Anda kembali aktif."
          : "Your membership has been resumed."
        : lang === "id"
          ? `Cuti perjalanan ${freezeDays} hari berhasil dijadwalkan.`
          : `${freezeDays} day travel freeze scheduled cleanly.`
    );
    await fetchOverview();
  }

  async function handleGenerateGuestPass() {
    const res = await fetch("/api/member/guest-pass", { method: "POST" });
    const payload = (await res.json()) as { pass?: { code: string }; error?: string };
    if (!res.ok) {
      setActionBanner(payload.error || "Could not generate pass.");
      return;
    }
    setActionBanner(
      lang === "id"
        ? `Kode Tiket Tamu ${payload.pass?.code} berhasil dibuat.`
        : `Buddy Guest Pass ${payload.pass?.code} created.`
    );
    await fetchOverview();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/member/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone,
        preferredBed,
        injuryNotes,
        preferredLang: prefLang,
      }),
    });
    if (res.ok) {
      setLang(prefLang);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
      await fetchOverview();
    }
  }

  async function handleSignOut() {
    await logout();
    router.push("/member/login");
  }

  if (loading || !member || !data) {
    return (
      <div className="min-h-screen bg-oat flex items-center justify-center p-6">
        <p className="text-sm font-semibold text-ink/70">{t("common.loading")}</p>
      </div>
    );
  }

  const navItems: { id: PortalTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: t("memberPortal.tabOverview"), icon: Wallet },
    { id: "bookings", label: t("memberPortal.tabBookings"), icon: Calendar },
    { id: "ledger", label: t("memberPortal.tabLedger"), icon: History },
    { id: "membership", label: t("memberPortal.tabMembership"), icon: Gift },
    { id: "billing", label: t("memberPortal.tabBilling"), icon: CreditCard },
    { id: "profile", label: t("memberPortal.tabProfile"), icon: User },
  ];

  const totalWeeklySessions = member.weeklyConsistency.reduce(
    (sum, w) => sum + w.reformer + w.yoga + w.recovery,
    0
  );

  const buckets: { id: CreditBucket; label: string; count: number }[] = [
    { id: "reformer", label: t("memberPortal.reformerBucket"), count: member.wallet.reformer },
    { id: "yoga", label: t("memberPortal.yogaBucket"), count: member.wallet.yoga },
    { id: "recovery", label: t("memberPortal.recoveryBucket"), count: member.wallet.recovery },
  ];

  const cancelHoursLeft = cancelTarget
    ? getHoursUntil(cancelTarget.date, cancelTarget.startTime)
    : 24;
  const cancelIsFree = cancelHoursLeft >= (data.cancellationCutoffHours || 12);

  const activeNavItem = navItems.find((i) => i.id === tab) || navItems[0];
  const ActiveNavIcon = activeNavItem.icon;

  return (
    <div className="min-h-screen bg-oat text-ink flex flex-col">
      {/* Full Width Warm Tonal Portal Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-camel border-b border-ink/12 shadow-ambient no-print">
        <div className="w-full px-4 sm:px-6 h-16 lg:h-[72px] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Mobile Left Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((prev) => !prev)}
              aria-label={t("common.toggleSidebar")}
              aria-expanded={mobileSidebarOpen}
              data-testid="member-mobile-sidebar-toggle"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-pill border border-ink/25 bg-cream/75 text-ink hover:bg-cream transition-colors shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Desktop Docked Animated Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setDesktopSidebarOpen((prev) => !prev)}
              aria-label={t("common.toggleSidebar")}
              aria-expanded={desktopSidebarOpen}
              data-testid="member-desktop-sidebar-toggle"
              className="hidden lg:inline-flex h-10 w-10 items-center justify-center rounded-pill border border-ink/25 bg-cream/75 text-ink hover:bg-cream transition-colors shrink-0"
            >
              {desktopSidebarOpen ? (
                <PanelLeftClose className="h-5 w-5" />
              ) : (
                <PanelLeftOpen className="h-5 w-5" />
              )}
            </button>

            <Link href="/" className="shrink-0">
              <BrandMark compact />
            </Link>
            <span className="hidden md:inline-block rounded-pill bg-cream px-3 py-1 text-xs font-bold text-espresso truncate">
              {bi(member.membership.planName)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle compact />
            <Link
              href="/schedule"
              className="hidden sm:inline-flex btn-pill-dark text-xs px-4 min-h-[40px]"
            >
              {t("nav.bookClass")}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              data-testid="member-signout-btn"
              className="inline-flex items-center gap-1.5 rounded-pill border border-ink/30 bg-cream/70 px-3 min-h-[40px] text-xs font-semibold text-ink hover:bg-ink hover:text-oat transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("nav.signOut")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Active Section Bar (opens animated left sidebar) */}
      <div className="lg:hidden sticky top-16 z-30 bg-cream-soft border-b border-ink/10 px-4 py-2.5 flex items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-2 min-w-0">
          <ActiveNavIcon className="h-4 w-4 text-espresso shrink-0" />
          <span className="text-xs font-extrabold text-ink truncate">
            {activeNavItem.label}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-pill bg-cream border border-ink/15 px-3 py-1.5 text-xs font-bold text-espresso shrink-0"
        >
          <PanelLeftOpen className="h-3.5 w-3.5" />
          <span>{t("common.expandSidebar")}</span>
        </button>
      </div>

      {/* Mobile Smooth Animated Left Slide Over Sidebar Drawer */}
      <div
        aria-hidden={!mobileSidebarOpen}
        data-mobile-open={mobileSidebarOpen ? "true" : "false"}
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-in-out no-print ${
          mobileSidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <aside
          role="dialog"
          aria-modal={mobileSidebarOpen}
          data-testid="member-mobile-sidebar-drawer"
          className={`relative z-10 flex h-full w-[min(84vw,300px)] flex-col justify-between bg-camel border-r border-ink/15 p-4 overflow-y-auto transform transition-transform duration-300 ease-in-out ${
            mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-ink/15">
              <BrandMark compact />
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label={t("nav.closeMenu")}
                data-testid="member-mobile-sidebar-close"
                className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-ink/20 bg-cream text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-photo bg-cream border border-ink/12 p-4 space-y-2">
              <p className="text-[11px] text-ink/65">{t("memberPortal.welcome")}</p>
              <p className="text-base font-extrabold text-ink truncate">{member.name}</p>
              <p className="text-xs text-ink/65 truncate">{member.email}</p>
              <span className="inline-block rounded-pill bg-oat px-2.5 py-0.5 text-[11px] font-bold text-espresso">
                {bi(member.membership.planName)}
              </span>
            </div>

            <nav className="rounded-photo bg-cream border border-ink/12 p-2 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    data-testid={`member-mobile-tab-${item.id}`}
                    className={`w-full flex items-center gap-3 rounded-chip px-3.5 min-h-[46px] text-sm font-semibold transition-colors ${
                      active ? "bg-ink text-oat" : "text-ink/85 hover:bg-oat"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 mt-4 border-t border-ink/15 space-y-2">
            <Link
              href="/schedule"
              onClick={() => setMobileSidebarOpen(false)}
              className="btn-pill-dark w-full text-xs"
            >
              {t("nav.bookClass")}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-pill-outline w-full text-xs bg-cream/60"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t("nav.signOut")}</span>
            </button>
          </div>
        </aside>
        <div
          className="flex-1 bg-ink/45"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      </div>

      {/* Full Bleed Docked Left Sidebar + Main Workspace */}
      <div className="flex-1 flex w-full relative">
        {/* Desktop Full Height Flush Left Docked Animated Sidebar */}
        <aside
          data-testid="member-desktop-sidebar"
          data-sidebar-open={desktopSidebarOpen ? "true" : "false"}
          aria-hidden={!desktopSidebarOpen}
          className={`hidden lg:block shrink-0 bg-cream-soft border-r transition-[width,border-color] duration-300 ease-in-out overflow-hidden no-print ${
            desktopSidebarOpen ? "w-72 border-ink/12" : "w-0 border-transparent"
          }`}
        >
          <div
            className={`w-72 sticky top-[72px] h-[calc(100vh-72px)] overflow-y-auto p-4 flex flex-col justify-between gap-4 transition-all duration-300 ease-in-out ${
              desktopSidebarOpen
                ? "translate-x-0 opacity-100"
                : "-translate-x-6 opacity-0 pointer-events-none"
            }`}
          >
            <div className="space-y-4">
              <div className="rounded-photo bg-cream border border-ink/12 p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-ink/65">{t("memberPortal.welcome")}</p>
                    <h1 className="text-lg font-extrabold text-ink truncate">{member.name}</h1>
                    <p className="text-xs text-ink/65 truncate">{member.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDesktopSidebarOpen(false)}
                    aria-label={t("common.collapseSidebar")}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-pill bg-oat text-ink hover:bg-taupe hover:text-white transition-colors shrink-0"
                  >
                    <PanelLeftClose className="h-4 w-4" />
                  </button>
                </div>
                <span className="inline-block rounded-pill bg-oat px-3 py-1 text-xs font-bold text-espresso">
                  {bi(member.membership.planName)}
                </span>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      data-testid={`member-tab-${item.id}`}
                      className={`w-full flex items-center gap-3 rounded-chip px-3.5 min-h-[44px] text-sm font-semibold transition-colors ${
                        active
                          ? "bg-ink text-oat"
                          : "text-ink/80 hover:bg-cream hover:text-ink"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-3 border-t border-ink/10 space-y-2">
              <Link href="/schedule" className="btn-pill-primary w-full text-xs">
                {t("nav.bookClass")}
              </Link>
            </div>
          </div>
        </aside>

        {/* Active Tab Content */}
        <main className="flex-1 min-w-0">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
            {/* Desktop Collapsed Sidebar Reopen Strip */}
            <div
              className={`hidden lg:flex items-center justify-between gap-3 rounded-card bg-cream border border-ink/12 px-4 overflow-hidden transition-all duration-300 ease-in-out no-print ${
                desktopSidebarOpen
                  ? "max-h-0 py-0 opacity-0 border-transparent pointer-events-none !mt-0"
                  : "max-h-20 py-2.5 opacity-100"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ActiveNavIcon className="h-4 w-4 text-espresso" />
                <span className="text-sm font-extrabold text-ink">{activeNavItem.label}</span>
                <span className="text-xs text-ink/60">· {member.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-pill bg-oat px-3.5 py-1.5 text-xs font-bold text-espresso hover:bg-taupe hover:text-white transition-colors"
              >
                <PanelLeftOpen className="h-3.5 w-3.5" />
                <span>{t("common.expandSidebar")}</span>
              </button>
            </div>

            {/* Mobile Greeting Header */}
            <div className="lg:hidden flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-ink/65">{t("memberPortal.welcome")}</p>
                <h1 className="text-xl font-extrabold text-ink truncate">{member.name}</h1>
              </div>
              <Link href="/schedule" className="btn-pill-dark text-xs px-4 min-h-[40px] shrink-0">
                {t("nav.bookClass")}
              </Link>
            </div>

          {actionBanner && (
            <div
              data-testid="member-action-banner"
              className="rounded-card bg-status-ok-bg border border-status-ok/30 text-status-ok px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3"
            >
              <span>{actionBanner}</span>
              <button
                type="button"
                onClick={() => setActionBanner("")}
                className="p-1"
                aria-label={t("common.close")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* TAB 1: CREDIT WALLET OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-5">
              {/* 3 Credit Bucket Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {buckets.map((b) => {
                  const lotInfo = getNearestLotInfo(b.id);
                  return (
                    <div
                      key={b.id}
                      data-testid={`wallet-card-${b.id}`}
                      className="rounded-card bg-taupe p-4 flex flex-col justify-between gap-3 min-w-0"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-ink/85">
                          {b.label}
                        </p>
                        {member.membership.unlimitedClasses &&
                          member.membership.status === "active" &&
                          b.id !== "recovery" && (
                            <span className="rounded-pill bg-espresso text-cream px-2 py-0.5 text-[10px] font-bold">
                              {t("memberPortal.unlimitedBadge")}
                            </span>
                          )}
                      </div>

                      <div className="rounded-photo bg-cream p-4 space-y-2.5">
                        <p
                          data-testid={`wallet-count-${b.id}`}
                          className="text-3xl font-extrabold text-ink"
                        >
                          {b.count}
                        </p>

                        {lotInfo.expiringSoon ? (
                          <p
                            data-testid={`expiry-warning-${b.id}`}
                            className="inline-flex items-center gap-1.5 rounded-pill bg-status-warn-bg text-status-warn px-2.5 py-1 text-[11px] font-bold"
                          >
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {t("memberPortal.expiringSoon")} (
                              {formatDateLocalized(lotInfo.nearestDate!, lang)})
                            </span>
                          </p>
                        ) : lotInfo.nearestDate ? (
                          <p className="text-[11px] text-ink/65">
                            {t("memberPortal.nearestExpiry")}:{" "}
                            {formatFullDateLocalized(lotInfo.nearestDate, lang)}
                          </p>
                        ) : (
                          <p className="text-[11px] text-ink/60">
                            {t("memberPortal.noExpiryWarning")}
                          </p>
                        )}

                        <Link
                          href="/memberships"
                          className="btn-pill-outline w-full text-xs min-h-[38px]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{t("memberPortal.topUpBtn")}</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active Membership Summary Strip */}
              <div className="rounded-card bg-cream border border-ink/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-espresso">
                    {t("memberPortal.membershipStripTitle")}
                  </p>
                  <h2 className="text-lg font-extrabold text-ink">
                    {bi(member.membership.planName)}
                  </h2>
                  <div className="flex flex-wrap gap-3 text-xs text-ink/75">
                    {member.membership.status === "frozen" && member.membership.frozenUntil ? (
                      <span className="rounded-pill bg-status-warn-bg text-status-warn px-2.5 py-0.5 font-bold">
                        {t("memberPortal.frozenUntil")}{" "}
                        {formatFullDateLocalized(member.membership.frozenUntil, lang)}
                      </span>
                    ) : member.membership.renewsAt ? (
                      <span>
                        {t("memberPortal.renewsOn")}:{" "}
                        {formatFullDateLocalized(member.membership.renewsAt, lang)}
                      </span>
                    ) : null}
                    <span>
                      {t("memberPortal.guestPassesLeft")}:{" "}
                      <strong>{member.membership.guestPassesRemaining}</strong>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("membership")}
                  className="btn-pill-outline text-xs shrink-0"
                >
                  <Snowflake className="h-3.5 w-3.5" />
                  <span>{t("memberPortal.requestFreezeBtn")}</span>
                </button>
              </div>

              {/* 6 Week Movement & Recovery Consistency Chart */}
              <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-ink">
                    {t("memberPortal.consistencyTitle")}
                  </h2>
                  <span className="rounded-pill bg-oat px-3 py-1 text-xs font-bold text-espresso">
                    {totalWeeklySessions} {t("memberPortal.consistencyTotal")}
                  </span>
                </div>
                <ConsistencyChart data={member.weeklyConsistency} />
              </div>

              {/* Next 2 Upcoming Bookings */}
              <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-ink">
                    {t("memberPortal.nextBookingsTitle")}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("bookings")}
                    className="text-xs font-bold text-espresso underline underline-offset-4"
                  >
                    {t("memberPortal.viewAllBookings")}
                  </button>
                </div>

                {upcomingBookings.length === 0 ? (
                  <p className="text-sm text-ink/65">{t("memberPortal.noBookings")}</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {upcomingBookings.slice(0, 2).map((b) => (
                      <div
                        key={b.id}
                        className="rounded-photo bg-oat border border-ink/10 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-espresso">
                            {formatDateLocalized(b.date, lang)} · {b.startTime}
                          </span>
                          <span className="rounded-pill bg-cream px-2.5 py-0.5 text-[11px] font-bold text-ink">
                            {b.spotLabel}
                          </span>
                        </div>
                        <p className="text-sm font-extrabold text-ink">{bi(b.sessionTitle)}</p>
                        <p className="text-xs text-ink/70">
                          {b.instructorName} · {bi(b.room)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: BOOKINGS & WAITLIST */}
          {tab === "bookings" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "upcoming", label: `${t("memberPortal.filterUpcoming")} (${upcomingBookings.length})` },
                    { id: "waitlist", label: `${t("memberPortal.filterWaitlist")} (${data.waitlists.length})` },
                    { id: "past", label: `${t("memberPortal.filterPast")} (${pastBookings.length})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setBookingFilter(f.id)}
                    className={`rounded-pill px-4 min-h-[42px] text-xs sm:text-sm font-semibold ${
                      bookingFilter === f.id
                        ? "bg-ink text-oat"
                        : "bg-cream border border-ink/12 text-ink"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {bookingFilter === "waitlist" ? (
                data.waitlists.length === 0 ? (
                  <div className="rounded-card bg-cream border border-ink/12 p-8 text-center text-sm text-ink/70">
                    {t("memberPortal.noWaitlist")}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.waitlists.map((w) => (
                      <div
                        key={w.sessionId}
                        className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 rounded-pill bg-status-warn-bg text-status-warn px-3 py-0.5 text-xs font-bold">
                            <Clock className="h-3.5 w-3.5" />
                            #{w.position} in Waitlist
                          </span>
                          <h3 className="text-base font-extrabold text-ink">{bi(w.title)}</h3>
                          <p className="text-xs text-ink/75">
                            {formatDateLocalized(w.date, lang)} · {w.startTime} · {w.instructorName}{" "}
                            · {bi(w.room)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="space-y-3.5">
                  {(bookingFilter === "upcoming" ? upcomingBookings : pastBookings).length === 0 ? (
                    <div className="rounded-card bg-cream border border-ink/12 p-8 text-center text-sm text-ink/70">
                      {t("memberPortal.noBookings")}
                    </div>
                  ) : (
                    (bookingFilter === "upcoming" ? upcomingBookings : pastBookings).map((b) => (
                      <div
                        key={b.id}
                        data-testid={`booking-card-${b.id}`}
                        className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-pill bg-oat px-3 py-0.5 text-xs font-bold text-espresso">
                              {b.spotLabel}
                            </span>
                            <span
                              className={`rounded-pill px-2.5 py-0.5 text-[11px] font-bold ${
                                b.status === "confirmed" || b.status === "checked_in"
                                  ? "bg-status-ok-bg text-status-ok"
                                  : b.status === "cancelled_refunded"
                                    ? "bg-status-warn-bg text-status-warn"
                                    : "bg-status-err-bg text-status-err"
                              }`}
                            >
                              {b.status === "confirmed"
                                ? t("common.statusConfirmed")
                                : b.status === "checked_in"
                                  ? t("common.statusCheckedIn")
                                  : b.status === "no_show"
                                    ? t("common.statusNoShow")
                                    : b.status === "cancelled_refunded"
                                      ? t("common.statusCancelledRefunded")
                                      : t("common.statusCancelledLate")}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-ink">
                            {bi(b.sessionTitle)}
                          </h3>
                          <p className="text-xs sm:text-sm text-ink/75">
                            {formatDateLocalized(b.date, lang)} · {b.startTime} ({b.durationMin}{" "}
                            {t("catalog.min")}) · {b.instructorName} · {bi(b.room)}
                          </p>
                        </div>

                        {b.status === "confirmed" && (
                          <div className="flex flex-wrap gap-2 shrink-0">
                            <a
                              href={`/api/bookings/${b.id}/ics`}
                              data-testid={`ics-download-${b.id}`}
                              className="btn-pill-outline text-xs px-3.5 min-h-[40px]"
                            >
                              <CalendarPlus className="h-3.5 w-3.5" />
                              <span>{t("memberPortal.icsBtn")}</span>
                            </a>
                            <Link
                              href="/schedule"
                              className="btn-pill-outline text-xs px-3.5 min-h-[40px]"
                            >
                              {t("memberPortal.rescheduleBtn")}
                            </Link>
                            <button
                              type="button"
                              onClick={() => setCancelTarget(b)}
                              data-testid={`cancel-booking-${b.id}`}
                              className="inline-flex items-center justify-center rounded-pill bg-status-err-bg text-status-err border border-status-err/30 px-4 min-h-[40px] text-xs font-bold hover:bg-status-err hover:text-white transition-colors"
                            >
                              {t("memberPortal.cancelBtn")}
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CREDIT LEDGER (Table Desktop, Stacked Cards Mobile) */}
          {tab === "ledger" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: t("memberPortal.ledgerAll") },
                    { id: "purchase", label: t("memberPortal.ledgerPurchase") },
                    { id: "booking", label: t("memberPortal.ledgerBooking") },
                    { id: "refund", label: t("memberPortal.ledgerRefund") },
                    { id: "admin_adjustment", label: t("memberPortal.ledgerAdmin") },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLedgerFilter(f.id)}
                    className={`rounded-pill px-4 min-h-[40px] text-xs font-semibold ${
                      ledgerFilter === f.id
                        ? "bg-ink text-oat"
                        : "bg-cream border border-ink/12 text-ink"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block rounded-card bg-cream border border-ink/12 overflow-hidden">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-cream-soft border-b border-ink/12 text-xs uppercase text-ink/70">
                    <tr>
                      <th className="p-4">{lang === "id" ? "Tanggal" : "Date"}</th>
                      <th className="p-4">{lang === "id" ? "Keterangan" : "Description"}</th>
                      <th className="p-4">{lang === "id" ? "Kategori" : "Bucket"}</th>
                      <th className="p-4 text-right">{t("memberPortal.ledgerDelta")}</th>
                      <th className="p-4 text-right">{t("memberPortal.ledgerBalance")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {filteredLedger.map((entry) => (
                      <tr key={entry.id}>
                        <td className="p-4 whitespace-nowrap text-xs text-ink/70">
                          {formatFullDateLocalized(entry.date, lang)}
                        </td>
                        <td className="p-4 font-medium text-ink">
                          {bi(entry.description)}
                          {entry.expiresAt && (
                            <span className="block text-[11px] text-ink/60">
                              {t("memberPortal.nearestExpiry")}:{" "}
                              {formatFullDateLocalized(entry.expiresAt, lang)}
                            </span>
                          )}
                        </td>
                        <td className="p-4 uppercase text-xs font-bold text-espresso">
                          {entry.bucket}
                        </td>
                        <td className="p-4 text-right font-extrabold">
                          <span
                            className={`rounded-pill px-2.5 py-0.5 text-xs ${
                              entry.delta > 0
                                ? "bg-status-ok-bg text-status-ok"
                                : "bg-oat text-ink"
                            }`}
                          >
                            {entry.delta > 0
                              ? `+${entry.delta}`
                              : entry.delta < 0
                                ? `${t("common.used")} ${Math.abs(entry.delta)}`
                                : "0"}
                          </span>
                        </td>
                        <td className="p-4 text-right font-bold">{entry.balanceAfter}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="md:hidden space-y-3">
                {filteredLedger.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-card bg-cream border border-ink/12 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-ink/65">
                        {formatFullDateLocalized(entry.date, lang)} ·{" "}
                        <strong className="uppercase text-espresso">{entry.bucket}</strong>
                      </span>
                      <span
                        className={`rounded-pill px-2.5 py-0.5 text-xs font-extrabold ${
                          entry.delta > 0
                            ? "bg-status-ok-bg text-status-ok"
                            : "bg-oat text-ink"
                        }`}
                      >
                        {entry.delta > 0
                          ? `+${entry.delta}`
                          : entry.delta < 0
                            ? `${t("common.used")} ${Math.abs(entry.delta)}`
                            : "0"}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-ink">{bi(entry.description)}</p>
                    <p className="text-xs text-ink/70">
                      {t("memberPortal.ledgerBalance")}: <strong>{entry.balanceAfter}</strong>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: MEMBERSHIP, FREEZE & BUDDY GUEST PASSES */}
          {tab === "membership" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Travel Freeze Card */}
              <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Snowflake className="h-5 w-5 text-espresso" />
                  <h2 className="text-base font-extrabold text-ink">
                    {t("memberPortal.freezeCardTitle")}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-ink/75">
                  {t("memberPortal.freezeCardDesc")}
                </p>

                {member.membership.status === "frozen" ? (
                  <div className="space-y-3">
                    <p className="rounded-chip bg-status-warn-bg text-status-warn p-3 text-xs font-bold">
                      {t("memberPortal.frozenUntil")}{" "}
                      {member.membership.frozenUntil
                        ? formatFullDateLocalized(member.membership.frozenUntil, lang)
                        : ""}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleScheduleFreeze(true)}
                      className="btn-pill-outline w-full text-xs"
                    >
                      {lang === "id" ? "Aktifkan Kembali Keanggotaan" : "Resume Active Membership"}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      {([7, 14] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setFreezeDays(d)}
                          className={`flex-1 rounded-pill min-h-[42px] text-xs font-bold border ${
                            freezeDays === d
                              ? "bg-ink text-oat border-ink"
                              : "bg-oat text-ink border-ink/15"
                          }`}
                        >
                          {d === 7
                            ? t("memberPortal.freezeDays7")
                            : t("memberPortal.freezeDays14")}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={
                        member.membership.status === "none" ||
                        member.membership.freezesRemaining <= 0
                      }
                      onClick={() => handleScheduleFreeze(false)}
                      className="btn-pill-primary w-full text-xs"
                    >
                      {t("memberPortal.freezeSubmit")} ({member.membership.freezesRemaining}{" "}
                      {lang === "id" ? "tersisa" : "left"})
                    </button>
                  </div>
                )}

                <div className="pt-3 border-t border-ink/10">
                  <Link href="/memberships" className="btn-pill-outline w-full text-xs">
                    {lang === "id"
                      ? "Ubah atau Tingkatkan Paket Bulanan"
                      : "Upgrade or Switch Monthly Tier"}
                  </Link>
                </div>
              </div>

              {/* Buddy Guest Pass Generator */}
              <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Gift className="h-5 w-5 text-espresso" />
                  <h2 className="text-base font-extrabold text-ink">
                    {t("memberPortal.guestPassTitle")}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-ink/75">
                  {t("memberPortal.guestPassDesc")}
                </p>

                <button
                  type="button"
                  disabled={member.membership.guestPassesRemaining <= 0}
                  onClick={handleGenerateGuestPass}
                  data-testid="generate-guest-pass-btn"
                  className="btn-pill-dark w-full text-xs"
                >
                  {t("memberPortal.guestPassGenerate")} ({member.membership.guestPassesRemaining}{" "}
                  {lang === "id" ? "tersisa" : "left"})
                </button>

                <div className="space-y-2 pt-2">
                  {member.guestPasses.map((gp) => (
                    <div
                      key={gp.code}
                      data-testid={`guest-pass-code-${gp.code}`}
                      className="rounded-chip bg-oat border border-ink/12 px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-mono text-sm font-extrabold text-espresso">
                          {gp.code}
                        </p>
                        <p className="text-[11px] text-ink/65">
                          {formatFullDateLocalized(gp.createdAt, lang)} · {gp.status.toUpperCase()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(gp.code);
                          setCopiedCode(gp.code);
                          setTimeout(() => setCopiedCode(""), 2000);
                        }}
                        className="inline-flex items-center gap-1 rounded-pill bg-cream px-3 py-1.5 text-xs font-bold text-ink"
                      >
                        {copiedCode === gp.code ? (
                          <Check className="h-3.5 w-3.5 text-status-ok" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {copiedCode === gp.code ? t("common.copied") : t("common.copy")}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: BILLING & IDR RECEIPTS */}
          {tab === "billing" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-ink">
                {t("memberPortal.billingTitle")}
              </h2>

              <div className="space-y-3">
                {data.invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-card bg-cream border border-ink/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-espresso">
                          {inv.externalId}
                        </span>
                        <span
                          className={`rounded-pill px-2.5 py-0.5 text-[11px] font-bold ${
                            inv.status === "PAID"
                              ? "bg-status-ok-bg text-status-ok"
                              : "bg-status-warn-bg text-status-warn"
                          }`}
                        >
                          {inv.status}
                        </span>
                        <span className="text-xs text-ink/65">{inv.paymentChannel}</span>
                      </div>
                      <p className="text-sm font-extrabold text-ink">{bi(inv.planName)}</p>
                      <p className="text-xs text-ink/65">
                        {formatFullDateLocalized(inv.paidAt || inv.createdAt, lang)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="text-base font-extrabold text-espresso">
                        {formatIDR(inv.totalIDR)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReceiptModal(inv)}
                        className="btn-pill-outline text-xs px-4 min-h-[40px]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>{t("memberPortal.viewReceipt")}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: PROFILE, PREFERENCES & SIGNED WAIVER */}
          {tab === "profile" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={handleSaveProfile}
                className="lg:col-span-7 rounded-card bg-cream border border-ink/12 p-5 sm:p-6 space-y-4"
              >
                <h2 className="text-base font-extrabold text-ink">
                  {t("memberPortal.profileTitle")}
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    {t("checkout.phone")}
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {t("memberPortal.preferredBedLabel")}
                    </label>
                    <select
                      value={preferredBed}
                      onChange={(e) => setPreferredBed(Number(e.target.value))}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          Reformer #{n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {t("memberPortal.preferredLangLabel")}
                    </label>
                    <select
                      value={prefLang}
                      onChange={(e) => setPrefLang(e.target.value as "en" | "id")}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm text-ink"
                    >
                      <option value="en">English (EN)</option>
                      <option value="id">Bahasa Indonesia (ID)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    {t("checkout.injuryNotes")}
                  </label>
                  <textarea
                    rows={3}
                    value={injuryNotes}
                    onChange={(e) => setInjuryNotes(e.target.value)}
                    className="w-full rounded-chip border border-ink/20 bg-white p-3 text-sm text-ink"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button type="submit" className="btn-pill-dark text-xs px-6">
                    {t("memberPortal.saveProfile")}
                  </button>
                  {profileSaved && (
                    <span className="text-xs font-bold text-status-ok">
                      {t("memberPortal.savedMsg")}
                    </span>
                  )}
                </div>
              </form>

              <div className="lg:col-span-5 rounded-card bg-cream border border-ink/12 p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-status-ok font-bold text-sm">
                  <ShieldCheck className="h-5 w-5" />
                  <span>{t("memberPortal.waiverSignedTitle")}</span>
                </div>
                <div className="rounded-photo bg-oat p-4 space-y-2 text-xs">
                  <p>
                    <span className="text-ink/65">{t("memberPortal.waiverVersion")}: </span>
                    <strong>{member.waiver.version}</strong>
                  </p>
                  <p>
                    <span className="text-ink/65">{t("memberPortal.waiverSignedBy")}: </span>
                    <strong className="font-serif italic text-lg text-espresso block mt-1">
                      {member.waiver.signatureName || member.name}
                    </strong>
                  </p>
                  {member.waiver.signedAt && (
                    <p>
                      <span className="text-ink/65">{t("memberPortal.waiverSignedAt")}: </span>
                      <strong>{formatFullDateLocalized(member.waiver.signedAt, lang)}</strong>
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          </div>
        </main>
      </div>

      {/* 12 Hour Cancellation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink/55">
          <div
            role="dialog"
            aria-modal="true"
            data-testid="cancel-booking-modal"
            className="w-[calc(100vw-24px)] max-w-md max-h-[90dvh] overflow-y-auto rounded-card bg-cream border border-ink/15 p-5 sm:p-6 space-y-4"
          >
            <h3 className="text-lg font-extrabold text-ink">
              {cancelIsFree
                ? t("memberPortal.cancelFreeTitle")
                : t("memberPortal.cancelLateTitle")}
            </h3>
            <p
              className={`rounded-chip p-3.5 text-xs sm:text-sm leading-relaxed ${
                cancelIsFree
                  ? "bg-status-ok-bg text-status-ok"
                  : "bg-status-warn-bg text-status-warn"
              }`}
            >
              {cancelIsFree
                ? t("memberPortal.cancelFreeBody")
                : t("memberPortal.cancelLateBody")}
            </p>
            <div className="rounded-chip bg-oat p-3 text-xs space-y-0.5">
              <p className="font-bold text-ink">{bi(cancelTarget.sessionTitle)}</p>
              <p className="text-ink/75">
                {formatDateLocalized(cancelTarget.date, lang)} · {cancelTarget.startTime} ·{" "}
                {cancelTarget.spotLabel}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="btn-pill-outline flex-1 text-xs"
              >
                {t("memberPortal.keepSpotBtn")}
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                data-testid="confirm-cancel-booking-btn"
                className="btn-pill-dark flex-1 text-xs"
              >
                {cancelling ? t("common.loading") : t("memberPortal.confirmCancelBtn")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Digital Receipt Modal */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink/55">
          <div
            role="dialog"
            aria-modal="true"
            className="w-[calc(100vw-24px)] max-w-md max-h-[90dvh] overflow-y-auto rounded-card bg-cream border border-ink/15 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-ink/10">
              <div>
                <p className="font-serif text-xl font-bold text-espresso">PilatesLab</p>
                <p className="text-xs text-ink/65">
                  {lang === "id" ? "Kuitansi Resmi Studio IDR" : "Official IDR Studio Receipt"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-pill bg-oat no-print"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-ink/65">{t("checkout.receiptInvoiceId")}</span>
                <span className="font-bold">{receiptModal.externalId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/65">{t("checkout.receiptChannel")}</span>
                <span className="font-semibold">{receiptModal.paymentChannel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/65">Member</span>
                <span className="font-semibold">{receiptModal.memberName}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-ink/10">
                <span className="font-bold">{bi(receiptModal.planName)}</span>
                <span className="font-bold">{formatIDR(receiptModal.totalIDR)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="btn-pill-dark w-full text-xs no-print"
            >
              <Printer className="h-4 w-4" />
              <span>{t("checkout.receiptPrint")}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
