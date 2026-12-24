import React from "react";
import { getInstructors } from "@/lib/redis";
import { InstructorsPageClient } from "@/components/pages/InstructorsPageClient";

export const dynamic = "force-dynamic";

export default async function InstructorsPage() {
  const instructors = await getInstructors();
  return <InstructorsPageClient instructors={instructors} />;
}
