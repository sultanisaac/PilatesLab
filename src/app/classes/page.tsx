import React, { Suspense } from "react";
import { getSiteConfig } from "@/lib/redis";
import { ClassesPageClient } from "@/components/pages/ClassesPageClient";

export const dynamic = "force-dynamic";

export default async function ClassesPage() {
  const siteConfig = await getSiteConfig();

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading classes...</div>}>
      <ClassesPageClient siteConfig={siteConfig} />
    </Suspense>
  );
}

