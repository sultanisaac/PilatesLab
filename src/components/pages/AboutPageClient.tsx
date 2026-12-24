"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Car,
  Check,
  Clock,
  Heart,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { Instructor, SiteConfig } from "@/lib/types";

export function AboutPageClient({
  siteConfig,
  instructors,
}: {
  siteConfig: SiteConfig;
  instructors: Instructor[];
}) {
  const { t, bi, lang } = useLanguage();

  const values = [
    {
      icon: ShieldCheck,
      title: {
        en: "Intimate 12 Bed Precision",
        id: "Presisi Intim Maksimal 12 Bed",
      },
      body: {
        en: "Every Reformer class is capped at 12 light oak beds so your coach can tailor spring loads, observe subtle spinal alignment, and guide safe progression.",
        id: "Setiap kelas Reformer dibatasi 12 bed kayu ek agar instruktur dapat menyesuaikan beban pegas, memantau postur tulang belakang, serta menjaga progres aman.",
      },
    },
    {
      icon: ThermometerSnowflake,
      title: {
        en: "Science Backed Movement & Recovery",
        id: "Gerak & Pemulihan Berbasis Sains",
      },
      body: {
        en: "We pair STOTT and Polestar Pilates biomechanics with breath led Yoga and measured 65°C infrared sauna + 8°C cold plunge protocols for true nervous system longevity.",
        id: "Kami memadukan biomekanika STOTT dan Polestar Pilates dengan Yoga selaras napas serta protokol sauna inframerah 65°C + cold plunge 8°C untuk kebugaran jangka panjang.",
      },
    },
    {
      icon: Wallet,
      title: {
        en: "Transparent IDR Credit Wallet",
        id: "Dompet Kredit IDR Transparan",
      },
      body: {
        en: "Every price is clearly displayed in Indonesian Rupiah (Rp), powered by Xendit with instant receipts, clear expiry tracking, and automatic 12 hour cancellation refunds.",
        id: "Seluruh harga ditampilkan jelas dalam Rupiah (Rp), didukung Xendit dengan kuitansi instan, pantauan masa berlaku jelas, serta pengembalian pembatalan 12 jam otomatis.",
      },
    },
    {
      icon: Heart,
      title: {
        en: "Warm Indonesian Sanctuary Hospitality",
        id: "Keramahan Hangat Khas Sanctuary Indonesia",
      },
      body: {
        en: "From chilled eucalyptus towels and ceremonial Uji matcha to bilingual ID & EN instruction and complimentary Senopati valet, every touchpoint is unhurried and warm.",
        id: "Mulai dari handuk eukaliptus dingin dan matcha seremonial Uji hingga instruksi dwibahasa ID & EN serta valet gratis Senopati, setiap detail terasa tenang dan hangat.",
      },
    },
  ];

  const craftPoints = [
    {
      en: "Sustainably crafted solid light oak Reformers with ultra quiet dual carriage tracks",
      id: "Reformer kayu ek solid berkelanjutan dengan rel carriage ganda yang sangat hening",
    },
    {
      en: "Medical grade continuous UV + ozone cold plunge water sanitation with zero harsh chlorine odor",
      id: "Sanitasi air cold plunge UV + ozon berkelanjutan berstandar klinis tanpa bau klorin tajam",
    },
    {
      en: "Organic cotton and linen studio bolsters, towels, and breathable grip socks",
      id: "Guling linen, handuk studio, dan kaus kaki grip berbahan katun organik ramah kulit",
    },
    {
      en: "Botanical rainfall shower amenities, Dyson hair dryers, and HEPA air purification",
      id: "Perlengkapan mandi botanikal, pengering rambut Dyson, dan pemurni udara HEPA",
    },
    {
      en: "100% internationally certified STOTT, Polestar, RYT 500, and physiotherapy faculty",
      id: "100% pengajar bersertifikat internasional STOTT, Polestar, RYT 500, dan fisioterapi",
    },
  ];

  const milestones = [
    { value: "12", label: { en: "Oak Reformers per Room", id: "Reformer Kayu Ek per Ruang" } },
    { value: "48+", label: { en: "Weekly Guided Sessions", id: "Sesi Terpandu per Pekan" } },
    { value: "4", label: { en: "Private Thermal Recovery Pods", id: "Pod Pemulihan Termal Privat" } },
    { value: "100%", label: { en: "Certified Bilingual Coaches", id: "Pelatih Dwibahasa Bersertifikat" } },
  ];

  const exploreCards = [
    {
      href: "/studio",
      title: { en: "Tour the Sanctuary Spaces", id: "Lihat Ruang Sanctuary" },
      desc: {
        en: "Explore Studio A, Studio B, Nordic Recovery Pods, and our Travertine Lounge.",
        id: "Jelajahi Studio A, Studio B, Pod Pemulihan Nordic, dan Lounge Travertine kami.",
      },
    },
    {
      href: "/classes",
      title: { en: "Classes & Thermal Protocol", id: "Kelas & Protokol Termal" },
      desc: {
        en: "Compare all 8 Reformer, Yoga, Recovery, and Private 1:1 modalities.",
        id: "Bandingkan seluruh 8 modalitas Reformer, Yoga, Pemulihan, dan Privat 1:1.",
      },
    },
    {
      href: "/instructors",
      title: { en: "Meet Our Certified Faculty", id: "Kenali Pengajar Bersertifikat" },
      desc: {
        en: "Read full bios, clinical credentials, and teaching philosophies.",
        id: "Baca biografi lengkap, sertifikasi klinis, dan filosofi mengajar tim kami.",
      },
    },
    {
      href: "/memberships",
      title: { en: "Memberships & IDR Packs", id: "Keanggotaan & Paket IDR" },
      desc: {
        en: "Start with our Intro Discovery Ritual at Rp 890.000 or monthly plans.",
        id: "Mulai dengan Paket Intro Discovery Rp 890.000 atau keanggotaan bulanan.",
      },
    },
  ];

  return (
    <div className="w-full">
      {/* Page Hero Banner */}
      <section className="w-full bg-cream-soft border-b border-ink/10 py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4 min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t("pages.aboutEyebrow")}</span>
            </p>
            <h1 className="text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.18] text-ink">
              {t("pages.aboutTitle")}
            </h1>
            <p className="text-sm sm:text-base text-ink/75 leading-relaxed max-w-2xl">
              {t("pages.aboutSubtitle")}
            </p>
            <p className="font-serif italic text-xl text-espresso pt-1">
              {t("brand.tagline")}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/schedule" className="btn-pill-dark text-xs sm:text-sm px-6">
                <span>{t("hero.ctaBook")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/checkout?plan=intro-discovery"
                className="btn-pill-primary text-xs sm:text-sm px-6"
              >
                <span>{t("hero.claimIntro")} (Rp 890.000)</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 min-w-0">
            <div className="overflow-hidden rounded-card border border-ink/12">
              <img
                src="/Homepage/Hero-section.jpg"
                alt="PilatesLab Senopati Architectural Sanctuary"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Founding Story */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div className="overflow-hidden rounded-photo border border-ink/10">
              <img
                src="/images/modality-reformer.jpg"
                alt="PilatesLab Small Group Reformer Coaching"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="rounded-photo bg-cream border border-ink/10 p-4 flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-full bg-espresso text-cream flex items-center justify-center font-serif text-lg font-bold shrink-0">
                SW
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-ink">
                  {instructors[0]?.name || "Sinta Wijaya"}
                </p>
                <p className="text-xs text-espresso">
                  {instructors[0]
                    ? bi(instructors[0].role)
                    : "Studio Director · STOTT Pilates Certified"}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("pages.aboutStoryEyebrow")}
            </p>
            <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.25] text-ink">
              {t("pages.aboutStoryTitle")}
            </h2>
            <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
              {t("pages.aboutStoryP1")}
            </p>
            <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
              {t("pages.aboutStoryP2")}
            </p>
            <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
              {t("pages.aboutStoryP3")}
            </p>
          </div>
        </div>
      </section>

      {/* Milestones Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-14 lg:pb-20">
        <div className="rounded-card bg-taupe p-5 sm:p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {milestones.map((m) => (
              <div
                key={m.value}
                className="rounded-photo bg-oat border border-ink/10 p-5 text-center space-y-1"
              >
                <p className="font-serif text-3xl sm:text-4xl font-bold text-espresso">
                  {m.value}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-ink/80">
                  {m.label[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Four Core Values */}
      <section className="w-full bg-cream-soft border-y border-ink/10 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-espresso">
              {t("pages.aboutValuesEyebrow")}
            </p>
            <h2 className="text-[24px] sm:text-[34px] font-extrabold leading-[1.25] text-ink">
              {t("pages.aboutValuesTitle")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {values.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title.en}
                  className="rounded-card bg-cream border border-ink/10 p-6 flex items-start gap-4 min-w-0"
                >
                  <div className="h-11 w-11 rounded-full bg-espresso text-cream flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="text-base sm:text-lg font-extrabold text-ink">
                      {val.title[lang]}
                    </h3>
                    <p className="text-sm text-ink/75 leading-relaxed">{val.body[lang]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Materials, Hygiene & Sustainability Commitments */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="rounded-card bg-cream border border-ink/12 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 min-w-0">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-espresso flex items-center gap-1.5">
                <Leaf className="h-4 w-4" />
                <span>{t("pages.aboutCraftEyebrow")}</span>
              </p>
              <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.25] text-ink">
                {t("pages.aboutCraftTitle")}
              </h2>
            </div>

            <ul className="space-y-2.5">
              {craftPoints.map((pt, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-ink/85 leading-relaxed"
                >
                  <Check className="h-4 w-4 text-espresso shrink-0 mt-1" />
                  <span>{pt[lang]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 min-w-0">
            <div className="overflow-hidden rounded-photo border border-ink/10">
              <img
                src="/images/studio-lounge.jpg"
                alt="PilatesLab Organic Towels and Matcha Tea Lounge"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Explore More Pages Grid */}
      <section className="w-full bg-camel border-y border-ink/10 py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-ink flex items-center gap-2">
            <Award className="h-5 w-5 text-espresso" />
            <span>{t("pages.aboutExploreTitle")}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {exploreCards.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="group rounded-card bg-oat border border-ink/10 hover:border-espresso p-5 flex flex-col justify-between gap-4 transition-colors min-w-0"
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-extrabold text-ink group-hover:text-espresso transition-colors">
                    {c.title[lang]}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                    {c.desc[lang]}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso">
                  <span>{t("pages.viewClassDetails")}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Flagship Contact & Location Card */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="rounded-card bg-cream border border-ink/12 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
              {t("pages.aboutVisitTitle")}
            </h2>
            <p className="flex items-start gap-2.5 text-sm text-ink/80">
              <MapPin className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
              <span>{bi(siteConfig.locationAddress)}</span>
            </p>
            <p className="flex items-start gap-2.5 text-sm text-ink/80">
              <Clock className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
              <span>{bi(siteConfig.studioHours)}</span>
            </p>
            <p className="flex items-start gap-2.5 text-sm text-ink/80">
              <Phone className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
              <span>{siteConfig.whatsappNumber} · concierge@pilateslab.id</span>
            </p>
            <p className="flex items-start gap-2.5 text-xs text-ink/65">
              <Car className="h-4 w-4 text-espresso shrink-0 mt-0.5" />
              <span>{t("footer.parkingNote")}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="https://wa.me/6281288904420"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-outline text-xs sm:text-sm px-6"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>{t("privateEvents.ctaWhatsapp")}</span>
            </a>
            <Link href="/schedule" className="btn-pill-dark text-xs sm:text-sm px-6">
              <span>{t("hero.ctaBook")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

