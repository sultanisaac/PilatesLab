import { NextRequest, NextResponse } from "next/server";
import { requireMember, sanitizeMember } from "@/lib/auth";
import { pushActivity, saveMember } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  try {
    const body = (await request.json()) as { days?: number; unfreeze?: boolean };

    if (body.unfreeze) {
      member.membership.status = "active";
      member.membership.frozenUntil = undefined;
      await saveMember(member);
      return NextResponse.json({ member: sanitizeMember(member) });
    }

    if (member.membership.status === "none") {
      return NextResponse.json(
        { error: "Travel freeze is available for active monthly memberships." },
        { status: 400 }
      );
    }

    if (member.membership.freezesRemaining <= 0) {
      return NextResponse.json(
        { error: "No remaining travel freezes in this membership period." },
        { status: 400 }
      );
    }

    const days = body.days === 7 ? 7 : 14;
    const until = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    member.membership.status = "frozen";
    member.membership.frozenUntil = until;
    member.membership.freezesRemaining = Math.max(0, member.membership.freezesRemaining - 1);
    if (member.membership.renewsAt) {
      const nextRenew = new Date(
        new Date(member.membership.renewsAt).getTime() + days * 24 * 60 * 60 * 1000
      );
      member.membership.renewsAt = nextRenew.toISOString();
    }

    await saveMember(member);
    await pushActivity("member", {
      en: `${member.name} scheduled a ${days} day travel membership freeze`,
      id: `${member.name} menjadwalkan cuti perjalanan keanggotaan ${days} hari`,
    });

    return NextResponse.json({ member: sanitizeMember(member) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not schedule freeze.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

