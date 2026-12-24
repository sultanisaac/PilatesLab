import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, sanitizeMember } from "@/lib/auth";
import { adjustMemberCredits, createMember, getAllMembers } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const members = await getAllMembers();
  return NextResponse.json({ members: members.map(sanitizeMember) });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      injuryNotes?: string;
      initialReformerCredits?: number;
    };

    if (!body.name?.trim() || !body.email?.trim()) {
      return NextResponse.json(
        { error: "Member name and email are required." },
        { status: 400 }
      );
    }

    let member = await createMember({
      name: body.name,
      email: body.email,
      phone: body.phone || "+62 812 0000 0000",
      password: body.password || "pilates2026",
      injuryNotes: body.injuryNotes,
      waiverSignature: body.name,
    });

    if (body.initialReformerCredits && body.initialReformerCredits > 0) {
      member = await adjustMemberCredits({
        memberId: member.id,
        bucket: "reformer",
        delta: Number(body.initialReformerCredits),
        type: "admin_adjustment",
        description: {
          en: "Front Desk Walk In Starter Credits",
          id: "Kredit Awal Member Meja Depan",
        },
        source: "Front Desk Walk In",
      });
    }

    return NextResponse.json({ member: sanitizeMember(member) }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not add member.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

