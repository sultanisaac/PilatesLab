import { NextRequest, NextResponse } from "next/server";
import { attachSessionCookie, sanitizeMember } from "@/lib/auth";
import { getMemberByEmail } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { account?: "nadia" | "raka" };
    const email =
      body.account === "raka" ? "raka@pilateslab.id" : "member@pilateslab.id";
    const member = await getMemberByEmail(email);
    if (!member) {
      return NextResponse.json(
        { error: "Demo member account was not found." },
        { status: 404 }
      );
    }
    const response = NextResponse.json({ member: sanitizeMember(member) });
    await attachSessionCookie(response, member);
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Demo login failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

