import React from "react";
import { getInstructors } from "@/lib/redis";
import { InstructorsAndGuide } from "@/components/home/InstructorsAndGuide";

export const dynamic = "force-dynamic";

export default async function InstructorsPage() {
  const instructors = await getInstructors();
  return (
    <div className="w-full">
      <InstructorsAndGuide instructors={instructors} />
    </div>
  );
}

