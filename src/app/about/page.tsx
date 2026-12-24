import React from "react";
import { getInstructors, getSiteConfig } from "@/lib/redis";
import { AboutPageClient } from "@/components/pages/AboutPageClient";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [siteConfig, instructors] = await Promise.all([
    getSiteConfig(),
    getInstructors(),
  ]);
  return <AboutPageClient siteConfig={siteConfig} instructors={instructors} />;
}

