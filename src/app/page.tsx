import React from "react";
import { getAllSessions, getInstructors, getSiteConfig } from "@/lib/redis";
import { HomePageClient } from "@/components/home/HomePageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [siteConfig, instructors, sessions] = await Promise.all([
    getSiteConfig(),
    getInstructors(),
    getAllSessions(),
  ]);

  return (
    <HomePageClient
      siteConfig={siteConfig}
      instructors={instructors}
      sessions={sessions}
    />
  );
}

