import { NextRequest, NextResponse } from "next/server";
import { attachSessionCookie, sanitizeMember } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { getMemberByEmail } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    if (!body.email || !body.password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const member = await getMemberByEmail(body.email);
    if (!member || !verifyPassword(body.password, member.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ member: sanitizeMember(member) });
    await attachSessionCookie(response, member);
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

