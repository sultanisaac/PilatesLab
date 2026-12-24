import React from "react";
import { getSiteConfig } from "@/lib/redis";
import { StudioPageClient } from "@/components/pages/StudioPageClient";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  const siteConfig = await getSiteConfig();
  return <StudioPageClient siteConfig={siteConfig} />;
}

