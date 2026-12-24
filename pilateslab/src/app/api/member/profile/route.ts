import { NextRequest, NextResponse } from "next/server";
import { requireMember, sanitizeMember } from "@/lib/auth";
import { saveMember } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest) {
  const { member, error } = await requireMember();
  if (error || !member) return error;

  try {
    const body = (await request.json()) as {
      phone?: string;
      preferredBed?: number;
      injuryNotes?: string;
      preferredLang?: "en" | "id";
    };

    if (typeof body.phone === "string" && body.phone.trim()) {
      member.phone = body.phone.trim();
    }
    if (typeof body.preferredBed === "number" && body.preferredBed >= 1 && body.preferredBed <= 12) {
      member.preferredBed = Math.round(body.preferredBed);
    }
    if (typeof body.injuryNotes === "string") {
      member.injuryNotes = body.injuryNotes.trim();
    }
    if (body.preferredLang === "en" || body.preferredLang === "id") {
      member.preferredLang = body.preferredLang;
    }

    await saveMember(member);
    return NextResponse.json({ member: sanitizeMember(member) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not update profile.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

