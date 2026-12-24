import { NextResponse } from "next/server";
import { requireMember, sanitizeMember } from "@/lib/auth";
import { pushActivity, saveMember } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST() {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  if (member.membership.guestPassesRemaining <= 0) {
    return NextResponse.json(
      { error: "No complimentary buddy guest passes remaining on your current tier." },
      { status: 400 }
    );
  }

  const randomDigits = Math.floor(100 + Math.random() * 900);
  const code = `PLGUEST${randomDigits}`;
  const pass = {
    code,
    createdAt: new Date().toISOString(),
    status: "active" as const,
  };

  member.guestPasses = [pass, ...member.guestPasses];
  member.membership.guestPassesRemaining = Math.max(
    0,
    member.membership.guestPassesRemaining - 1
  );
  await saveMember(member);

  await pushActivity("member", {
    en: `${member.name} generated Buddy Guest Pass ${code}`,
    id: `${member.name} membuat Kode Tiket Tamu ${code}`,
  });

  return NextResponse.json({ pass, member: sanitizeMember(member) });
}

