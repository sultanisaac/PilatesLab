import React from "react";
import { getSiteConfig } from "@/lib/redis";
import { FunnelStepper } from "@/components/layout/FunnelStepper";
import { PricingSection } from "@/components/home/PricingSection";
import { RitualQuizSection } from "@/components/home/RitualQuizSection";

export const dynamic = "force-dynamic";

export default async function MembershipsPage() {
  const siteConfig = await getSiteConfig();

  return (
    <div className="w-full">
      <FunnelStepper activeStep={1} />
      <PricingSection plans={siteConfig.plans} />
      <RitualQuizSection plans={siteConfig.plans} />
    </div>
  );
}

