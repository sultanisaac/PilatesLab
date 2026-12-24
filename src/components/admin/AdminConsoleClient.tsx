"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  CreditCard,
  ExternalLink,
  FileEdit,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Users,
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
  ActivityLogItem,
  Booking,
  CreditBucket,
  Inquiry,
  Instructor,
  Invoice,
  SafeMember,
  SiteConfig,
  StudioSession,
} from "@/lib/types";
import { AdminAttendanceChart, AdminRevenueChart } from "./AdminCharts";

interface AdminOverviewPayload {
  kpis: {
    monthlyRevenueIDR: number;
    activeMembersCount: number;
    fillRatePct: number;
    totalWalletCredits: number;
    waitlistTotal: number;
  };
  charts: {
    attendance: { date: string; reformer: number; yoga: number; recovery: number }[];
    revenue: { label: string; amountIDR: number }[];
  };
  storageMode: "upstash" | "memory";
  xenditConfigured: boolean;
  webhookUrl: string;
  members: SafeMember[];
  sessions: StudioSession[];
  bookings: Booking[];
  invoices: Invoice[];
  instructors: Instructor[];
  inquiries: Inquiry[];
  siteConfig: SiteConfig;
  activity: ActivityLogItem[];
}

type AdminTab =
  | "overview"
  | "checkin"
  | "timetable"
  | "members"
  | "billing"
  | "team"
  | "cms"
  | "settings";

