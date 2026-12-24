"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { SiteConfig } from "@/lib/types";

interface NetworkInformationLike extends EventTarget {
  effectiveType?: "slow-2g" | "2g" | "3g" | "4g" | string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
}

const HERO_IMAGE_SRC = "/Homepage/Hero-section.jpg";
const HERO_VIDEO_SRC = "/Homepage/Hero-section.mp4";
const VIDEO_STARTUP_TIMEOUT_MS = 3500;
const VIDEO_STALL_TIMEOUT_MS = 4000;

function getNetworkConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === "undefined") return undefined;
  const nav = navigator as NavigatorWithConnection;
  return nav.connection || nav.mozConnection || nav.webkitConnection;
}

function isGoodInternetConnection(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }

  const conn = getNetworkConnection();
  if (!conn) return true;

  if (conn.saveData) return false;

  const effective = conn.effectiveType?.toLowerCase();
  if (effective === "slow-2g" || effective === "2g" || effective === "3g") {
    return false;
  }

  if (typeof conn.downlink === "number" && conn.downlink > 0 && conn.downlink < 1.5) {
    return false;
  }

  if (typeof conn.rtt === "number" && conn.rtt > 400) {
    return false;
  }

  return true;
}

export function HeroSection({ siteConfig }: { siteConfig: SiteConfig }) {
  const { t, bi } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const startupTimerRef = useRef<number | null>(null);
  const stallTimerRef = useRef<number | null>(null);

  const [goodConnection, setGoodConnection] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFallbackActive, setVideoFallbackActive] = useState(false);

  const clearTimers = () => {
    if (startupTimerRef.current !== null) {
      window.clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }
    if (stallTimerRef.current !== null) {
      window.clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  };

  useEffect(() => {
    const evaluateConnection = () => {
      const fast = isGoodInternetConnection();
      setGoodConnection(fast);
      if (fast) {
        setVideoFallbackActive(false);
      } else {
        setVideoReady(false);
      }
    };

    evaluateConnection();

    const conn = getNetworkConnection();
    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    conn?.addEventListener?.("change", evaluateConnection);
    window.addEventListener("online", evaluateConnection);
    window.addEventListener("offline", evaluateConnection);
    motionQuery?.addEventListener?.("change", evaluateConnection);

    return () => {
      conn?.removeEventListener?.("change", evaluateConnection);
      window.removeEventListener("online", evaluateConnection);
      window.removeEventListener("offline", evaluateConnection);
      motionQuery?.removeEventListener?.("change", evaluateConnection);
    };
  }, []);

  const shouldMountVideo = goodConnection && !videoFallbackActive;

  // Fallback to image if video takes too long to start playing on a slow connection
  useEffect(() => {
    clearTimers();
    if (!shouldMountVideo) return;

    const vid = videoRef.current;
    if (vid) {
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setVideoFallbackActive(true);
          setVideoReady(false);
        });
      }
    }

    if (!videoReady) {
      startupTimerRef.current = window.setTimeout(() => {
        setVideoFallbackActive(true);
        setVideoReady(false);
      }, VIDEO_STARTUP_TIMEOUT_MS);
    }

    return () => {
      clearTimers();
    };
  }, [shouldMountVideo, videoReady]);

  const dockSteps = [
    { num: "01", title: t("funnel.dockStep1"), href: "/memberships" },
    { num: "02", title: t("funnel.dockStep2"), href: "/schedule" },
    { num: "03", title: t("funnel.dockStep3"), href: "/checkout" },
    { num: "04", title: t("funnel.dockStep4"), href: "/member/login" },
  ];

  return (
    <div className="w-full">
      {/* Band 1: Slim Espresso Announcement Bar (CMS Editable) */}
      <div className="w-full bg-espresso text-cream px-4 py-2.5 text-center">
        <Link
          href="/checkout?plan=intro-discovery"
          data-testid="announcement-banner"
          className="inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-medium hover:underline underline-offset-4"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-oat" />
          <span>{bi(siteConfig.announcement)}</span>
        </Link>
      </div>

      {/* Band 2: Full Bleed Architectural Hero (Adaptive Video + Image Fallback) */}
      <section
        className="relative w-full overflow-hidden"
        data-hero-media-mode={shouldMountVideo && videoReady ? "video" : "image"}
      >
        <div className="relative min-h-[560px] sm:min-h-[620px] lg:min-h-[680px] w-full flex flex-col justify-between">
          {/* Instant Base Image Layer (Always shown immediately & for slow connections) */}
          <img
            src={HERO_IMAGE_SRC}
            alt="PilatesLab Sunlit Oak Reformer Studio"
            data-testid="hero-fallback-image"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* Adaptive Background Video Layer (Loads & fades in only on good connections) */}
          {shouldMountVideo && (
            <video
              ref={videoRef}
              src={HERO_VIDEO_SRC}
              poster={HERO_IMAGE_SRC}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              data-testid="hero-bg-video"
              onPlaying={() => {
                clearTimers();
                setVideoReady(true);
              }}
              onWaiting={() => {
                if (stallTimerRef.current === null) {
                  stallTimerRef.current = window.setTimeout(() => {
                    setVideoFallbackActive(true);
                    setVideoReady(false);
                  }, VIDEO_STALL_TIMEOUT_MS);
                }
              }}
              onError={() => {
                clearTimers();
                setVideoFallbackActive(true);
                setVideoReady(false);
              }}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 pointer-events-none ${
                videoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Moon Studio Scrim */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(1,1,1,0.34) 0%, rgba(1,1,1,0.30) 55%, rgba(1,1,1,0.58) 100%)",
            }}
          />

          {/* Hero Copy */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-12 sm:pt-20 pb-8">
            <div className="max-w-2xl space-y-5">
              <span className="inline-flex items-center rounded-pill bg-cream/90 px-4 py-1.5 text-[11px] sm:text-xs font-bold tracking-wider uppercase text-espresso">
                {bi(siteConfig.heroEyebrow)}
              </span>

              <h1 className="text-[28px] sm:text-[40px] lg:text-[48px] font-extrabold leading-[1.22] tracking-tight text-white">
                {bi(siteConfig.heroHeadline)}
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
                {bi(siteConfig.heroSubcopy)}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link href="/schedule" className="btn-pill-white px-7">
                  <span>{t("hero.ctaBook")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/memberships" className="btn-pill-outline-white px-7">
                  <span>{t("hero.ctaMemberships")}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Integrated 4 Stage Interactive Flow Dock */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 pb-6 sm:pb-8">
            <div className="rounded-card bg-cream-soft/95 border border-ink/10 p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-espresso">
                  {t("funnel.dockTitle")}
                </p>
                <span className="hidden sm:inline text-xs font-medium text-ink/60">
                  {t("hero.badgeSeats")}
                </span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {dockSteps.map((step) => (
                  <Link
                    key={step.num}
                    href={step.href}
                    className="group flex items-center justify-between gap-2 rounded-chip bg-cream border border-ink/10 hover:border-espresso hover:bg-oat/60 px-3 py-3 min-h-[52px] transition-colors min-w-0"
                  >
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold text-espresso">
                        {step.num}
                      </span>
                      <span className="block text-xs sm:text-sm font-semibold text-ink leading-tight">
                        {step.title}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-espresso transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

