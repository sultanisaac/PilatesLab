import { NextRequest, NextResponse } from "next/server";
import { getAllSessions, getInstructors } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const modality = searchParams.get("modality");
  const instructorId = searchParams.get("instructor");
  const level = searchParams.get("level");
  const classSlug = searchParams.get("classSlug");

  const [allSessions, instructors] = await Promise.all([
    getAllSessions(),
    getInstructors(),
  ]);

  let sessions = allSessions.filter((s) => s.status === "active");

  if (date) {
    sessions = sessions.filter((s) => s.date === date);
  }
  if (modality && modality !== "all") {
    sessions = sessions.filter((s) => s.modality === modality);
  }
  if (instructorId && instructorId !== "all") {
    sessions = sessions.filter((s) => s.instructorId === instructorId);
  }
  if (level && level !== "all") {
    sessions = sessions.filter((s) => s.level === level);
  }
  if (classSlug) {
    sessions = sessions.filter((s) => s.classSlug === classSlug);
  }

  return NextResponse.json({ sessions, instructors });
}

