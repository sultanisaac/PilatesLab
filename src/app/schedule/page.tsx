import React, { Suspense } from "react";
import { getTodayISO } from "@/lib/calendar";
import {
  getHeldSpotsForSession,
  getInstructors,
  getSessionsForDate,
} from "@/lib/redis";
import { ScheduleClient } from "@/components/booking/ScheduleClient";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const todayISO = getTodayISO();
  const [sessions, instructors] = await Promise.all([
    getSessionsForDate(todayISO),
    getInstructors(),
  ]);

  const heldResults = await Promise.all(
    sessions.map((s) => getHeldSpotsForSession(s.id, s.capacity))
  );
  const initialHeldBySession: Record<string, number[]> = {};
  sessions.forEach((s, idx) => {
    if (heldResults[idx].length > 0) {
      initialHeldBySession[s.id] = heldResults[idx];
    }
  });

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading timetable...</div>}>
      <ScheduleClient
        initialDate={todayISO}
        initialSessions={sessions}
        initialHeldBySession={initialHeldBySession}
        instructors={instructors}
      />
    </Suspense>
  );
}
