import { NextResponse } from "next/server";
import { getCurrentMember, sanitizeMember } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const member = await getCurrentMember();
  return NextResponse.json({
    user: member ? sanitizeMember(member) : null,
  });
}

