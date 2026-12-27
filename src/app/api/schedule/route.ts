import { NextRequest, NextResponse } from "next/server";
import {
  getAllSessions,
  getHeldSpotsForSession,
  getInstructors,
  getSessionsForDate,
} from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const modality = searchParams.get("modality");
  const instructorId = searchParams.get("instructor");
  const level = searchParams.get("level");
  const classSlug = searchParams.get("classSlug");

  const [rawSessions, instructors] = await Promise.all([
    date ? getSessionsForDate(date) : getAllSessions(),
    getInstructors(),
  ]);

  let sessions = rawSessions.filter((s) => s.status === "active");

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

  // Attach currently held spots per session so UI avoids conflicts in real time
  const heldBySession: Record<string, number[]> = {};
  if (date) {
    const heldResults = await Promise.all(
      sessions.map((s) => getHeldSpotsForSession(s.id, s.capacity))
    );
    sessions.forEach((s, idx) => {
      if (heldResults[idx].length > 0) {
        heldBySession[s.id] = heldResults[idx];
      }
    });
  }

  return NextResponse.json({ sessions, instructors, heldBySession });
}
