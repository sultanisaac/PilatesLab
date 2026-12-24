import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createAuthSession,
  deleteAuthSession,
  getAuthSession,
  getMemberById,
} from "./redis";
import type { Member, SafeMember } from "./types";

export const SESSION_COOKIE_NAME = "pilateslab_session";

export function sanitizeMember(member: Member): SafeMember {
  const { passwordHash: _ignored, ...safe } = member;
  void _ignored;
  return safe;
}

export async function getCurrentMember(): Promise<Member | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await getAuthSession(token);
  if (!session) return null;
  return await getMemberById(session.userId);
}

export async function requireMember(): Promise<
  { member: Member; error: null } | { member: null; error: NextResponse }
> {
  const member = await getCurrentMember();
  if (!member) {
    return {
      member: null,
      error: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  return { member, error: null };
}

export async function requireAdmin(): Promise<
  { admin: Member; error: null } | { admin: null; error: NextResponse }
> {
  const member = await getCurrentMember();
  if (!member) {
    return {
      admin: null,
      error: NextResponse.json({ error: "Admin authentication required" }, { status: 401 }),
    };
  }
  if (member.role !== "admin") {
    return {
      admin: null,
      error: NextResponse.json({ error: "Studio admin permission required" }, { status: 403 }),
    };
  }
  return { admin: member, error: null };
}

export async function attachSessionCookie(
  response: NextResponse,
  member: Member
): Promise<NextResponse> {
  const session = await createAuthSession(member.id, member.role, member.email);
  response.cookies.set(SESSION_COOKIE_NAME, session.token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

export async function clearSessionCookie(response: NextResponse): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await deleteAuthSession(token);
  }
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

