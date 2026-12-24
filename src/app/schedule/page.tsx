import React, { Suspense } from "react";
import { getAllSessions, getInstructors } from "@/lib/redis";
import { ScheduleClient } from "@/components/booking/ScheduleClient";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const [sessions, instructors] = await Promise.all([
    getAllSessions(),
    getInstructors(),
  ]);

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading timetable...</div>}>
      <ScheduleClient initialSessions={sessions} instructors={instructors} />
    </Suspense>
  );
}

