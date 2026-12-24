import type { ClassCatalogItem, InvoiceAddOn, PlanItem } from "./types";

export const CLASS_CATALOG: ClassCatalogItem[] = [
  {
    id: "cls-reformer-foundations",
    slug: "reformer-foundations",
    name: {
      en: "Reformer Foundations",
      id: "Reformer Foundations",
    },
    modality: "reformer",
    durationMin: 50,
    level: "beginner",
    levelLabel: { en: "Beginner Friendly", id: "Ramah Pemula" },
    intensity: 2,
    creditBucket: "reformer",
    creditCost: 1,
    creditLabel: { en: "1 Reformer Credit", id: "1 Kredit Reformer" },
    image: "/images/modality-reformer.jpg",
    summary: {
      en: "Ideal first timer introduction to lateral Pilates breathing, smooth carriage control, pelvic neutrality, and individualized oak Reformer spring settings.",
      id: "Pengenalan ideal bagi pemula untuk pernapasan Pilates, kontrol carriage halus, keselarasan panggul, serta pengaturan pegas Reformer kayu ek sesuai tubuh Anda.",
    },
    experienceBullets: [
      {
        en: "Step by step carriage orientation and personalized spring calibration",
        id: "Pengenalan carriage bertahap dan penyetelan pegas personal",
      },
      {
        en: "Deep transverse core activation and lengthening footwork series",
        id: "Aktivasi otot inti mendalam serta rangkaian footwork pemanjang otot",
      },
      {
        en: "Hands on alignment cues in a calm room capped at 12 beds",
        id: "Arahan postur langsung dalam ruang tenang berkapasitas 12 bed",
      },
    ],
    equipment: [
      { en: "Oak Reformer Carriage", id: "Oak Reformer Carriage" },
      { en: "Sitting Box", id: "Sitting Box" },
      { en: "Soft Toning Ball", id: "Bola Toning Lembut" },
    ],
  },
  {
    id: "cls-reformer-sculpt",
    slug: "reformer-sculpt-burn",
    name: {
      en: "Reformer Sculpt & Burn",
      id: "Reformer Sculpt & Burn",
    },
    modality: "reformer",
    durationMin: 50,
    level: "intermediate",
    levelLabel: { en: "Level 2 to 3", id: "Level 2 hingga 3" },
    intensity: 4,
    creditBucket: "reformer",
    creditCost: 1,
    creditLabel: { en: "1 Reformer Credit", id: "1 Kredit Reformer" },
    image: "/images/modality-reformer.jpg",
    summary: {
      en: "Athletic full body Reformer flow blending controlled tempo, progressive glute and core endurance, Pilates ring resistance, and sculpted upper body precision.",
      id: "Aliran Reformer atletis seluruh tubuh yang memadukan tempo terkontrol, daya tahan glute dan inti, resistansi Pilates ring, serta penguatan tubuh bagian atas.",
    },
    experienceBullets: [
      {
        en: "Layered spring progressions for slow burn muscular endurance",
        id: "Progresi pegas bertahap untuk daya tahan otot mendalam",
      },
      {
        en: "Unilateral standing lunge and oblique carriage stability work",
        id: "Latihan lunge satu sisi dan stabilitas oblik pada carriage",
      },
      {
        en: "Closing spinal decompression stretch with eucalyptus cool down",
        id: "Peregangan dekompresi tulang belakang disertai handuk eukaliptus",
      },
    ],
    equipment: [
      { en: "Oak Reformer Carriage", id: "Oak Reformer Carriage" },
      { en: "Pilates Ring", id: "Pilates Ring" },
      { en: "Light Hand Weights", id: "Beban Tangan Ringan" },
    ],
  },
  {
    id: "cls-reformer-jump",
    slug: "reformer-jump-cardio",
    name: {
      en: "Reformer Jump & Cardio",
      id: "Reformer Jump & Cardio",
    },
    modality: "reformer",
    durationMin: 50,
    level: "intermediate",
    levelLabel: { en: "Level 2", id: "Level 2" },
    intensity: 5,
    creditBucket: "reformer",
    creditCost: 1,
    creditLabel: { en: "1 Reformer Credit", id: "1 Kredit Reformer" },
    image: "/images/Reformer_jump_and_cardio_workout.jpg",
    summary: {
      en: "Energizing low impact plyometric jumpboard intervals paired with stabilizing abdominal sequences to elevate heart rate, lymphatic flow, and joint friendly stamina.",
      id: "Interval plyometrik jumpboard ramah sendi yang dipadukan latihan perut stabilisasi untuk meningkatkan detak jantung, aliran limfatik, dan stamina.",
    },
    experienceBullets: [
      {
        en: "Horizontal rebound cardio gentle on knees, ankles, and lower back",
        id: "Kardio pantulan horizontal yang ramah bagi lutut dan punggung bawah",
      },
      {
        en: "Dynamic foot alignment drills alternating with deep core control",
        id: "Latihan kesejajaran kaki dinamis bergantian dengan kontrol inti",
      },
      {
        en: "Energizing playlist curated for steady rhythmic endurance",
        id: "Daftar lagu penuh energi untuk ritme daya tahan stabil",
      },
    ],
    equipment: [
      { en: "Reformer Jumpboard", id: "Reformer Jumpboard" },
      { en: "Oak Reformer Carriage", id: "Oak Reformer Carriage" },
      { en: "Ankle Straps", id: "Tali Pergelangan Kaki" },
    ],
  },
  {
    id: "cls-prenatal-reformer",
    slug: "prenatal-postnatal-reformer",
    name: {
      en: "Prenatal & Postnatal Gentle Reformer",
      id: "Prenatal & Postnatal Gentle Reformer",
    },
    modality: "reformer",
    durationMin: 50,
    level: "specialized",
    levelLabel: { en: "Specialized", id: "Khusus Ibu" },
    intensity: 2,
    creditBucket: "reformer",
    creditCost: 1,
    creditLabel: { en: "1 Reformer Credit", id: "1 Kredit Reformer" },
    image: "/images/modality-reformer.jpg",
    summary: {
      en: "Nurturing trimester tailored Reformer sessions focused on pelvic floor connection, diastasis safe core rehabilitation, hip relief, and postnatal postural strength.",
      id: "Sesi Reformer penuh perhatian sesuai trimester untuk kesehatan dasar panggul, pemulihan inti aman diastasis, kelegaan pinggul, dan kekuatan postur pascamelahirkan.",
    },
    experienceBullets: [
      {
        en: "Pregnancy wedge bolsters and side lying modifications throughout",
        id: "Bantal penyangga kehamilan dan modifikasi posisi miring menyeluruh",
      },
      {
        en: "Guided pelvic floor breath integration for birth and recovery",
        id: "Integrasi napas dasar panggul untuk persalinan dan pemulihan",
      },
      {
        en: "Led exclusively by STOTT certified prenatal specialist instructors",
        id: "Dipandu khusus oleh instruktur spesialis prenatal bersertifikat STOTT",
      },
    ],
    equipment: [
      { en: "Pregnancy Wedge", id: "Bantal Penyangga Prenatal" },
      { en: "Oak Reformer Carriage", id: "Oak Reformer Carriage" },
      { en: "Mini Stability Ball", id: "Bola Stabilitas Mini" },
    ],
  },
  {
    id: "cls-slow-align-vinyasa",
    slug: "slow-align-vinyasa",
    name: {
      en: "Slow Align Vinyasa",
      id: "Slow Align Vinyasa",
    },
    modality: "yoga",
    durationMin: 60,
    level: "all",
    levelLabel: { en: "All Levels", id: "Semua Level" },
    intensity: 3,
    creditBucket: "yoga",
    creditCost: 1,
    creditLabel: { en: "1 Yoga Credit", id: "1 Kredit Yoga" },
    image: "/images/modality-yoga.jpg",
    summary: {
      en: "Fluid breath linked Vinyasa practice designed to open tight hips and shoulders, cultivate joint longevity, and harmonize movement with calm rhythmic breathing.",
      id: "Praktik Vinyasa selaras napas yang dirancang membuka pinggul dan bahu kaku, menjaga kesehatan sendi jangka panjang, serta menenangkan ritme tubuh.",
    },
    experienceBullets: [
      {
        en: "Mindful sun salutations with unhurried anatomical transitions",
        id: "Surya namaskar penuh kesadaran dengan transisi anatomi tenang",
      },
      {
        en: "Active thoracic mobility and hamstring decompression work",
        id: "Mobilitas punggung atas aktif serta peregangan hamstring mendalam",
      },
      {
        en: "Guided pranayama breathwork and extended sunlit savasana",
        id: "Latihan napas pranayama terpandu dan savasana tenang",
      },
    ],
    equipment: [
      { en: "Organic Jute Yoga Mat", id: "Matras Yoga Organik" },
      { en: "Natural Cork Blocks", id: "Blok Yoga Gabus Alami" },
      { en: "Cotton Alignment Strap", id: "Tali Katun Penyelaras" },
    ],
  },
  {
    id: "cls-restorative-yin",
    slug: "restorative-yin-sound",
    name: {
      en: "Restorative Yin & Sound Bath",
      id: "Restorative Yin & Sound Bath",
    },
    modality: "yoga",
    durationMin: 60,
    level: "beginner",
    levelLabel: { en: "Gentle · All Levels", id: "Lembut · Semua Level" },
    intensity: 1,
    creditBucket: "yoga",
    creditCost: 1,
    creditLabel: { en: "1 Yoga Credit", id: "1 Kredit Yoga" },
    image: "/images/modality-yoga.jpg",
    summary: {
      en: "Deeply supported floor postures using linen bolsters paired with live quartz crystal singing bowls to dissolve chronic tension and invite deep nervous system calm.",
      id: "Postur lantai bertopang guling linen lembut dipadukan resonansi mangkuk kristal kuarsa langsung untuk melepas ketegangan kronis dan menenangkan sistem saraf.",
    },
    experienceBullets: [
      {
        en: "Long 3 to 5 minute passive holds targeting deep connective fascia",
        id: "Tahanan pasif 3 hingga 5 menit menargetkan jaringan fasia dalam",
      },
      {
        en: "Live 432Hz crystal singing bowl acoustic immersion during rest",
        id: "Imersi suara mangkuk kristal 432Hz langsung selama relaksasi",
      },
      {
        en: "Ideal evening decompression for deeper, restorative sleep",
        id: "Ideal sebagai penutup hari agar kualitas tidur lebih nyenyak",
      },
    ],
    equipment: [
      { en: "Linen Bolster", id: "Guling Linen Organik" },
      { en: "Crystal Singing Bowls", id: "Mangkuk Kristal Suara" },
      { en: "Weighted Eye Pillow", id: "Bantal Mata Relaksasi" },
    ],
  },
  {
    id: "cls-thermal-recovery",
    slug: "thermal-contrast-recovery",
    name: {
      en: "Thermal Contrast Recovery Suite",
      id: "Suite Terapi Pemulihan Termal",
    },
    modality: "recovery",
    durationMin: 45,
    level: "all",
    levelLabel: { en: "Private Pod · Solo or Duo", id: "Pod Privat · Solo atau Duo" },
    intensity: 2,
    creditBucket: "recovery",
    creditCost: 1,
    creditLabel: { en: "1 Recovery Credit", id: "1 Kredit Pemulihan" },
    image: "/images/modality-recovery.jpg",
    summary: {
      en: "Private 45 minute contrast therapy ritual featuring a warm cedar Full Spectrum Infrared Sauna, travertine Cold Plunge (8°C to 10°C), rainfall shower, and electrolyte tea.",
      id: "Ritual terapi kontras privat 45 menit meliputi Sauna Inframerah kayu cedar, Cold Plunge travertine (8°C hingga 10°C), pancuran botanikal, dan teh elektrolit.",
    },
    experienceBullets: [
      {
        en: "Two contrast rounds alternating infrared heat and crisp cold plunge",
        id: "Dua siklus kontras bergantian antara hangat inframerah dan dingin plunge",
      },
      {
        en: "Continuous UV + ozone filtration with fresh linen towels included",
        id: "Filtrasi UV + ozon berkelanjutan lengkap dengan handuk linen segar",
      },
      {
        en: "Guided breath timer displayed inside your private recovery pod",
        id: "Panduan timer pernapasan tersedia di dalam pod pemulihan privat",
      },
    ],
    equipment: [
      { en: "Cedar Infrared Cabin", id: "Kabin Inframerah Cedar" },
      { en: "8°C Travertine Cold Plunge", id: "Cold Plunge Travertine 8°C" },
      { en: "Chilled Eucalyptus Towels", id: "Handuk Eukaliptus Dingin" },
    ],
  },
  {
    id: "cls-private-reformer",
    slug: "private-posture-rehab",
    name: {
      en: "Private 1:1 Posture & Rehab Reformer",
      id: "Reformer Privat 1:1 Postur & Rehabilitasi",
    },
    modality: "private",
    durationMin: 50,
    level: "specialized",
    levelLabel: { en: "Bespoke 1:1", id: "Khusus 1:1" },
    intensity: 3,
    creditBucket: "reformer",
    creditCost: 1,
    creditLabel: { en: "Private Pack / Add On", id: "Paket Privat / Tambahan" },
    image: "/images/studio-lounge.jpg",
    summary: {
      en: "One on one biomechanical assessment and custom Reformer, Cadillac, and mobility programming crafted for injury rehabilitation, scoliosis support, or athletic goals.",
      id: "Asesmen biomekanika personal satu lawan satu beserta program Reformer dan mobilitas khusus untuk pemulihan cedera, dukungan skoliosis, atau target atletik.",
    },
    experienceBullets: [
      {
        en: "Comprehensive static and dynamic postural movement screening",
        id: "Pemeriksaan postur tubuh statis dan dinamis secara menyeluruh",
      },
      {
        en: "Tailored progressive rehab exercises shared in your member notes",
        id: "Latihan rehabilitasi bertahap tersimpan di catatan akun member",
      },
      {
        en: "Private sanctuary suite with zero distractions or time pressure",
        id: "Ruang privat tenang tanpa gangguan untuk fokus pemulihan penuh",
      },
    ],
    equipment: [
      { en: "Oak Reformer & Tower", id: "Oak Reformer & Tower" },
      { en: "Spine Corrector Arc", id: "Spine Corrector Arc" },
      { en: "Mobility Assessment Kit", id: "Perlengkapan Asesmen Mobilitas" },
    ],
  },
];

