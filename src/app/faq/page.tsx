import React from "react";
import { getSiteConfig } from "@/lib/redis";
import { FaqPageClient } from "@/components/pages/FaqPageClient";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const siteConfig = await getSiteConfig();
  return <FaqPageClient siteConfig={siteConfig} />;
}

