import { NextRequest, NextResponse } from "next/server";
import { attachSessionCookie, sanitizeMember } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { getMemberByEmail } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      demo?: boolean;
    };

    if (body.demo) {
      const admin = await getMemberByEmail("admin@pilateslab.id");
      if (!admin || admin.role !== "admin") {
        return NextResponse.json(
          { error: "Demo admin account not found." },
          { status: 404 }
        );
      }
      const response = NextResponse.json({ admin: sanitizeMember(admin) });
      await attachSessionCookie(response, admin);
      return response;
    }

    if (!body.email || !body.password) {
      return NextResponse.json(
        { error: "Admin email and password are required." },
        { status: 400 }
      );
    }

    const user = await getMemberByEmail(body.email);
    if (
      !user ||
      user.role !== "admin" ||
      !verifyPassword(body.password, user.passwordHash)
    ) {
      return NextResponse.json(
        { error: "Invalid studio admin credentials." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ admin: sanitizeMember(user) });
    await attachSessionCookie(response, user);
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Admin login failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