export const CHECKOUT_ADD_ONS: InvoiceAddOn[] = [
  {
    id: "addon-grip-socks",
    name: {
      en: "PilatesLab Organic Grip Socks",
      id: "Kaus Kaki Grip Organik PilatesLab",
    },
    priceIDR: 165000,
  },
  {
    id: "addon-private-assessment",
    name: {
      en: "Private 1:1 Posture & Reformer Assessment",
      id: "Asesmen Privat 1:1 Postur & Reformer",
    },
    priceIDR: 650000,
  },
  {
    id: "addon-contrast-recovery",
    name: {
      en: "Single Contrast Recovery Pass (45 min)",
      id: "Tiket Tunggal Terapi Pemulihan Kontras (45 mnt)",
    },
    priceIDR: 275000,
  },
];

export function evaluatePromoCode(
  codeRaw: string | undefined,
  plan: PlanItem,
  subtotalIDR: number
): { valid: boolean; code: string; discountIDR: number } {
  const code = (codeRaw || "").trim().toUpperCase();
  if (!code) return { valid: false, code: "", discountIDR: 0 };

  if (code === "WELCOME10") {
    // 10% off class packs (and intro/recovery packs)
    const eligible =
      plan.category === "pack" ||
      plan.category === "intro" ||
      plan.category === "recovery" ||
      plan.category === "private";
    if (!eligible) {
      return { valid: false, code, discountIDR: 0 };
    }
    return {
      valid: true,
      code,
      discountIDR: Math.round(plan.priceIDR * 0.1),
    };
  }

  if (code === "PILATESLAB50") {
    if (subtotalIDR < 500000) {
      return { valid: false, code, discountIDR: 0 };
    }
    return {
      valid: true,
      code,
      discountIDR: 50000,
    };
  }

  return { valid: false, code, discountIDR: 0 };
}

