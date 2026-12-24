"use client";

import React from "react";
import type { Instructor, SiteConfig, StudioSession } from "@/lib/types";
import { HeroSection } from "./HeroSection";
import { RitualQuizSection } from "./RitualQuizSection";
import { PricingSection } from "./PricingSection";
import {
  ClassesTeaser,
  InstructorsTeaser,
  LiveTimetablePreviewBand,
  ReviewsAndFaqTeaser,
  StudioTeaser,
} from "./HomeTeasers";

export function HomePageClient({
  siteConfig,
  instructors,
  sessions,
}: {
  siteConfig: SiteConfig;
  instructors: Instructor[];
  sessions: StudioSession[];
}) {
  return (
    <div className="w-full">
      <HeroSection siteConfig={siteConfig} />
      <StudioTeaser />
      <ClassesTeaser />
      <RitualQuizSection plans={siteConfig.plans} />
      <PricingSection plans={siteConfig.plans} />
      <LiveTimetablePreviewBand sessions={sessions} />
      <InstructorsTeaser instructors={instructors} />
      <ReviewsAndFaqTeaser siteConfig={siteConfig} />
    </div>
  );
}