export function AdminConsoleClient() {
  const { t, bi, lang } = useLanguage();
  const { logout } = useAuth();
  const router = useRouter();

  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Front Desk Check In State
  const [selectedSessionId, setSelectedSessionId] = useState("");

  // Timetable Builder Form
  const [newClassTitleEn, setNewClassTitleEn] = useState("Reformer Core Alignment");
  const [newClassTitleId, setNewClassTitleId] = useState("Reformer Penyelarasan Inti");
  const [newClassModality, setNewClassModality] = useState<CreditBucket>("reformer");
  const [newClassInstructorId, setNewClassInstructorId] = useState("inst-sinta");
  const [newClassDate, setNewClassDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newClassTime, setNewClassTime] = useState("11:30");
  const [newClassCapacity, setNewClassCapacity] = useState(12);

  // Members & Credit Adjuster
  const [memberSearch, setMemberSearch] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState<string>("");
  const [adjustBucket, setAdjustBucket] = useState<CreditBucket>("reformer");
  const [adjustDelta, setAdjustDelta] = useState(2);
  const [adjustNote, setAdjustNote] = useState("Complimentary Loyalty Bonus");
  const [walkInModalOpen, setWalkInModalOpen] = useState(false);
  const [walkInName, setWalkInName] = useState("");
  const [walkInEmail, setWalkInEmail] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("+62 ");
  const [walkInCredits, setWalkInCredits] = useState(3);

  // Custom Xendit Invoice Form
  const [customInvMemberId, setCustomInvMemberId] = useState("");
  const [customInvAmount, setCustomInvAmount] = useState(650000);
  const [customInvDesc, setCustomInvDesc] = useState("Private 1:1 Reformer Assessment");
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Bilingual CMS State
  const [cmsAnnEn, setCmsAnnEn] = useState("");
  const [cmsAnnId, setCmsAnnId] = useState("");
  const [cmsHeroEn, setCmsHeroEn] = useState("");
  const [cmsHeroId, setCmsHeroId] = useState("");
  const [cmsSubEn, setCmsSubEn] = useState("");
  const [cmsSubId, setCmsSubId] = useState("");
  const [cmsIntroPrice, setCmsIntroPrice] = useState(890000);

  // Studio Settings State
  const [cutoffHours, setCutoffHours] = useState(12);
  const [maxWaitlist, setMaxWaitlist] = useState(6);
  const [whatsappNum, setWhatsappNum] = useState("+62 812 8890 4420");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  const fetchAdminData = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 401 || res.status === 403) {
      router.replace("/admin/login");
      return;
    }
    if (!res.ok) return;
    const payload = (await res.json()) as AdminOverviewPayload;
    setData(payload);

    if (!selectedSessionId && payload.sessions.length > 0) {
      const fullOrFirst =
        payload.sessions.find((s) => s.waitlist.length > 0) || payload.sessions[0];
      setSelectedSessionId(fullOrFirst.id);
    }
    if (!selectedMemberId && payload.members.length > 0) {
      const firstMem =
        payload.members.find((m) => m.email === "member@pilateslab.id") ||
        payload.members[0];
      setSelectedMemberId(firstMem.id);
    }
    if (!customInvMemberId && payload.members.length > 0) {
      setCustomInvMemberId(payload.members[0].id);
    }

    // Hydrate CMS & Settings
    setCmsAnnEn(payload.siteConfig.announcement.en);
    setCmsAnnId(payload.siteConfig.announcement.id);
    setCmsHeroEn(payload.siteConfig.heroHeadline.en);
    setCmsHeroId(payload.siteConfig.heroHeadline.id);
    setCmsSubEn(payload.siteConfig.heroSubcopy.en);
    setCmsSubId(payload.siteConfig.heroSubcopy.id);
    const intro = payload.siteConfig.plans.find((p) => p.slug === "intro-discovery");
    if (intro) setCmsIntroPrice(intro.priceIDR);
    setCutoffHours(payload.siteConfig.cancellationCutoffHours);
    setMaxWaitlist(payload.siteConfig.maxWaitlistSize);
    setWhatsappNum(payload.siteConfig.whatsappNumber);

    setLoading(false);
  }, [router, selectedSessionId, selectedMemberId, customInvMemberId]);

  useEffect(() => {
    void fetchAdminData();
  }, [fetchAdminData]);

  const activeSession = useMemo(() => {
    if (!data) return null;
    return (
      data.sessions.find((s) => s.id === selectedSessionId) || data.sessions[0] || null
    );
  }, [data, selectedSessionId]);

  const sessionBookings = useMemo(() => {
    if (!data || !activeSession) return [];
    return data.bookings
      .filter((b) => b.sessionId === activeSession.id)
      .sort((a, b) => a.spot - b.spot);
  }, [data, activeSession]);

  const filteredMembers = useMemo(() => {
    if (!data) return [];
    const q = memberSearch.trim().toLowerCase();
    return data.members.filter((m) => {
      if (m.role === "admin") return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
      );
    });
  }, [data, memberSearch]);

  const selectedMember = useMemo(() => {
    if (!data) return null;
    return (
      data.members.find((m) => m.id === selectedMemberId) ||
      filteredMembers[0] ||
      null
    );
  }, [data, selectedMemberId, filteredMembers]);

  // Actions
  async function handleBookingAction(
    bookingId: string,
    action: "check_in" | "no_show" | "cancel_refund"
  ) {
    const res = await fetch(`/api/admin/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      showToast(
        action === "check_in"
          ? "Member checked in successfully."
          : action === "no_show"
            ? "Marked member as No Show."
            : "Booking cancelled and credit refunded."
      );
      await fetchAdminData();
    }
  }

  async function handlePromoteWaitlist(waitlistId: string) {
    const res = await fetch(`/api/admin/waitlist/${waitlistId}/promote`, {
      method: "POST",
    });
    const payload = (await res.json()) as { booking?: Booking; error?: string };
    if (!res.ok) {
      showToast(payload.error || "Could not promote waitlist member.");
      return;
    }
    showToast(
      `Promoted ${payload.booking?.memberName} to ${payload.booking?.spotLabel}.`
    );
    await fetchAdminData();
  }

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titleEn: newClassTitleEn,
        titleId: newClassTitleId,
        modality: newClassModality,
        instructorId: newClassInstructorId,
        date: newClassDate,
        startTime: newClassTime,
        capacity: newClassCapacity,
      }),
    });
    if (res.ok) {
      showToast(`Published ${newClassTitleEn} to live timetable.`);
      await fetchAdminData();
    }
  }

  async function handleCancelSession(sessionId: string) {
    const res = await fetch(`/api/admin/schedule?sessionId=${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Session cancelled and all booked credits refunded.");
      await fetchAdminData();
    }
  }

  async function handleAdjustCredits(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMember) return;
    const res = await fetch(`/api/admin/members/${selectedMember.id}/credits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bucket: adjustBucket,
        delta: adjustDelta,
        note: adjustNote,
      }),
    });
    if (res.ok) {
      showToast(
        `Adjusted ${selectedMember.name} (${adjustBucket}: ${
          adjustDelta > 0 ? `+${adjustDelta}` : adjustDelta
        }).`
      );
      await fetchAdminData();
    }
  }

  async function handleAddWalkInMember(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: walkInName,
        email: walkInEmail,
        phone: walkInPhone,
        initialReformerCredits: walkInCredits,
      }),
    });
    const payload = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(payload.error || "Could not add walk in member.");
      return;
    }
    setWalkInModalOpen(false);
    setWalkInName("");
    setWalkInEmail("");
    showToast("Walk in member created and starter credits deposited.");
    await fetchAdminData();
  }

  async function handleIssueCustomInvoice(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        memberId: customInvMemberId,
        customAmountIDR: customInvAmount,
        description: customInvDesc,
      }),
    });
    if (res.ok) {
      showToast("Custom IDR Xendit invoice issued.");
      await fetchAdminData();
    }
  }

  async function handleSyncInvoice(invoiceId: string) {
    const res = await fetch(`/api/admin/invoices/${invoiceId}/sync`, {
      method: "POST",
    });
    if (res.ok) {
      showToast("Invoice status synced with Xendit.");
      await fetchAdminData();
    }
  }

  async function handleUpdateInquiry(id: string, status: Inquiry["status"]) {
    const res = await fetch("/api/admin/site-config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inquiryUpdate: { id, status } }),
    });
    if (res.ok) {
      showToast("Inquiry status updated.");
      await fetchAdminData();
    }
  }

  async function handleSaveCms(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    const updatedPlans = data.siteConfig.plans.map((p) =>
      p.slug === "intro-discovery" ? { ...p, priceIDR: Number(cmsIntroPrice) || 890000 } : p
    );
    const res = await fetch("/api/admin/site-config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteConfig: {
          announcement: { en: cmsAnnEn, id: cmsAnnId },
          heroHeadline: { en: cmsHeroEn, id: cmsHeroId },
          heroSubcopy: { en: cmsSubEn, id: cmsSubId },
          plans: updatedPlans,
        },
      }),
    });
    if (res.ok) {
      showToast(t("admin.cmsSaved"));
      await fetchAdminData();
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/site-config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteConfig: {
          cancellationCutoffHours: Number(cutoffHours) || 12,
          maxWaitlistSize: Number(maxWaitlist) || 6,
          whatsappNumber: whatsappNum,
        },
      }),
    });
    if (res.ok) {
      showToast("Studio settings saved to Upstash Redis.");
      await fetchAdminData();
    }
  }

  async function handleSeedReset() {
    const res = await fetch("/api/admin/seed-reset", { method: "POST" });
    if (res.ok) {
      showToast("Demo dataset reset and reseeded cleanly.");
      await fetchAdminData();
    }
  }

  async function handleSignOut() {
    await logout();
    router.push("/admin/login");
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-oat flex items-center justify-center p-6">
        <p className="text-sm font-semibold text-ink/70">{t("common.loading")}</p>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: t("admin.tabOverview"), icon: LayoutDashboard },
    { id: "checkin", label: t("admin.tabCheckIn"), icon: ClipboardCheck },
    { id: "timetable", label: t("admin.tabTimetable"), icon: Calendar },
    { id: "members", label: t("admin.tabMembers"), icon: Users },
    { id: "billing", label: t("admin.tabBilling"), icon: CreditCard },
    { id: "team", label: t("admin.tabTeam"), icon: ShieldCheck },
    { id: "cms", label: t("admin.tabCms"), icon: FileEdit },
    { id: "settings", label: t("admin.tabSettings"), icon: Settings },
  ];

  const activeTabItem = tabs.find((i) => i.id === tab) || tabs[0];
  const ActiveTabIcon = activeTabItem.icon;

  return (
    <div className="min-h-screen bg-oat text-ink flex flex-col">
      {/* Full Width Admin Warm Tonal Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-camel border-b border-ink/12 shadow-ambient">
        <div className="w-full px-4 sm:px-6 h-16 lg:h-[72px] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Mobile Left Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((prev) => !prev)}
              aria-label={t("common.toggleSidebar")}
              aria-expanded={mobileSidebarOpen}
              data-testid="admin-mobile-sidebar-toggle"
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
              data-testid="admin-desktop-sidebar-toggle"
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
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-pill bg-espresso text-cream px-3 py-1 text-[11px] font-bold">
              <Activity className="h-3.5 w-3.5" />
              <span>{t("admin.liveSyncBadge")}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle compact />
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-pill border border-ink/30 bg-cream px-3.5 min-h-[40px] text-xs font-semibold text-ink hover:bg-ink hover:text-oat transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{lang === "id" ? "Situs" : "Site"}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              data-testid="admin-signout-btn"
              className="inline-flex items-center gap-1.5 rounded-pill bg-ink text-oat px-3.5 min-h-[40px] text-xs font-semibold"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("nav.signOut")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Active Module Bar (opens animated left sidebar) */}
      <div className="lg:hidden sticky top-16 z-30 bg-cream-soft border-b border-ink/10 px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ActiveTabIcon className="h-4 w-4 text-espresso shrink-0" />
          <span className="text-xs font-extrabold text-ink truncate">
            {activeTabItem.label}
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
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-in-out ${
          mobileSidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <aside
          role="dialog"
          aria-modal={mobileSidebarOpen}
          data-testid="admin-mobile-sidebar-drawer"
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
                data-testid="admin-mobile-sidebar-close"
                className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-ink/20 bg-cream text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-photo bg-cream border border-ink/12 p-4 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                {t("admin.title")}
              </p>
              <p className="text-base font-extrabold text-ink">Sinta Wijaya</p>
              <p className="text-xs text-ink/65">
                Storage: {data.storageMode === "upstash" ? "Upstash Redis" : "Local Memory KV"}
              </p>
            </div>

            <nav className="rounded-photo bg-cream border border-ink/12 p-2 space-y-1">
              {tabs.map((item) => {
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
                    data-testid={`admin-mobile-tab-${item.id}`}
                    className={`w-full flex items-center gap-3 rounded-chip px-3.5 min-h-[46px] text-sm font-semibold transition-colors ${
                      active ? "bg-ink text-oat" : "text-ink/85 hover:bg-oat"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 mt-4 border-t border-ink/15 space-y-2">
            <Link
              href="/"
              onClick={() => setMobileSidebarOpen(false)}
              className="btn-pill-outline w-full text-xs bg-cream/70"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{t("adminLogin.backToSite")}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-pill-dark w-full text-xs"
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
          data-testid="admin-desktop-sidebar"
          data-sidebar-open={desktopSidebarOpen ? "true" : "false"}
          aria-hidden={!desktopSidebarOpen}
          className={`hidden lg:block shrink-0 bg-cream-soft border-r transition-[width,border-color] duration-300 ease-in-out overflow-hidden ${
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
              <div className="rounded-photo bg-cream border border-ink/12 p-4 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-espresso">
                      {t("admin.title")}
                    </p>
                    <p className="text-base font-extrabold text-ink">Sinta Wijaya</p>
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
                <p className="text-xs text-ink/65">
                  Storage: {data.storageMode === "upstash" ? "Upstash Redis" : "Local Memory KV"}
                </p>
              </div>

              <nav className="space-y-1">
                {tabs.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      data-testid={`admin-tab-${item.id}`}
                      className={`w-full flex items-center gap-3 rounded-chip px-3.5 min-h-[44px] text-sm font-semibold transition-colors ${
                        active
                          ? "bg-ink text-oat"
                          : "text-ink/80 hover:bg-cream hover:text-ink"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-3 border-t border-ink/10 space-y-2">
              <Link href="/" className="btn-pill-outline w-full text-xs bg-cream">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{t("adminLogin.backToSite")}</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* Active Admin Module */}
        <main className="flex-1 min-w-0">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
            {/* Desktop Collapsed Sidebar Reopen Strip */}
            <div
              className={`hidden lg:flex items-center justify-between gap-3 rounded-card bg-cream border border-ink/12 px-4 overflow-hidden transition-all duration-300 ease-in-out ${
                desktopSidebarOpen
                  ? "max-h-0 py-0 opacity-0 border-transparent pointer-events-none !mt-0"
                  : "max-h-20 py-2.5 opacity-100"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ActiveTabIcon className="h-4 w-4 text-espresso" />
                <span className="text-sm font-extrabold text-ink">{activeTabItem.label}</span>
                <span className="text-xs text-ink/60">· {t("admin.title")}</span>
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
          {toast && (
            <div
              data-testid="admin-toast"
              className="rounded-card bg-status-ok-bg border border-status-ok/30 text-status-ok px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2"
            >
              <span>{toast}</span>
              <button type="button" onClick={() => setToast("")}>
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* MODULE 1: OVERVIEW & ANALYTICS */}
          {tab === "overview" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  { label: t("admin.kpiRevenue"), val: formatIDR(data.kpis.monthlyRevenueIDR) },
                  { label: t("admin.kpiActiveMembers"), val: String(data.kpis.activeMembersCount) },
                  { label: t("admin.kpiFillRate"), val: `${data.kpis.fillRatePct}%` },
                  { label: t("admin.kpiWalletCredits"), val: String(data.kpis.totalWalletCredits) },
                  { label: t("admin.kpiWaitlist"), val: String(data.kpis.waitlistTotal) },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-card bg-cream border border-ink/12 p-4 space-y-1 min-w-0"
                  >
                    <p className="text-[11px] font-semibold text-ink/65 leading-snug">
                      {kpi.label}
                    </p>
                    <p className="text-lg sm:text-xl font-extrabold text-espresso truncate">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-3">
                  <h2 className="text-sm font-extrabold text-ink">{t("admin.chartAttendance")}</h2>
                  <AdminAttendanceChart data={data.charts.attendance} />
                </div>
                <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-3">
                  <h2 className="text-sm font-extrabold text-ink">{t("admin.chartRevenue")}</h2>
                  <AdminRevenueChart data={data.charts.revenue} />
                </div>
              </div>

              <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-3">
                <h2 className="text-base font-extrabold text-ink">{t("admin.activityFeed")}</h2>
                <div className="space-y-2">
                  {data.activity.slice(0, 12).map((act) => (
                    <div
                      key={act.id}
                      className="rounded-chip bg-oat/70 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm"
                    >
                      <span className="font-medium text-ink">{bi(act.message)}</span>
                      <span className="text-[11px] text-ink/60 shrink-0">
                        {formatFullDateLocalized(act.timestamp, lang)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODULE 2: FRONT DESK CHECK IN & WAITLIST PROMOTION */}
          {tab === "checkin" && (
            <div className="space-y-5">
              <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-espresso">
                  {t("admin.selectSession")}
                </label>
                <select
                  value={selectedSessionId}
                  onChange={(e) => setSelectedSessionId(e.target.value)}
                  data-testid="admin-session-selector"
                  className="w-full min-h-[46px] rounded-chip border border-ink/20 bg-white px-3.5 text-sm font-semibold text-ink"
                >
                  {data.sessions
                    .filter((s) => s.status === "active")
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {formatDateLocalized(s.date, lang)} {s.startTime} · {bi(s.title)} (
                        {Object.keys(s.bookedSpots).length}/{s.capacity} booked
                        {s.waitlist.length > 0 ? ` · ${s.waitlist.length} waitlist` : ""})
                      </option>
                    ))}
                </select>
              </div>

              {activeSession && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Roster */}
                  <div className="lg:col-span-8 space-y-3">
                    <h2 className="text-base font-extrabold text-ink">
                      {bi(activeSession.title)} · {activeSession.instructorName}
                    </h2>
                    {sessionBookings.length === 0 ? (
                      <div className="rounded-card bg-cream border border-ink/12 p-6 text-sm text-ink/65">
                        No booked members in this session yet.
                      </div>
                    ) : (
                      sessionBookings.map((b) => (
                        <div
                          key={b.id}
                          data-testid={`admin-roster-booking-${b.id}`}
                          className="rounded-card bg-cream border border-ink/12 p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-pill bg-ink text-oat px-2.5 py-0.5 text-xs font-bold">
                                  {b.spotLabel}
                                </span>
                                <span className="text-sm font-extrabold text-ink">
                                  {b.memberName}
                                </span>
                                <span
                                  className={`rounded-pill px-2.5 py-0.5 text-[11px] font-bold ${
                                    b.status === "checked_in"
                                      ? "bg-status-ok-bg text-status-ok"
                                      : b.status === "confirmed"
                                        ? "bg-oat text-espresso"
                                        : "bg-status-err-bg text-status-err"
                                  }`}
                                >
                                  {b.status === "checked_in"
                                    ? t("common.statusCheckedIn")
                                    : b.status === "confirmed"
                                      ? t("common.statusConfirmed")
                                      : b.status === "no_show"
                                        ? t("common.statusNoShow")
                                        : t("common.statusCancelledRefunded")}
                                </span>
                              </div>
                              <p className="text-xs text-ink/65">{b.memberEmail}</p>
                              {b.memberInjuryNotes && (
                                <p className="inline-flex items-center gap-1 rounded-chip bg-status-warn-bg text-status-warn px-2.5 py-1 text-[11px] font-bold">
                                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                  <span>
                                    {t("admin.injuryAlert")}: {b.memberInjuryNotes}
                                  </span>
                                </p>
                              )}
                            </div>

                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-status-ok">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {t("admin.waiverOk")}
                            </span>
                          </div>

                          {b.status === "confirmed" && (
                            <div className="flex flex-wrap gap-2 pt-2 border-t border-ink/10">
                              <button
                                type="button"
                                onClick={() => handleBookingAction(b.id, "check_in")}
                                data-testid={`checkin-btn-${b.id}`}
                                className="btn-pill-dark text-xs px-4 min-h-[38px]"
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>{t("admin.checkInBtn")}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBookingAction(b.id, "no_show")}
                                className="btn-pill-outline text-xs px-3.5 min-h-[38px]"
                              >
                                {t("admin.noShowBtn")}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBookingAction(b.id, "cancel_refund")}
                                className="inline-flex items-center rounded-pill bg-status-err-bg text-status-err px-3.5 min-h-[38px] text-xs font-bold"
                              >
                                {t("admin.cancelRefundBtn")}
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Waitlist Side Panel */}
                  <div className="lg:col-span-4 rounded-card bg-taupe p-4 space-y-3">
                    <h3 className="text-sm font-extrabold text-ink">
                      {t("admin.waitlistQueueTitle")} ({activeSession.waitlist.length})
                    </h3>
                    {activeSession.waitlist.length === 0 ? (
                      <p className="rounded-photo bg-cream p-4 text-xs text-ink/70">
                        {lang === "id"
                          ? "Belum ada member di antrean kelas ini."
                          : "No members waiting for this class."}
                      </p>
                    ) : (
                      activeSession.waitlist.map((wl, idx) => (
                        <div
                          key={wl.id}
                          className="rounded-photo bg-cream p-3.5 space-y-2.5"
                        >
                          <div>
                            <span className="text-[11px] font-bold text-espresso">
                              #{idx + 1} Queue
                            </span>
                            <p className="text-sm font-bold text-ink">{wl.memberName}</p>
                            <p className="text-xs text-ink/65">{wl.memberEmail}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handlePromoteWaitlist(wl.id)}
                            data-testid={`promote-waitlist-${wl.id}`}
                            className="btn-pill-primary w-full text-xs min-h-[38px]"
                          >
                            {t("admin.promoteBtn")}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE 3: TIMETABLE BUILDER */}
          {tab === "timetable" && (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateSession}
                className="rounded-card bg-cream border border-ink/12 p-5 space-y-4"
              >
                <h2 className="text-base font-extrabold text-ink">
                  {t("admin.createSessionTitle")}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Title (EN)</label>
                    <input
                      required
                      value={newClassTitleEn}
                      onChange={(e) => setNewClassTitleEn(e.target.value)}
                      data-testid="new-session-title-en"
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Title (ID)</label>
                    <input
                      required
                      value={newClassTitleId}
                      onChange={(e) => setNewClassTitleId(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Modality</label>
                    <select
                      value={newClassModality}
                      onChange={(e) => {
                        const mod = e.target.value as CreditBucket;
                        setNewClassModality(mod);
                        setNewClassCapacity(mod === "reformer" ? 12 : mod === "yoga" ? 16 : 4);
                      }}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    >
                      <option value="reformer">Reformer</option>
                      <option value="yoga">Yoga</option>
                      <option value="recovery">Recovery</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Instructor</label>
                    <select
                      value={newClassInstructorId}
                      onChange={(e) => setNewClassInstructorId(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    >
                      {data.instructors.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Date</label>
                    <input
                      type="date"
                      required
                      value={newClassDate}
                      onChange={(e) => setNewClassDate(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Time</label>
                    <input
                      type="time"
                      required
                      value={newClassTime}
                      onChange={(e) => setNewClassTime(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  data-testid="publish-session-btn"
                  className="btn-pill-dark text-xs px-6"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t("admin.createSessionBtn")}</span>
                </button>
              </form>

              <div className="space-y-3">
                {data.sessions
                  .filter((s) => s.status === "active")
                  .slice(0, 15)
                  .map((s) => (
                    <div
                      key={s.id}
                      className="rounded-card bg-cream border border-ink/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-espresso">
                          {formatDateLocalized(s.date, lang)} · {s.startTime} ·{" "}
                          {s.modality.toUpperCase()}
                        </p>
                        <p className="text-sm font-extrabold text-ink">{bi(s.title)}</p>
                        <p className="text-xs text-ink/70">
                          {s.instructorName} · {Object.keys(s.bookedSpots).length}/{s.capacity}{" "}
                          booked
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCancelSession(s.id)}
                        className="inline-flex items-center justify-center rounded-pill bg-status-err-bg text-status-err px-4 min-h-[38px] text-xs font-bold shrink-0"
                      >
                        {t("admin.cancelSessionBtn")}
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* MODULE 4: MEMBERS & MANUAL CREDIT WALLET ADJUSTER */}
          {tab === "members" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 text-ink/50 absolute left-3.5 top-3.5" />
                    <input
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder={
                        lang === "id"
                          ? "Cari nama atau email member..."
                          : "Search member name or email..."
                      }
                      className="w-full min-h-[44px] rounded-pill border border-ink/20 bg-cream pl-10 pr-4 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setWalkInModalOpen(true)}
                    className="btn-pill-dark text-xs px-4 shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t("admin.addMemberBtn")}</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {filteredMembers.map((m) => {
                    const active = selectedMember?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMemberId(m.id)}
                        data-testid={`admin-member-row-${m.email}`}
                        className={`w-full text-left rounded-card p-4 border transition-colors ${
                          active
                            ? "bg-taupe border-espresso"
                            : "bg-cream border-ink/12 hover:bg-cream-soft"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-ink truncate">{m.name}</p>
                            <p className="text-xs text-ink/70 truncate">{m.email}</p>
                          </div>
                          <span className="rounded-pill bg-oat px-2.5 py-0.5 text-[11px] font-bold text-espresso shrink-0">
                            {bi(m.membership.planName)}
                          </span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-bold text-ink">
                          <span className="rounded-pill bg-cream px-2.5 py-0.5">
                            Reformer: {m.wallet.reformer}
                          </span>
                          <span className="rounded-pill bg-cream px-2.5 py-0.5">
                            Yoga: {m.wallet.yoga}
                          </span>
                          <span className="rounded-pill bg-cream px-2.5 py-0.5">
                            Recovery: {m.wallet.recovery}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Member Detail & Manual Credit Adjuster */}
              {selectedMember && (
                <div className="lg:col-span-5 rounded-card bg-cream border border-ink/12 p-5 space-y-4">
                  <div className="space-y-1 pb-3 border-b border-ink/10">
                    <p className="text-xs font-bold uppercase text-espresso flex items-center gap-1.5">
                      <Wallet className="h-3.5 w-3.5" />
                      <span>{t("admin.adjustCreditsTitle")}</span>
                    </p>
                    <h3 className="text-lg font-extrabold text-ink">{selectedMember.name}</h3>
                    <p className="text-xs text-ink/70">
                      {selectedMember.email} · {selectedMember.phone}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-chip bg-oat p-2.5">
                      <p className="text-[10px] font-bold uppercase text-espresso">Reformer</p>
                      <p
                        data-testid="admin-selected-member-reformer"
                        className="text-lg font-extrabold"
                      >
                        {selectedMember.wallet.reformer}
                      </p>
                    </div>
                    <div className="rounded-chip bg-oat p-2.5">
                      <p className="text-[10px] font-bold uppercase text-espresso">Yoga</p>
                      <p className="text-lg font-extrabold">{selectedMember.wallet.yoga}</p>
                    </div>
                    <div className="rounded-chip bg-oat p-2.5">
                      <p className="text-[10px] font-bold uppercase text-espresso">Recovery</p>
                      <p className="text-lg font-extrabold">{selectedMember.wallet.recovery}</p>
                    </div>
                  </div>

                  <form onSubmit={handleAdjustCredits} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t("admin.adjustBucket")}
                      </label>
                      <select
                        value={adjustBucket}
                        onChange={(e) => setAdjustBucket(e.target.value as CreditBucket)}
                        className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                      >
                        <option value="reformer">Reformer Credits</option>
                        <option value="yoga">Yoga Credits</option>
                        <option value="recovery">Thermal Recovery Credits</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t("admin.adjustDelta")}
                      </label>
                      <input
                        type="number"
                        required
                        value={adjustDelta}
                        onChange={(e) => setAdjustDelta(Number(e.target.value))}
                        data-testid="admin-credit-delta-input"
                        className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t("admin.adjustNote")}
                      </label>
                      <input
                        required
                        value={adjustNote}
                        onChange={(e) => setAdjustNote(e.target.value)}
                        data-testid="admin-credit-note-input"
                        className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      data-testid="admin-apply-credit-btn"
                      className="btn-pill-primary w-full text-xs"
                    >
                      {t("admin.adjustSubmit")}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* MODULE 5: XENDIT IDR BILLING LEDGER */}
          {tab === "billing" && (
            <div className="space-y-5">
              <div className="rounded-card bg-cream border border-ink/12 p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase text-espresso">
                    {t("admin.xenditStatusLabel")}
                  </p>
                  <p className="text-sm font-extrabold text-ink">
                    {data.xenditConfigured
                      ? "Live / Test API Connected (IDR)"
                      : "Sandbox Fallback Simulator Active (IDR)"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase text-espresso">
                    {t("admin.webhookUrlLabel")}
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 truncate rounded-chip bg-oat px-3 py-2 text-xs">
                      {data.webhookUrl}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(data.webhookUrl);
                        setCopiedWebhook(true);
                        setTimeout(() => setCopiedWebhook(false), 2000);
                      }}
                      className="btn-pill-outline text-xs px-3 min-h-[36px]"
                    >
                      {copiedWebhook ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Custom IDR Invoice Creator */}
              <form
                onSubmit={handleIssueCustomInvoice}
                className="rounded-card bg-cream border border-ink/12 p-5 space-y-3"
              >
                <h2 className="text-base font-extrabold text-ink">
                  {t("admin.issueInvoiceTitle")}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={customInvMemberId}
                    onChange={(e) => setCustomInvMemberId(e.target.value)}
                    className="min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  >
                    {data.members
                      .filter((m) => m.role !== "admin")
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.email})
                        </option>
                      ))}
                  </select>
                  <input
                    type="number"
                    min={10000}
                    step={5000}
                    value={customInvAmount}
                    onChange={(e) => setCustomInvAmount(Number(e.target.value))}
                    className="min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  />
                  <input
                    value={customInvDesc}
                    onChange={(e) => setCustomInvDesc(e.target.value)}
                    className="min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  />
                </div>
                <button type="submit" className="btn-pill-dark text-xs px-6">
                  {t("admin.issueInvoiceBtn")} ({formatIDR(customInvAmount)})
                </button>
              </form>

              {/* Invoice Ledger Cards */}
              <div className="space-y-3">
                {data.invoices.map((inv) => (
                  <div
                    key={inv.id}
                    data-testid={`admin-invoice-${inv.externalId}`}
                    className="rounded-card bg-cream border border-ink/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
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
                      <p className="text-sm font-extrabold text-ink">
                        {inv.memberName} · {bi(inv.planName)}
                      </p>
                      <p className="text-xs text-ink/65">{inv.memberEmail}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="text-base font-extrabold text-espresso">
                        {formatIDR(inv.totalIDR)}
                      </span>
                      {inv.status !== "PAID" && (
                        <button
                          type="button"
                          onClick={() => handleSyncInvoice(inv.id)}
                          className="btn-pill-outline text-xs px-3.5 min-h-[38px]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>{t("admin.syncXenditBtn")}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 6: INSTRUCTORS & INQUIRIES */}
          {tab === "team" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.instructors.map((inst) => (
                  <div
                    key={inst.id}
                    className="rounded-card bg-cream border border-ink/12 p-4 space-y-2"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-11 w-11 rounded-full flex items-center justify-center font-serif font-bold text-cream shrink-0"
                        style={{ backgroundColor: inst.accentColor }}
                      >
                        {inst.avatarInitials}
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-ink">{inst.name}</p>
                        <p className="text-xs text-espresso">{bi(inst.role)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-ink/75">{bi(inst.bio)}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-card bg-cream border border-ink/12 p-5 space-y-3">
                <h2 className="text-base font-extrabold text-ink">
                  Private 1:1, Bridal & Corporate Inquiries ({data.inquiries.length})
                </h2>
                <div className="space-y-3">
                  {data.inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-photo bg-oat p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-pill bg-espresso text-cream px-2.5 py-0.5 text-[10px] font-bold uppercase">
                            {inq.category}
                          </span>
                          <span className="text-sm font-bold text-ink">{inq.name}</span>
                        </div>
                        <p className="text-xs text-ink/75">
                          {inq.email} · {inq.phone} · Guests: {inq.groupSize}
                        </p>
                        <p className="text-xs text-ink/85">{inq.notes}</p>
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          handleUpdateInquiry(inq.id, e.target.value as Inquiry["status"])
                        }
                        className="min-h-[40px] rounded-pill border border-ink/20 bg-cream px-3 text-xs font-bold shrink-0"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="booked">Booked</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODULE 7: BILINGUAL CMS EDITOR */}
          {tab === "cms" && (
            <form
              onSubmit={handleSaveCms}
              className="rounded-card bg-cream border border-ink/12 p-5 sm:p-6 space-y-4"
            >
              <h2 className="text-base font-extrabold text-ink">
                {lang === "id" ? "CMS Situs Dwibahasa (EN & ID)" : "Bilingual Website CMS (EN & ID)"}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Announcement Banner (EN)
                  </label>
                  <input
                    value={cmsAnnEn}
                    onChange={(e) => setCmsAnnEn(e.target.value)}
                    data-testid="cms-announcement-en"
                    className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Announcement Banner (ID)
                  </label>
                  <input
                    value={cmsAnnId}
                    onChange={(e) => setCmsAnnId(e.target.value)}
                    data-testid="cms-announcement-id"
                    className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Headline (EN)</label>
                  <input
                    value={cmsHeroEn}
                    onChange={(e) => setCmsHeroEn(e.target.value)}
                    className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Headline (ID)</label>
                  <input
                    value={cmsHeroId}
                    onChange={(e) => setCmsHeroId(e.target.value)}
                    className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Subcopy (EN)</label>
                  <textarea
                    rows={3}
                    value={cmsSubEn}
                    onChange={(e) => setCmsSubEn(e.target.value)}
                    className="w-full rounded-chip border border-ink/20 bg-white p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Subcopy (ID)</label>
                  <textarea
                    rows={3}
                    value={cmsSubId}
                    onChange={(e) => setCmsSubId(e.target.value)}
                    className="w-full rounded-chip border border-ink/20 bg-white p-3 text-sm"
                  />
                </div>
              </div>

              <div className="max-w-xs">
                <label className="block text-xs font-semibold mb-1">
                  Intro Discovery Ritual Price (IDR)
                </label>
                <input
                  type="number"
                  value={cmsIntroPrice}
                  onChange={(e) => setCmsIntroPrice(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                data-testid="cms-save-btn"
                className="btn-pill-dark text-xs px-7"
              >
                {t("admin.cmsSaveBtn")}
              </button>
            </form>
          )}

          {/* MODULE 8: STUDIO SETTINGS & DEMO RESET */}
          {tab === "settings" && (
            <div className="space-y-5">
              <form
                onSubmit={handleSaveSettings}
                className="rounded-card bg-cream border border-ink/12 p-5 sm:p-6 space-y-4"
              >
                <h2 className="text-base font-extrabold text-ink">
                  {lang === "id" ? "Pengaturan Operasional Studio" : "Studio Operational Settings"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Cancellation Cutoff (Hours)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={48}
                      value={cutoffHours}
                      onChange={(e) => setCutoffHours(Number(e.target.value))}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Max Waitlist Size</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={maxWaitlist}
                      onChange={(e) => setMaxWaitlist(Number(e.target.value))}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      WhatsApp Concierge Number
                    </label>
                    <input
                      value={whatsappNum}
                      onChange={(e) => setWhatsappNum(e.target.value)}
                      className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                    />
                  </div>
                </div>
                <button type="submit" className="btn-pill-dark text-xs px-6">
                  {t("admin.settingsSaveBtn")}
                </button>
              </form>

              <div className="rounded-card bg-taupe p-5 sm:p-6 space-y-3">
                <h3 className="text-base font-extrabold text-ink">{t("admin.seedResetTitle")}</h3>
                <p className="text-xs sm:text-sm text-ink/85">{t("admin.seedResetDesc")}</p>
                <button
                  type="button"
                  onClick={handleSeedReset}
                  data-testid="admin-seed-reset-btn"
                  className="btn-pill-dark text-xs px-6"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t("admin.seedResetBtn")}</span>
                </button>
              </div>
            </div>
          )}
          </div>
        </main>
      </div>

      {/* Add Walk In Member Modal */}
      {walkInModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink/55">
          <div className="w-[calc(100vw-24px)] max-w-md max-h-[90dvh] overflow-y-auto rounded-card bg-cream border border-ink/15 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-ink">{t("admin.addMemberBtn")}</h3>
              <button
                type="button"
                onClick={() => setWalkInModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-pill bg-oat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddWalkInMember} className="space-y-3">
              <input
                required
                placeholder="Full Name"
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={walkInEmail}
                onChange={(e) => setWalkInEmail(e.target.value)}
                className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
              />
              <input
                required
                placeholder="WhatsApp (+62 ...)"
                value={walkInPhone}
                onChange={(e) => setWalkInPhone(e.target.value)}
                className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
              />
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Starter Reformer Credits
                </label>
                <input
                  type="number"
                  min={0}
                  value={walkInCredits}
                  onChange={(e) => setWalkInCredits(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-chip border border-ink/20 bg-white px-3 text-sm"
                />
              </div>
              <button type="submit" className="btn-pill-dark w-full text-xs">
                Create Member
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
