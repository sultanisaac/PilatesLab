import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, sanitizeMember } from "@/lib/auth";
import {
  getActivityLog,
  getAllBookings,
  getAllInvoices,
  getAllMembers,
  getAllSessions,
  getInquiries,
  getInstructors,
  getSiteConfig,
  getStorageMode,
} from "@/lib/redis";
import { getAppBaseUrl, isXenditConfigured } from "@/lib/xendit";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const [
    members,
    sessions,
    bookings,
    invoices,
    instructors,
    inquiries,
    siteConfig,
    activity,
  ] = await Promise.all([
    getAllMembers(),
    getAllSessions(),
    getAllBookings(),
    getAllInvoices(),
    getInstructors(),
    getInquiries(),
    getSiteConfig(),
    getActivityLog(),
  ]);

  const paidInvoices = invoices.filter((i) => i.status === "PAID");
  const monthlyRevenueIDR = paidInvoices.reduce((sum, i) => sum + i.totalIDR, 0);
  const nonAdminMembers = members.filter((m) => m.role !== "admin");
  const activeMembersCount = nonAdminMembers.filter(
    (m) =>
      m.membership.status === "active" ||
      m.wallet.reformer + m.wallet.yoga + m.wallet.recovery > 0
  ).length;

  const totalWalletCredits = nonAdminMembers.reduce(
    (sum, m) => sum + m.wallet.reformer + m.wallet.yoga + m.wallet.recovery,
    0
  );

  const activeSessions = sessions.filter((s) => s.status === "active");
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaySessions = activeSessions.filter((s) => s.date === todayStr);
  const targetSessions = todaySessions.length > 0 ? todaySessions : activeSessions.slice(0, 5);
  const totalCap = targetSessions.reduce((sum, s) => sum + s.capacity, 0);
  const totalBooked = targetSessions.reduce(
    (sum, s) => sum + Object.keys(s.bookedSpots).length,
    0
  );
  const fillRatePct = totalCap > 0 ? Math.round((totalBooked / totalCap) * 100) : 0;
  const waitlistTotal = activeSessions.reduce((sum, s) => sum + s.waitlist.length, 0);

  // Build 7 day attendance chart by date
  const datesMap = new Map<
    string,
    { date: string; reformer: number; yoga: number; recovery: number }
  >();
  for (const s of activeSessions) {
    if (!datesMap.has(s.date)) {
      datesMap.set(s.date, { date: s.date.slice(5), reformer: 0, yoga: 0, recovery: 0 });
    }
    const bucket = datesMap.get(s.date)!;
    bucket[s.modality] += Object.keys(s.bookedSpots).length;
  }
  const attendanceChart = Array.from(datesMap.values()).slice(0, 7);

  // Revenue trend grouped by invoice date (last 6 points)
  const revMap = new Map<string, number>();
  for (const inv of paidInvoices) {
    const label = (inv.paidAt || inv.createdAt).slice(5, 10);
    revMap.set(label, (revMap.get(label) || 0) + inv.totalIDR);
  }
  const revenueChart = Array.from(revMap.entries())
    .map(([label, amountIDR]) => ({ label, amountIDR }))
    .reverse();

  const webhookUrl = `${getAppBaseUrl(request.headers)}/api/webhooks/xendit`;

  return NextResponse.json({
    kpis: {
      monthlyRevenueIDR,
      activeMembersCount,
      fillRatePct,
      totalWalletCredits,
      waitlistTotal,
    },
    charts: {
      attendance: attendanceChart,
      revenue: revenueChart,
    },
    storageMode: getStorageMode(),
    xenditConfigured: isXenditConfigured(),
    webhookUrl,
    members: members.map(sanitizeMember),
    sessions,
    bookings,
    invoices,
    instructors,
    inquiries,
    siteConfig,
    activity,
  });
}

