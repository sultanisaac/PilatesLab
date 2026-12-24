"use client";

import React, { useState } from "react";
import type { Instructor, SiteConfig, StudioSession } from "@/lib/types";
import { HeroSection } from "./HeroSection";
import { PhilosophyAndStandards } from "./PhilosophyAndStandards";
import { ModalityCatalog } from "./ModalityCatalog";
import { RitualQuizSection } from "./RitualQuizSection";
import { PricingSection } from "./PricingSection";
import { RecoveryAndTimetablePreview } from "./RecoveryAndTimetablePreview";
import { InstructorsAndGuide } from "./InstructorsAndGuide";
import { PrivateEventsReviewsFaq } from "./PrivateEventsReviewsFaq";

export function HomePageClient({
  siteConfig,
  instructors,
  sessions,
}: {
  siteConfig: SiteConfig;
  instructors: Instructor[];
  sessions: StudioSession[];
}) {
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);

  return (
    <div className="w-full">
      <HeroSection siteConfig={siteConfig} />
      <PhilosophyAndStandards />
      <ModalityCatalog onOpenPrivateInquiry={() => setInquiryModalOpen(true)} />
      <RitualQuizSection plans={siteConfig.plans} />
      <PricingSection plans={siteConfig.plans} />
      <RecoveryAndTimetablePreview sessions={sessions} />
      <InstructorsAndGuide instructors={instructors} />
      <PrivateEventsReviewsFaq
        siteConfig={siteConfig}
        inquiryModalOpen={inquiryModalOpen}
        setInquiryModalOpen={setInquiryModalOpen}
      />
    </div>
  );
}

