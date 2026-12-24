import { hashPassword } from "./password";
import type {
  ActivityLogItem,
  Booking,
  CreditLedgerEntry,
  Inquiry,
  Instructor,
  Invoice,
  Member,
  PlanItem,
  SiteConfig,
  StudioSession,
} from "./types";

function addDaysISO(baseDate: Date, days: number): string {
  const d = new Date(baseDate.getTime());
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysTimestamp(baseDate: Date, days: number): string {
  const d = new Date(baseDate.getTime());
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export const DEFAULT_PLANS: PlanItem[] = [
  {
    slug: "intro-discovery",
    category: "intro",
    name: { en: "Intro Discovery Ritual", id: "Paket Intro Discovery" },
    tagline: {
      en: "3 Reformer / Yoga Credits + 1 Thermal Recovery Credit",
      id: "3 Kredit Reformer / Yoga + 1 Kredit Pemulihan Termal",
    },
    badge: { en: "Save 34% · New Members", id: "Hemat 34% · Member Baru" },
    priceIDR: 890000,
    compareAtIDR: 1355000,
    billingCycle: "once",
    validityDays: 14,
    credits: { reformer: 3, yoga: 0, recovery: 1 },
    perClassRateIDR: 222500,
    bookingWindowDays: 14,
    guestPassesPerPeriod: 0,
    freezeAllowance: 0,
    highlight: true,
    features: [
      {
        en: "3 Flexible Reformer Pilates or Yoga session credits",
        id: "3 kredit fleksibel untuk kelas Reformer Pilates atau Yoga",
      },
      {
        en: "1 Private 45 min Infrared Sauna & Cold Plunge pod credit",
        id: "1 kredit Pod Privat 45 menit Sauna Inframerah & Cold Plunge",
      },
      {
        en: "Valid 14 days from first booking · Limit 1 per new member",
        id: "Berlaku 14 hari sejak pesanan pertama · Maks 1x per member baru",
      },
      {
        en: "Complimentary eucalyptus towel, tea bar & 12h free cancellation",
        id: "Handuk eukaliptus, bar teh herbal & batal gratis 12 jam",
      },
    ],
  },
  {
    slug: "essential-flow",
    category: "membership",
    name: { en: "Essential Flow", id: "Essential Flow" },
    tagline: {
      en: "8 Flexible Credits / month (Reformer or Yoga)",
      id: "8 Kredit Fleksibel / bulan (Reformer atau Yoga)",
    },
    priceIDR: 2250000,
    billingCycle: "monthly",
    validityDays: 30,
    credits: { reformer: 8, yoga: 0, recovery: 0 },
    perClassRateIDR: 281250,
    bookingWindowDays: 14,
    guestPassesPerPeriod: 1,
    freezeAllowance: 1,
    features: [
      {
        en: "8 flexible monthly credits (Rp 281.250 / class)",
        id: "8 kredit bulanan fleksibel (Rp 281.250 / kelas)",
      },
      {
        en: "14 day advance Reformer bed & mat booking window",
        id: "Akses pemesanan bed Reformer & matras 14 hari sebelumnya",
      },
      {
        en: "10% off Thermal Recovery Suite add ons",
        id: "Potongan 10% untuk tambahan Suite Pemulihan Termal",
      },
      {
        en: "1 complimentary guest pass per quarter & 12h free cancellation",
        id: "1 tiket tamu gratis per kuartal & pembatalan gratis 12 jam",
      },
    ],
  },
  {
    slug: "signature-unlimited",
    category: "membership",
    name: { en: "Signature Unlimited", id: "Signature Unlimited" },
    tagline: {
      en: "Unlimited Reformer & Yoga + 2 Thermal Recovery Credits / month",
      id: "Reformer & Yoga Tanpa Batas + 2 Kredit Pemulihan Termal / bulan",
    },
    badge: { en: "Most Popular", id: "Paling Diminati" },
    priceIDR: 3850000,
    billingCycle: "monthly",
    validityDays: 30,
    credits: { reformer: 12, yoga: 6, recovery: 2, unlimitedClasses: true },
    bookingWindowDays: 21,
    guestPassesPerPeriod: 1,
    freezeAllowance: 1,
    highlight: true,
    features: [
      {
        en: "Unlimited Reformer Pilates & Mindful Yoga classes monthly",
        id: "Kelas Reformer Pilates & Yoga Mindful tanpa batas setiap bulan",
      },
      {
        en: "2 Private Thermal Contrast Recovery credits every month",
        id: "2 kredit Terapi Kontras Termal Privat setiap bulan",
      },
      {
        en: "21 day priority booking & automatic priority waitlist promotion",
        id: "Prioritas pesan 21 hari & promosi daftar tunggu otomatis",
      },
      {
        en: "1 guest pass / month, 1x free 14 day travel freeze & tea bar",
        id: "1 tiket tamu / bulan, 1x cuti perjalanan 14 hari & bar teh herbal",
      },
    ],
  },
  {
    slug: "ritual-all-access",
    category: "membership",
    name: { en: "Ritual All Access", id: "Ritual All Access" },
    tagline: {
      en: "Unlimited Reformer & Yoga + Daily Thermal Recovery (up to 12/mo)",
      id: "Reformer & Yoga Tanpa Batas + Pemulihan Termal Harian (hingga 12/bln)",
    },
    badge: { en: "VIP Sanctuary", id: "VIP Sanctuary" },
    priceIDR: 5250000,
    billingCycle: "monthly",
    validityDays: 30,
    credits: { reformer: 15, yoga: 8, recovery: 12, unlimitedClasses: true },
    bookingWindowDays: 30,
    guestPassesPerPeriod: 2,
    freezeAllowance: 2,
    features: [
      {
        en: "Unlimited Reformer & Yoga plus up to 12 Thermal Recovery sessions",
        id: "Reformer & Yoga tanpa batas ditambah hingga 12 sesi Pemulihan Termal",
      },
      {
        en: "30 day VIP advance bed booking window",
        id: "Akses pemesanan bed prioritas VIP hingga 30 hari lebih awal",
      },
      {
        en: "2 guest passes / month & 2x complimentary travel freezes / year",
        id: "2 tiket tamu / bulan & 2x cuti perjalanan gratis / tahun",
      },
      {
        en: "Complimentary PilatesLab grip socks & 15% off Private 1:1 sessions",
        id: "Gratis kaus kaki grip PilatesLab & diskon 15% sesi Privat 1:1",
      },
    ],
  },
  {
    slug: "single-drop-in",
    category: "pack",
    name: { en: "Single Drop In", id: "Single Drop In" },
    tagline: {
      en: "1 Reformer or Yoga Credit · Zero auto renewal",
      id: "1 Kredit Reformer atau Yoga · Tanpa perpanjangan otomatis",
    },
    priceIDR: 360000,
    billingCycle: "once",
    validityDays: 30,
    credits: { reformer: 1, yoga: 0, recovery: 0 },
    perClassRateIDR: 360000,
    bookingWindowDays: 14,
    guestPassesPerPeriod: 0,
    freezeAllowance: 0,
    features: [
      {
        en: "1 flexible credit valid for any Reformer or Yoga class",
        id: "1 kredit fleksibel berlaku untuk kelas Reformer atau Yoga mana saja",
      },
      {
        en: "Valid 30 days in your digital PilatesLab Credit Wallet",
        id: "Berlaku 30 hari di Dompet Kredit digital PilatesLab",
      },
      {
        en: "Full access to rainfall showers, Dyson dryers & tea lounge",
        id: "Akses penuh ruang bilas, pengering Dyson & lounge teh herbal",
      },
    ],
  },
  {
    slug: "pack-5-flow",
    category: "pack",
    name: { en: "5 Class Flow Pack", id: "Paket 5 Kelas Flow" },
    tagline: {
      en: "5 Reformer / Yoga Credits · Rp 330.000 / class",
      id: "5 Kredit Reformer / Yoga · Rp 330.000 / kelas",
    },
    priceIDR: 1650000,
    billingCycle: "once",
    validityDays: 60,
    credits: { reformer: 5, yoga: 0, recovery: 0 },
    perClassRateIDR: 330000,
    bookingWindowDays: 14,
    guestPassesPerPeriod: 0,
    freezeAllowance: 0,
    features: [
      {
        en: "5 flexible credits deposited instantly (Rp 330.000 / class)",
        id: "5 kredit fleksibel langsung masuk dompet (Rp 330.000 / kelas)",
      },
      {
        en: "Valid 60 days from purchase date with clear expiry reminders",
        id: "Berlaku 60 hari sejak pembelian dengan pengingat masa berlaku",
      },
      {
        en: "Free 12 hour cancellation refund directly back to wallet",
        id: "Pengembalian kredit otomatis untuk pembatalan 12 jam sebelumnya",
      },
    ],
  },
  {
    slug: "pack-10-signature",
    category: "pack",
    name: { en: "10 Class Signature Pack", id: "Paket 10 Kelas Signature" },
    tagline: {
      en: "10 Reformer / Yoga Credits · Rp 305.000 / class",
      id: "10 Kredit Reformer / Yoga · Rp 305.000 / kelas",
    },
    badge: { en: "Best Value", id: "Nilai Terbaik" },
    priceIDR: 3050000,
    billingCycle: "once",
    validityDays: 90,
    credits: { reformer: 10, yoga: 0, recovery: 0 },
    perClassRateIDR: 305000,
    bookingWindowDays: 21,
    guestPassesPerPeriod: 0,
    freezeAllowance: 0,
    highlight: true,
    features: [
      {
        en: "10 flexible credits for Reformer or Yoga (Rp 305.000 / class)",
        id: "10 kredit fleksibel Reformer atau Yoga (Rp 305.000 / kelas)",
      },
      {
        en: "Valid 90 days · Zero recurring commitment",
        id: "Berlaku 90 hari · Tanpa komitmen berlangganan otomatis",
      },
      {
        en: "21 day advance Reformer bed selection & 12h refund policy",
        id: "Pemesanan bed 21 hari lebih awal & perlindungan batal 12 jam",
      },
    ],
  },
  {
    slug: "pack-20-studio",
    category: "pack",
    name: { en: "20 Class Studio Pack", id: "Paket 20 Kelas Studio" },
    tagline: {
      en: "20 Reformer / Yoga Credits · Rp 280.000 / class",
      id: "20 Kredit Reformer / Yoga · Rp 280.000 / kelas",
    },
    priceIDR: 5600000,
    billingCycle: "once",
    validityDays: 180,
    credits: { reformer: 20, yoga: 0, recovery: 0 },
    perClassRateIDR: 280000,
    bookingWindowDays: 21,
    guestPassesPerPeriod: 1,
    freezeAllowance: 0,
    features: [
      {
        en: "20 flexible class credits at our lowest pack rate (Rp 280.000)",
        id: "20 kredit kelas fleksibel dengan tarif paket terbaik (Rp 280.000)",
      },
      {
        en: "Generous 180 day validity ideal for regular studio movers",
        id: "Masa berlaku panjang 180 hari untuk latihan rutin Anda",
      },
      {
        en: "Includes 1 complimentary buddy guest pass & 12h cancel refund",
        id: "Termasuk 1 tiket tamu gratis & pengembalian pembatalan 12 jam",
      },
    ],
  },
  {
    slug: "recovery-single",
    category: "recovery",
    name: { en: "Single Contrast Recovery Session", id: "Sesi Tunggal Pemulihan Kontras" },
    tagline: {
      en: "1 Private 45 min Infrared Sauna + Cold Plunge Credit",
      id: "1 Kredit Pod Privat 45 mnt Sauna Inframerah + Cold Plunge",
    },
    priceIDR: 275000,
    billingCycle: "once",
    validityDays: 30,
    credits: { reformer: 0, yoga: 0, recovery: 1 },
    perClassRateIDR: 275000,
    bookingWindowDays: 14,
    guestPassesPerPeriod: 0,
    freezeAllowance: 0,
    features: [
      {
        en: "45 min private Nordic Japandi Infrared Sauna & 8°C Cold Plunge",
        id: "45 menit Sauna Inframerah Nordic Japandi & Cold Plunge 8°C privat",
      },
      {
        en: "Fresh organic linen towels, rainfall shower & electrolyte tea",
        id: "Handuk linen organik, pancuran botanikal & teh elektrolit",
      },
      {
        en: "Valid 30 days in your Thermal Recovery credit bucket",
        id: "Berlaku 30 hari di saldo kredit Pemulihan Termal Anda",
      },
    ],
  },
  {
    slug: "recovery-5-pack",
    category: "recovery",
    name: { en: "5 Session Recovery Pack", id: "Paket 5 Sesi Pemulihan" },
    tagline: {
      en: "5 Recovery Credits · Rp 250.000 / session",
      id: "5 Kredit Pemulihan · Rp 250.000 / sesi",
    },
    badge: { en: "Recovery Favorite", id: "Favorit Pemulihan" },
    priceIDR: 1250000,
    billingCycle: "once",
    validityDays: 90,
    credits: { reformer: 0, yoga: 0, recovery: 5 },
    perClassRateIDR: 250000,
    bookingWindowDays: 21,
    guestPassesPerPeriod: 0,
    freezeAllowance: 0,
    highlight: true,
    features: [
      {
        en: "5 Private Thermal Contrast Suite sessions (Rp 250.000 / session)",
        id: "5 sesi Suite Pemulihan Termal Privat (Rp 250.000 / sesi)",
      },
      {
        en: "Valid 90 days across Solo or Duo contrast recovery pods",
        id: "Berlaku 90 hari untuk pod pemulihan kontras Solo maupun Duo",
      },
      {
        en: "Pairs effortlessly right after Reformer Sculpt or Jump sessions",
        id: "Sangat cocok dijadwalkan tepat setelah kelas Reformer Sculpt atau Jump",
      },
    ],
  },
  {
    slug: "private-assessment",
    category: "private",
    name: { en: "Private 1:1 Reformer Assessment", id: "Asesmen Reformer Privat 1:1" },
    tagline: {
      en: "1 Bespoke 50 min Biomechanical & Form Session",
      id: "1 Sesi Personal 50 mnt Asesmen Biomekanika & Postur",
    },
    priceIDR: 650000,
    billingCycle: "once",
    validityDays: 60,
    credits: { reformer: 1, yoga: 0, recovery: 0 },
    perClassRateIDR: 650000,
    bookingWindowDays: 30,
    guestPassesPerPeriod: 0,
    freezeAllowance: 0,
    features: [
      {
        en: "50 min private 1:1 session with a senior STOTT or Polestar coach",
        id: "Sesi privat 1:1 50 menit bersama instruktur senior STOTT atau Polestar",
      },
      {
        en: "Full spinal, hip, and core movement profile saved to your wallet",
        id: "Profil gerakan tulang belakang, pinggul, dan inti tersimpan di akun",
      },
      {
        en: "Valid 60 days · Concierge scheduling support via WhatsApp",
        id: "Berlaku 60 hari · Dukungan penjadwalan pribadi via WhatsApp",
      },
    ],
  },
  {
    slug: "private-5-pack",
    category: "private",
    name: { en: "Private 1:1 5 Session Rehab Pack", id: "Paket 5 Sesi Privat 1:1 Rehabilitasi" },
    tagline: {
      en: "5 Private Sessions · Rp 590.000 / session",
      id: "5 Sesi Privat · Rp 590.000 / sesi",
    },
    priceIDR: 2950000,
    billingCycle: "once",
    validityDays: 90,
    credits: { reformer: 5, yoga: 0, recovery: 0 },
    perClassRateIDR: 590000,
    bookingWindowDays: 30,
    guestPassesPerPeriod: 0,
    freezeAllowance: 0,
    features: [
      {
        en: "5 bespoke 1:1 Reformer & rehabilitation sessions (Rp 590.000)",
        id: "5 sesi Reformer & rehabilitasi personal 1:1 (Rp 590.000)",
      },
      {
        en: "Ideal for postnatal recovery, back care, or precision athletic goals",
        id: "Ideal bagi pemulihan pascamelahirkan, perawatan punggung, atau target atletik",
      },
      {
        en: "Valid 90 days with priority private room allocation",
        id: "Berlaku 90 hari dengan prioritas alokasi ruang privat",
      },
    ],
  },
];

export const DEFAULT_INSTRUCTORS: Instructor[] = [
  {
    id: "inst-sinta",
    name: "Sinta Wijaya",
    role: {
      en: "Studio Director · STOTT Pilates Certified",
      id: "Direktur Studio · Bersertifikat STOTT Pilates",
    },
    certifications: {
      en: "STOTT Pilates Full Certification · Pre & Postnatal Rehab Specialist",
      id: "Sertifikasi Penuh STOTT Pilates · Spesialis Rehabilitasi Prenatal & Postnatal",
    },
    languages: "ID · EN",
    bio: {
      en: "With 9 years teaching boutique Reformer Pilates across Jakarta and Melbourne, Sinta leads Reformer Foundations and Prenatal Gentle with warm anatomical clarity.",
      id: "Berpengalaman 9 tahun mengajar Reformer Pilates butik di Jakarta dan Melbourne, Sinta memandu Reformer Foundations serta Prenatal Gentle dengan ketelitian anatomi yang hangat.",
    },
    style: {
      en: "Precise · Grounded · Anatomically Attentive",
      id: "Presisi · Tenang · Teliti pada Postur",
    },
    specialties: ["reformer", "private"],
    avatarInitials: "SW",
    accentColor: "#5B3415",
  },
  {
    id: "inst-alya",
    name: "Alya Mahendra",
    role: {
      en: "Lead Athletic Pilates Coach · Polestar Pilates",
      id: "Pelatih Utama Pilates Atletik · Polestar Pilates",
    },
    certifications: {
      en: "Polestar Pilates Comprehensive · Jumpboard & Athletic Conditioning",
      id: "Polestar Pilates Komprehensif · Spesialis Jumpboard & Pengondisian Atletik",
    },
    languages: "ID · EN",
    bio: {
      en: "Alya blends contemporary tempo sequencing with clean form progressions in Reformer Sculpt & Burn and Jumpboard Cardio so you feel strong without joint strain.",
      id: "Alya memadukan rangkaian tempo kontemporer dan progresi postur rapi pada Reformer Sculpt & Burn serta Jumpboard Cardio agar tubuh kuat tanpa membebani sendi.",
    },
    style: {
      en: "Dynamic · Uplifting · Form Focused",
      id: "Dinamis · Membangkitkan Energi · Fokus Postur",
    },
    specialties: ["reformer"],
    avatarInitials: "AM",
    accentColor: "#8A6244",
  },
  {
    id: "inst-dimas",
    name: "Dimas Pratama",
    role: {
      en: "RYT 500 Yoga & Breathwork Guide",
      id: "Pengajar Yoga RYT 500 & Pernapasan",
    },
    certifications: {
      en: "Yoga Alliance RYT 500 (Ubud) · Functional Fascia & Crystal Sound",
      id: "Yoga Alliance RYT 500 (Ubud) · Fasia Fungsional & Terapi Suara Kristal",
    },
    languages: "ID · EN",
    bio: {
      en: "Trained in Ubud and Tokyo, Dimas crafts unhurried Slow Align Vinyasa and Restorative Yin & Sound Bath classes that soften urban tension and restore deep mobility.",
      id: "Berlatih di Ubud dan Tokyo, Dimas merancang kelas Slow Align Vinyasa serta Restorative Yin & Sound Bath yang mengurai ketegangan urban dan mengembalikan kelenturan sendi.",
    },
    style: {
      en: "Unhurried · Breath Led · Restorative",
      id: "Tenang · Selaras Napas · Memulihkan",
    },
    specialties: ["yoga"],
    avatarInitials: "DP",
    accentColor: "#6E4B2E",
  },
  {
    id: "inst-clara",
    name: "Clara Santoso",
    role: {
      en: "Sports Recovery & Mobility Specialist",
      id: "Spesialis Pemulihan Olahraga & Mobilitas",
    },
    certifications: {
      en: "B.Sc Physiotherapy · Contrast Thermal Protocol & FRC Mobility",
      id: "S.Ft Fisioterapi · Protokol Terapi Termal Kontras & Mobilitas FRC",
    },
    languages: "ID · EN",
    bio: {
      en: "A licensed sports physiotherapist who oversees PilatesLab thermal contrast protocols and Private 1:1 Rehab sessions for founders, runners, and recovering athletes.",
      id: "Fisioterapis olahraga berlisensi yang membimbing protokol terapi kontras termal PilatesLab serta sesi Rehabilitasi Privat 1:1 bagi eksekutif, pelari, dan atlet.",
    },
    style: {
      en: "Evidence Led · Supportive · Restorative",
      id: "Berbasis Sains · Mendukung · Terukur",
    },
    specialties: ["recovery", "private", "reformer"],
    avatarInitials: "CS",
    accentColor: "#4A2B12",
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  announcement: {
    en: "New Member Exclusive: 3 Reformer Classes + 1 Thermal Recovery Session for Rp 890.000 · Claim Intro Ritual →",
    id: "Khusus Member Baru: 3 Kelas Reformer + 1 Sesi Terapi Pemulihan Rp 890.000 · Ambil Paket Intro →",
  },
  heroEyebrow: {
    en: "BOUTIQUE REFORMER PILATES · YOGA · THERMAL RECOVERY",
    id: "BUTIK REFORMER PILATES · YOGA · TERAPI PEMULIHAN TERMAL",
  },
  heroHeadline: {
    en: "Sculpt Your Body. Calm Your Mind. Restore Your Energy.",
    id: "Bentuk Tubuh Presisi. Tenangkan Pikiran. Pulihkan Energi Anda.",
  },
  heroSubcopy: {
    en: "Intimate 12 bed light oak Reformer Pilates, mindful Yoga & breathwork, and private Nordic Japandi Infrared Sauna + Cold Plunge suites under one sunlit Jakarta sanctuary.",
    id: "Reformer Pilates kayu ek berkapasitas 12 bed, Yoga mindful penuh kesadaran, serta suite privat Sauna Inframerah + Cold Plunge dalam satu ruang tenang di Jakarta.",
  },
  studioName: "PilatesLab",
  locationAddress: {
    en: "Jl. Senopati Raya No. 68, Kebayoran Baru, Jakarta Selatan 12190",
    id: "Jl. Senopati Raya No. 68, Kebayoran Baru, Jakarta Selatan 12190",
  },
  studioHours: {
    en: "Mon to Fri: 06:30 to 20:30 · Sat to Sun: 07:00 to 19:00",
    id: "Senin hingga Jumat: 06:30 hingga 20:30 · Sabtu hingga Minggu: 07:00 hingga 19:00",
  },
  whatsappNumber: "+62 812 8890 4420",
  cancellationCutoffHours: 12,
  maxWaitlistSize: 6,
  plans: DEFAULT_PLANS,
  testimonials: [
    {
      id: "rev-1",
      author: "Audrey Tanuwijaya",
      role: { en: "Signature Unlimited · Senopati", id: "Signature Unlimited · Senopati" },
      quote: {
        en: "The warm limewash arches and quiet light oak reformers make 07:00 classes feel like a Bali retreat. Picking my favorite bed #4 online takes ten seconds.",
        id: "Lengkungan dinding plaster hangat dan reformer kayu ek membuat kelas pukul 07:00 terasa seperti retret di Bali. Memilih bed favorit #4 secara online sangat cepat.",
      },
      rating: 5,
      tag: { en: "Reformer Sculpt", id: "Reformer Sculpt" },
    },
    {
      id: "rev-2",
      author: "Kevin Hartono",
      role: { en: "Ritual All Access · Marathoner", id: "Ritual All Access · Pelari Maraton" },
      quote: {
        en: "Pairing Saturday Reformer Foundations with 45 minutes in the cedar infrared sauna and 8°C cold plunge completely transformed how my legs recover every week.",
        id: "Memadukan Reformer Foundations Sabtu dengan 45 menit sauna inframerah cedar dan cold plunge 8°C benar benar mengubah pemulihan kaki saya setiap pekan.",
      },
      rating: 5,
      tag: { en: "Thermal Recovery", id: "Pemulihan Termal" },
    },
    {
      id: "rev-3",
      author: "Putri Larasati",
      role: { en: "10 Class Signature Pack · Architect", id: "Paket 10 Kelas · Arsitek" },
      quote: {
        en: "Everything is thoughtfully organized. When work ran late, cancelling 14 hours before class automatically refunded my credit straight back to my wallet.",
        id: "Semua tertata penuh perhatian. Saat pekerjaan mendadak padat, pembatalan 14 jam sebelum kelas otomatis mengembalikan kredit langsung ke dompet saya.",
      },
      rating: 5,
      tag: { en: "Credit Wallet", id: "Dompet Kredit" },
    },
    {
      id: "rev-4",
      author: "dr. Melissa Gunawan",
      role: { en: "Prenatal Gentle Member", id: "Member Prenatal Gentle" },
      quote: {
        en: "Coach Sinta noticed my lower back notes before I even stepped into Studio A. Every spring setting felt supportive throughout my second and third trimester.",
        id: "Coach Sinta langsung memperhatikan catatan punggung bawah saya sebelum masuk Studio A. Setiap pengaturan pegas terasa sangat aman sepanjang trimester kehamilan.",
      },
      rating: 5,
      tag: { en: "Prenatal Care", id: "Perawatan Prenatal" },
    },
    {
      id: "rev-5",
      author: "Reza Maheswara",
      role: { en: "Essential Flow · Product Founder", id: "Essential Flow · Pendiri Produk" },
      quote: {
        en: "Slow Align Vinyasa and the Sunday Sound Bath with Dimas reset my entire week. Plus checkout via QRIS took seconds and sent a clean IDR receipt.",
        id: "Slow Align Vinyasa dan Sound Bath Minggu bersama Dimas menyegarkan seluruh pekan saya. Pembayaran QRIS pun selesai dalam hitungan detik dengan kuitansi IDR rapi.",
      },
      rating: 5,
      tag: { en: "Yoga & Sound", id: "Yoga & Suara" },
    },
    {
      id: "rev-6",
      author: "Clarissa Wijono",
      role: { en: "Intro Discovery → Signature", id: "Intro Discovery → Signature" },
      quote: {
        en: "I started nervously with the Rp 890.000 Intro Ritual as a total beginner. The chilled eucalyptus towels, matcha lounge, and patient coaching won me over.",
        id: "Saya memulai dengan ragu melalui Paket Intro Rp 890.000 sebagai pemula total. Handuk eukaliptus dingin, lounge matcha, dan bimbingan sabar langsung membuat saya jatuh hati.",
      },
      rating: 5,
      tag: { en: "First Timer", id: "Pemula" },
    },
  ],
  faqs: [
    {
      id: "faq-1",
      question: {
        en: "I have never tried Reformer Pilates before. Which class should I book first?",
        id: "Saya belum pernah mencoba Reformer Pilates sebelumnya. Kelas apa yang paling tepat?",
      },
      answer: {
        en: "Start with Reformer Foundations (50 min). Our instructors calibrate your oak Reformer carriage, footbar, and springs before class starts, and our Intro Discovery Ritual (Rp 890.000) gives you 3 classes plus 1 Thermal Recovery session.",
        id: "Mulailah dengan Reformer Foundations (50 mnt). Instruktur akan menyesuaikan carriage kayu ek, footbar, serta pegas sebelum sesi dimulai, dan Paket Intro Discovery (Rp 890.000) memberi 3 kelas ditambah 1 sesi Pemulihan Termal.",
      },
    },
    {
      id: "faq-2",
      question: {
        en: "Can I choose my exact Reformer bed or Recovery pod when booking?",
        id: "Apakah saya dapat memilih nomor bed Reformer atau pod Pemulihan secara langsung?",
      },
      answer: {
        en: "Yes. Every Reformer session displays our interactive 12 bed Studio A map, Yoga displays our 16 mat layout, and Thermal Recovery lets you pick Pod A, B, C, or D directly on /schedule.",
        id: "Ya. Setiap sesi Reformer menampilkan peta interaktif 12 bed Studio A, kelas Yoga menampilkan 16 matras, dan Pemulihan Termal memungkinkan Anda memilih Pod A, B, C, atau D langsung di halaman jadwal.",
      },
    },
    {
      id: "faq-3",
      question: {
        en: "How does the PilatesLab Credit Wallet & expiry tracking work?",
        id: "Bagaimana cara kerja Dompet Kredit PilatesLab dan masa berlaku kredit?",
      },
      answer: {
        en: "Every membership or class pack deposits credits cleanly into separate Reformer, Yoga, and Recovery buckets inside /member. You can see exact balances, nearest expiry alerts, and a complete itemized ledger anytime.",
        id: "Setiap paket atau keanggotaan memasukkan kredit ke kategori Reformer, Yoga, dan Pemulihan pada portal member. Anda dapat memantau saldo, pengingat kedaluwarsa terdekat, serta riwayat transaksi lengkap kapan saja.",
      },
    },
    {
      id: "faq-4",
      question: {
        en: "What is your 12 hour cancellation and automatic refund policy?",
        id: "Bagaimana aturan pembatalan 12 jam dan pengembalian kredit otomatis?",
      },
      answer: {
        en: "Cancel any booking in your Member Portal more than 12 hours before class start time and your credit is immediately refunded to your wallet while your bed opens for waitlisted members. Cancellations under 12 hours forfeit 1 credit.",
        id: "Batalkan pesanan di Portal Member lebih dari 12 jam sebelum jadwal mulai maka kredit langsung kembali ke dompet Anda dan bed terbuka bagi antrean tunggu. Pembatalan di bawah 12 jam menghanguskan 1 kredit.",
      },
    },
    {
      id: "faq-5",
      question: {
        en: "Which Indonesian payment methods are accepted via Xendit?",
        id: "Metode pembayaran Indonesia apa saja yang didukung melalui Xendit?",
      },
      answer: {
        en: "All checkout totals are priced transparently in IDR (Rp) and powered by Xendit supporting QRIS, Bank Virtual Accounts (BCA, Mandiri, BNI, BRI), E Wallets (OVO, DANA, GoPay), and major Credit or Debit Cards.",
        id: "Seluruh transaksi dihitung transparan dalam Rupiah (Rp) melalui Xendit yang mendukung QRIS, Virtual Account Bank (BCA, Mandiri, BNI, BRI), dompet digital (OVO, DANA, GoPay), serta Kartu Kredit atau Debit.",
      },
    },
    {
      id: "faq-6",
      question: {
        en: "Are classes safe during pregnancy or postnatal recovery?",
        id: "Apakah kelas aman diikuti selama masa kehamilan atau pemulihan pascamelahirkan?",
      },
      answer: {
        en: "Yes. We offer dedicated Prenatal & Postnatal Gentle Reformer sessions led by STOTT certified specialists, complete with pregnancy wedges and pelvic floor guidance. Please add your trimester notes in your member profile.",
        id: "Ya. Kami menyediakan sesi khusus Prenatal & Postnatal Gentle Reformer bersama spesialis bersertifikat STOTT lengkap dengan bantal penyangga dan panduan dasar panggul. Cantumkan catatan trimester Anda di profil member.",
      },
    },
    {
      id: "faq-7",
      question: {
        en: "How cold is the Cold Plunge and how is water hygiene maintained?",
        id: "Seberapa dingin suhu Cold Plunge dan bagaimana standar kebersihan airnya?",
      },
      answer: {
        en: "Pod A is maintained at a crisp 8°C while Pod B sits at a gentler 10°C for newcomers. Every tub runs continuous medical grade UV + ozone sanitation turning over 100% of water between bookings.",
        id: "Pod A dijaga pada suhu segar 8°C sementara Pod B pada 10°C yang lebih bersahabat bagi pemula. Setiap bak memakai filtrasi UV + ozon berkelanjutan yang menyaring 100% air di antara setiap sesi.",
      },
    },
    {
      id: "faq-8",
      question: {
        en: "Can I pause my monthly membership when I travel?",
        id: "Apakah keanggotaan bulanan dapat dijeda saat saya bepergian?",
      },
      answer: {
        en: "Yes. Signature Unlimited includes 1 complimentary 14 day travel freeze per year and Ritual All Access includes 2 freezes per year, which you can schedule directly inside /member.",
        id: "Ya. Signature Unlimited mencakup 1x cuti perjalanan 14 hari gratis per tahun dan Ritual All Access mencakup 2x cuti per tahun yang dapat dijadwalkan langsung melalui portal member.",
      },
    },
    {
      id: "faq-9",
      question: {
        en: "How do complimentary Buddy Guest Passes work?",
        id: "Bagaimana cara kerja Tiket Tamu (Buddy Guest Pass) gratis?",
      },
      answer: {
        en: "Eligible members can generate a unique single use code (for example PLGUEST742) inside the Membership & Passes tab and share it with a friend visiting PilatesLab for the first time.",
        id: "Member yang memenuhi syarat dapat membuat kode sekali pakai (misalnya PLGUEST742) pada tab Keanggotaan & Tamu untuk dibagikan kepada kerabat yang baru pertama kali berkunjung ke PilatesLab.",
      },
    },
    {
      id: "faq-10",
      question: {
        en: "Where is PilatesLab located and is parking available?",
        id: "Di mana lokasi PilatesLab dan apakah tersedia tempat parkir?",
      },
      answer: {
        en: "Our flagship sanctuary is at Jl. Senopati Raya No. 68, Kebayoran Baru, South Jakarta, with complimentary valet service and secure basement parking available throughout studio hours.",
        id: "Studio utama kami berlokasi di Jl. Senopati Raya No. 68, Kebayoran Baru, Jakarta Selatan, lengkap dengan layanan valet gratis serta parkir basemen aman sepanjang jam operasional.",
      },
    },
  ],
};

export interface SeedBundle {
  siteConfig: SiteConfig;
  instructors: Instructor[];
  members: Member[];
  sessions: StudioSession[];
  bookings: Booking[];
  ledger: CreditLedgerEntry[];
  invoices: Invoice[];
  inquiries: Inquiry[];
  activity: ActivityLogItem[];
}

export function buildInitialSeedData(): SeedBundle {
  const now = new Date();
  const todayISO = addDaysISO(now, 0);
  const tomorrowISO = addDaysISO(now, 1);
  const day2ISO = addDaysISO(now, 2);
  const day3ISO = addDaysISO(now, 3);

  const memberNadiaId = "mem-nadia";
  const memberRakaId = "mem-raka";
  const adminSintaId = "mem-admin-sinta";
  const demoMemberIds = [
    { id: "mem-audrey", name: "Audrey Tanuwijaya", email: "audrey@example.id" },
    { id: "mem-kevin", name: "Kevin Hartono", email: "kevin@example.id" },
    { id: "mem-putri", name: "Putri Larasati", email: "putri@example.id" },
    { id: "mem-melissa", name: "Melissa Gunawan", email: "melissa@example.id" },
    { id: "mem-reza", name: "Reza Maheswara", email: "reza@example.id" },
    { id: "mem-clarissa", name: "Clarissa Wijono", email: "clarissa@example.id" },
  ];

  const nadia: Member = {
    id: memberNadiaId,
    name: "Nadia Kusuma",
    email: "member@pilateslab.id",
    phone: "+62 812 8411 2901",
    passwordHash: hashPassword("pilates2026"),
    role: "member",
    preferredLang: "en",
    preferredBed: 4,
    injuryNotes: "Mild right shoulder tightness; prefers medium spring cues",
    membership: {
      planSlug: "signature-unlimited",
      planName: { en: "Signature Unlimited", id: "Signature Unlimited" },
      status: "active",
      unlimitedClasses: true,
      renewsAt: addDaysTimestamp(now, 18),
      guestPassesRemaining: 1,
      freezesRemaining: 1,
    },
    wallet: {
      reformer: 8,
      yoga: 4,
      recovery: 3,
      lots: [
        {
          id: "lot-nadia-ref",
          bucket: "reformer",
          remaining: 8,
          initial: 10,
          expiresAt: addDaysTimestamp(now, 52),
          source: "10 Class Signature Pack",
        },
        {
          id: "lot-nadia-yoga",
          bucket: "yoga",
          remaining: 4,
          initial: 5,
          expiresAt: addDaysTimestamp(now, 45),
          source: "Signature Wellness Bonus",
        },
        {
          id: "lot-nadia-rec",
          bucket: "recovery",
          remaining: 3,
          initial: 5,
          expiresAt: addDaysTimestamp(now, 38),
          source: "Signature Monthly Recovery Allocation",
        },
      ],
    },
    waiver: {
      signed: true,
      signatureName: "Nadia Kusuma",
      signedAt: addDaysTimestamp(now, -22),
      version: "PilatesLab Waiver v2.4 (2026)",
    },
    guestPasses: [
      {
        code: "PLGUEST742",
        createdAt: addDaysTimestamp(now, -4),
        status: "active",
      },
    ],
    weeklyConsistency: [
      { week: "W1", reformer: 2, yoga: 1, recovery: 1 },
      { week: "W2", reformer: 3, yoga: 1, recovery: 1 },
      { week: "W3", reformer: 2, yoga: 2, recovery: 1 },
      { week: "W4", reformer: 3, yoga: 1, recovery: 2 },
      { week: "W5", reformer: 4, yoga: 1, recovery: 1 },
      { week: "W6", reformer: 3, yoga: 2, recovery: 2 },
    ],
    createdAt: addDaysTimestamp(now, -45),
  };

  const raka: Member = {
    id: memberRakaId,
    name: "Raka Pratama",
    email: "raka@pilateslab.id",
    phone: "+62 813 9204 5178",
    passwordHash: hashPassword("pilates2026"),
    role: "member",
    preferredLang: "id",
    preferredBed: 9,
    injuryNotes: "Marathon runner; tight hamstrings and hip flexors",
    membership: {
      planSlug: "pack-5-flow",
      planName: { en: "5 Class Flow Pack", id: "Paket 5 Kelas Flow" },
      status: "none",
      unlimitedClasses: false,
      guestPassesRemaining: 0,
      freezesRemaining: 0,
    },
    wallet: {
      reformer: 2,
      yoga: 0,
      recovery: 0,
      lots: [
        {
          id: "lot-raka-expiring",
          bucket: "reformer",
          remaining: 1,
          initial: 3,
          expiresAt: addDaysTimestamp(now, 5),
          source: "Intro Discovery Carryover",
        },
        {
          id: "lot-raka-pack",
          bucket: "reformer",
          remaining: 1,
          initial: 5,
          expiresAt: addDaysTimestamp(now, 42),
          source: "5 Class Flow Pack",
        },
      ],
    },
    waiver: {
      signed: true,
      signatureName: "Raka Pratama",
      signedAt: addDaysTimestamp(now, -16),
      version: "PilatesLab Waiver v2.4 (2026)",
    },
    guestPasses: [],
    weeklyConsistency: [
      { week: "W1", reformer: 1, yoga: 0, recovery: 0 },
      { week: "W2", reformer: 2, yoga: 0, recovery: 1 },
      { week: "W3", reformer: 1, yoga: 1, recovery: 0 },
      { week: "W4", reformer: 2, yoga: 0, recovery: 0 },
      { week: "W5", reformer: 1, yoga: 0, recovery: 1 },
      { week: "W6", reformer: 2, yoga: 0, recovery: 0 },
    ],
    createdAt: addDaysTimestamp(now, -28),
  };

  const adminSinta: Member = {
    id: adminSintaId,
    name: "Sinta Wijaya",
    email: "admin@pilateslab.id",
    phone: "+62 812 8890 4420",
    passwordHash: hashPassword("admin2026"),
    role: "admin",
    preferredLang: "en",
    preferredBed: 1,
    injuryNotes: "Studio Director & Lead STOTT Instructor",
    membership: {
      planSlug: "ritual-all-access",
      planName: { en: "Studio Director Access", id: "Akses Direktur Studio" },
      status: "active",
      unlimitedClasses: true,
      renewsAt: addDaysTimestamp(now, 365),
      guestPassesRemaining: 5,
      freezesRemaining: 2,
    },
    wallet: {
      reformer: 20,
      yoga: 20,
      recovery: 12,
      lots: [],
    },
    waiver: {
      signed: true,
      signatureName: "Sinta Wijaya",
      signedAt: addDaysTimestamp(now, -90),
      version: "PilatesLab Waiver v2.4 (2026)",
    },
    guestPasses: [],
    weeklyConsistency: [
      { week: "W1", reformer: 4, yoga: 2, recovery: 2 },
      { week: "W2", reformer: 4, yoga: 1, recovery: 2 },
      { week: "W3", reformer: 5, yoga: 2, recovery: 1 },
      { week: "W4", reformer: 4, yoga: 2, recovery: 2 },
      { week: "W5", reformer: 4, yoga: 2, recovery: 2 },
      { week: "W6", reformer: 5, yoga: 1, recovery: 2 },
    ],
    createdAt: addDaysTimestamp(now, -120),
  };

  const extraMembers: Member[] = demoMemberIds.map((dm, i) => ({
    id: dm.id,
    name: dm.name,
    email: dm.email,
    phone: `+62 811 7700 100${i + 1}`,
    passwordHash: hashPassword("pilates2026"),
    role: "member",
    preferredLang: i % 2 === 0 ? "en" : "id",
    preferredBed: (i % 12) + 1,
    injuryNotes: i === 3 ? "Prenatal 2nd trimester; uses wedge bolster" : "",
    membership: {
      planSlug: i % 2 === 0 ? "essential-flow" : "pack-10-signature",
      planName:
        i % 2 === 0
          ? { en: "Essential Flow", id: "Essential Flow" }
          : { en: "10 Class Signature Pack", id: "Paket 10 Kelas Signature" },
      status: i % 2 === 0 ? "active" : "none",
      unlimitedClasses: false,
      renewsAt: i % 2 === 0 ? addDaysTimestamp(now, 14 + i) : undefined,
      guestPassesRemaining: 1,
      freezesRemaining: 1,
    },
    wallet: {
      reformer: 5 + i,
      yoga: 2,
      recovery: 1,
      lots: [
        {
          id: `lot-${dm.id}`,
          bucket: "reformer",
          remaining: 5 + i,
          initial: 10,
          expiresAt: addDaysTimestamp(now, 60),
          source: "Studio Pack",
        },
      ],
    },
    waiver: {
      signed: true,
      signatureName: dm.name,
      signedAt: addDaysTimestamp(now, -20 - i),
      version: "PilatesLab Waiver v2.4 (2026)",
    },
    guestPasses: [],
    weeklyConsistency: [
      { week: "W1", reformer: 2, yoga: 1, recovery: 0 },
      { week: "W2", reformer: 2, yoga: 0, recovery: 1 },
      { week: "W3", reformer: 3, yoga: 1, recovery: 1 },
      { week: "W4", reformer: 2, yoga: 1, recovery: 0 },
      { week: "W5", reformer: 3, yoga: 1, recovery: 1 },
      { week: "W6", reformer: 2, yoga: 1, recovery: 1 },
    ],
    createdAt: addDaysTimestamp(now, -30 - i),
  }));

  const members: Member[] = [nadia, raka, adminSinta, ...extraMembers];

  // Build rolling 7 day timetable (28+ sessions, 4 to 5 per day)
  const sessions: StudioSession[] = [];
  const bookings: Booking[] = [];

  const dayTemplates: {
    startTime: string;
    classSlug: string;
    title: { en: string; id: string };
    modality: "reformer" | "yoga" | "recovery";
    instructorId: string;
    instructorName: string;
    durationMin: number;
    room: { en: string; id: string };
    level: "beginner" | "all" | "intermediate" | "specialized";
    levelLabel: { en: string; id: string };
    capacity: number;
    spotType: "bed" | "mat" | "pod";
  }[][] = [
    [
      {
        startTime: "06:30",
        classSlug: "reformer-foundations",
        title: { en: "Reformer Foundations", id: "Reformer Foundations" },
        modality: "reformer",
        instructorId: "inst-sinta",
        instructorName: "Sinta Wijaya",
        durationMin: 50,
        room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
        level: "beginner",
        levelLabel: { en: "Beginner Friendly", id: "Ramah Pemula" },
        capacity: 12,
        spotType: "bed",
      },
      {
        startTime: "08:30",
        classSlug: "reformer-sculpt-burn",
        title: { en: "Reformer Sculpt & Burn", id: "Reformer Sculpt & Burn" },
        modality: "reformer",
        instructorId: "inst-alya",
        instructorName: "Alya Mahendra",
        durationMin: 50,
        room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
        level: "intermediate",
        levelLabel: { en: "Intermediate", id: "Menengah" },
        capacity: 12,
        spotType: "bed",
      },
      {
        startTime: "10:00",
        classSlug: "slow-align-vinyasa",
        title: { en: "Slow Align Vinyasa", id: "Slow Align Vinyasa" },
        modality: "yoga",
        instructorId: "inst-dimas",
        instructorName: "Dimas Pratama",
        durationMin: 60,
        room: { en: "Studio B: Zen Yoga", id: "Studio B: Zen Yoga" },
        level: "all",
        levelLabel: { en: "All Levels", id: "Semua Level" },
        capacity: 16,
        spotType: "mat",
      },
      {
        startTime: "16:00",
        classSlug: "thermal-contrast-recovery",
        title: { en: "Thermal Contrast Recovery Suite", id: "Suite Pemulihan Termal Kontras" },
        modality: "recovery",
        instructorId: "inst-clara",
        instructorName: "Clara Santoso",
        durationMin: 45,
        room: { en: "Recovery Suite: Nordic Pods", id: "Ruang Pemulihan: Pod Nordic" },
        level: "all",
        levelLabel: { en: "All Levels", id: "Semua Level" },
        capacity: 4,
        spotType: "pod",
      },
      {
        startTime: "18:30",
        classSlug: "reformer-jump-cardio",
        title: { en: "Reformer Jump & Cardio", id: "Reformer Jump & Cardio" },
        modality: "reformer",
        instructorId: "inst-alya",
        instructorName: "Alya Mahendra",
        durationMin: 50,
        room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
        level: "intermediate",
        levelLabel: { en: "Intermediate", id: "Menengah" },
        capacity: 12,
        spotType: "bed",
      },
    ],
    [
      {
        startTime: "07:00",
        classSlug: "reformer-sculpt-burn",
        title: { en: "Reformer Sculpt & Burn", id: "Reformer Sculpt & Burn" },
        modality: "reformer",
        instructorId: "inst-alya",
        instructorName: "Alya Mahendra",
        durationMin: 50,
        room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
        level: "intermediate",
        levelLabel: { en: "Intermediate", id: "Menengah" },
        capacity: 12,
        spotType: "bed",
      },
      {
        startTime: "09:30",
        classSlug: "prenatal-postnatal-reformer",
        title: {
          en: "Prenatal & Postnatal Gentle Reformer",
          id: "Prenatal & Postnatal Gentle Reformer",
        },
        modality: "reformer",
        instructorId: "inst-sinta",
        instructorName: "Sinta Wijaya",
        durationMin: 50,
        room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
        level: "specialized",
        levelLabel: { en: "Prenatal / Specialized", id: "Prenatal / Khusus" },
        capacity: 12,
        spotType: "bed",
      },
      {
        startTime: "12:00",
        classSlug: "thermal-contrast-recovery",
        title: { en: "Thermal Contrast Recovery Suite", id: "Suite Pemulihan Termal Kontras" },
        modality: "recovery",
        instructorId: "inst-clara",
        instructorName: "Clara Santoso",
        durationMin: 45,
        room: { en: "Recovery Suite: Nordic Pods", id: "Ruang Pemulihan: Pod Nordic" },
        level: "all",
        levelLabel: { en: "All Levels", id: "Semua Level" },
        capacity: 4,
        spotType: "pod",
      },
      {
        startTime: "17:30",
        classSlug: "reformer-foundations",
        title: { en: "Reformer Foundations", id: "Reformer Foundations" },
        modality: "reformer",
        instructorId: "inst-sinta",
        instructorName: "Sinta Wijaya",
        durationMin: 50,
        room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
        level: "beginner",
        levelLabel: { en: "Beginner Friendly", id: "Ramah Pemula" },
        capacity: 12,
        spotType: "bed",
      },
      {
        startTime: "19:00",
        classSlug: "restorative-yin-sound",
        title: { en: "Restorative Yin & Sound Bath", id: "Restorative Yin & Sound Bath" },
        modality: "yoga",
        instructorId: "inst-dimas",
        instructorName: "Dimas Pratama",
        durationMin: 60,
        room: { en: "Studio B: Zen Yoga", id: "Studio B: Zen Yoga" },
        level: "beginner",
        levelLabel: { en: "Beginner Friendly", id: "Ramah Pemula" },
        capacity: 16,
        spotType: "mat",
      },
    ],
  ];

  const fillerNames = [
    { id: "mem-audrey", name: "Audrey Tanuwijaya", email: "audrey@example.id" },
    { id: "mem-kevin", name: "Kevin Hartono", email: "kevin@example.id" },
    { id: "mem-putri", name: "Putri Larasati", email: "putri@example.id" },
    { id: "mem-melissa", name: "Melissa Gunawan", email: "melissa@example.id" },
    { id: "mem-reza", name: "Reza Maheswara", email: "reza@example.id" },
    { id: "mem-clarissa", name: "Clarissa Wijono", email: "clarissa@example.id" },
    { id: "mem-guest-1", name: "Hana Setyawati", email: "hana@example.id" },
    { id: "mem-guest-2", name: "Bima Adriansyah", email: "bima@example.id" },
    { id: "mem-guest-3", name: "Tania Wibowo", email: "tania@example.id" },
    { id: "mem-guest-4", name: "Davin Kusnadi", email: "davin@example.id" },
    { id: "mem-guest-5", name: "Livia Halim", email: "livia@example.id" },
    { id: "mem-guest-6", name: "Gita Prameswari", email: "gita@example.id" },
  ];

  let bookingCounter = 100;

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const dateISO = addDaysISO(now, dayOffset);
    const templates = dayTemplates[dayOffset % 2];
    templates.forEach((tpl, idx) => {
      const sessionId = `ses-d${dayOffset}-${idx + 1}`;
      const bookedSpots: StudioSession["bookedSpots"] = {};

      // Make Day 0 evening Reformer Jump & Cardio (ses-d0-5) FULL (12/12) so Waitlist is immediately testable!
      // Also make Day 1 morning Reformer Sculpt (ses-d1-1) have open bed #5 and Nadia on bed #4!
      const isFullSession = dayOffset === 0 && idx === 4;

      if (isFullSession) {
        for (let spot = 1; spot <= tpl.capacity; spot++) {
          const person = fillerNames[(spot - 1) % fillerNames.length];
          const bId = `bkg-seed-${++bookingCounter}`;
          bookedSpots[String(spot)] = {
            bookingId: bId,
            memberId: person.id,
            memberName: person.name,
          };
          if (spot <= 6) {
            bookings.push({
              id: bId,
              sessionId,
              sessionTitle: tpl.title,
              modality: tpl.modality,
              date: dateISO,
              startTime: tpl.startTime,
              durationMin: tpl.durationMin,
              room: tpl.room,
              instructorName: tpl.instructorName,
              memberId: person.id,
              memberName: person.name,
              memberEmail: person.email,
              memberInjuryNotes: person.id === "mem-melissa" ? "Prenatal 2nd trimester" : undefined,
              spot,
              spotLabel: `Reformer #${spot}`,
              creditBucket: tpl.modality,
              creditCost: 1,
              status: "confirmed",
              createdAt: addDaysTimestamp(now, -2),
            });
          }
        }
      } else {
        // Fill realistic subset of spots while keeping Bed #5 open on Day 0 & Day 1 Reformer classes!
        const seedSpots =
          tpl.spotType === "bed"
            ? [1, 2, 3, 7, 8, 10]
            : tpl.spotType === "mat"
              ? [1, 2, 3, 4, 8, 9]
              : [2];

        seedSpots.forEach((spot, sIdx) => {
          const person = fillerNames[(sIdx + dayOffset + idx) % 6];
          const bId = `bkg-seed-${++bookingCounter}`;
          bookedSpots[String(spot)] = {
            bookingId: bId,
            memberId: person.id,
            memberName: person.name,
          };
          if (dayOffset <= 1) {
            bookings.push({
              id: bId,
              sessionId,
              sessionTitle: tpl.title,
              modality: tpl.modality,
              date: dateISO,
              startTime: tpl.startTime,
              durationMin: tpl.durationMin,
              room: tpl.room,
              instructorName: tpl.instructorName,
              memberId: person.id,
              memberName: person.name,
              memberEmail: person.email,
              memberInjuryNotes: person.id === "mem-melissa" ? "Prenatal 2nd trimester" : undefined,
              spot,
              spotLabel:
                tpl.spotType === "bed"
                  ? `Reformer #${spot}`
                  : tpl.spotType === "mat"
                    ? `Mat #${spot}`
                    : `Pod ${["A", "B", "C", "D"][spot - 1]}`,
              creditBucket: tpl.modality,
              creditCost: 1,
              status: "confirmed",
              createdAt: addDaysTimestamp(now, -1),
            });
          }
        });
      }

      const sessionObj: StudioSession = {
        id: sessionId,
        classSlug: tpl.classSlug,
        title: tpl.title,
        modality: tpl.modality,
        instructorId: tpl.instructorId,
        instructorName: tpl.instructorName,
        date: dateISO,
        startTime: tpl.startTime,
        durationMin: tpl.durationMin,
        room: tpl.room,
        level: tpl.level,
        levelLabel: tpl.levelLabel,
        capacity: tpl.capacity,
        spotType: tpl.spotType,
        bookedSpots,
        waitlist: isFullSession
          ? [
              {
                id: "wl-seed-nadia",
                sessionId,
                memberId: nadia.id,
                memberName: nadia.name,
                memberEmail: nadia.email,
                createdAt: addDaysTimestamp(now, -1),
              },
              {
                id: "wl-seed-raka",
                sessionId,
                memberId: raka.id,
                memberName: raka.name,
                memberEmail: raka.email,
                createdAt: addDaysTimestamp(now, -1),
              },
            ]
          : [],
        creditBucket: tpl.modality,
        creditCost: 1,
        status: "active",
      };

      sessions.push(sessionObj);
    });
  }

  // Assign Nadia's 3 pre-seeded upcoming bookings (> 30 hours away so 12h free cancel refund always works cleanly!):
  // 1) Day 2 08:30 Reformer Sculpt & Burn (ses-d2-2), Reformer #4
  // 2) Day 2 10:00 Slow Align Vinyasa (ses-d2-3), Mat #6
  // 3) Day 3 12:00 Thermal Contrast Recovery Suite (ses-d3-3), Pod A (spot 1)
  const nadiaRefSession = sessions.find((s) => s.id === "ses-d2-2");
  const nadiaYogaSession = sessions.find((s) => s.id === "ses-d2-3");
  const nadiaRecSession = sessions.find((s) => s.id === "ses-d3-3");
  // Assign Raka's 1 pre-seeded upcoming booking (> 30 hours away):
  // Day 2 06:30 Reformer Foundations (ses-d2-1), Reformer #9
  const rakaRefSession = sessions.find((s) => s.id === "ses-d2-1");

  if (nadiaRefSession) {
    const bId = "bkg-nadia-reformer";
    nadiaRefSession.bookedSpots["4"] = {
      bookingId: bId,
      memberId: nadia.id,
      memberName: nadia.name,
    };
    bookings.unshift({
      id: bId,
      sessionId: nadiaRefSession.id,
      sessionTitle: nadiaRefSession.title,
      modality: "reformer",
      date: day2ISO,
      startTime: nadiaRefSession.startTime,
      durationMin: nadiaRefSession.durationMin,
      room: nadiaRefSession.room,
      instructorName: nadiaRefSession.instructorName,
      memberId: nadia.id,
      memberName: nadia.name,
      memberEmail: nadia.email,
      memberInjuryNotes: nadia.injuryNotes,
      spot: 4,
      spotLabel: "Reformer #4",
      creditBucket: "reformer",
      creditCost: 1,
      usedUnlimited: false,
      status: "confirmed",
      createdAt: addDaysTimestamp(now, -2),
    });
  }

  if (nadiaYogaSession) {
    const bId = "bkg-nadia-yoga";
    nadiaYogaSession.bookedSpots["6"] = {
      bookingId: bId,
      memberId: nadia.id,
      memberName: nadia.name,
    };
    bookings.unshift({
      id: bId,
      sessionId: nadiaYogaSession.id,
      sessionTitle: nadiaYogaSession.title,
      modality: "yoga",
      date: day2ISO,
      startTime: nadiaYogaSession.startTime,
      durationMin: nadiaYogaSession.durationMin,
      room: nadiaYogaSession.room,
      instructorName: nadiaYogaSession.instructorName,
      memberId: nadia.id,
      memberName: nadia.name,
      memberEmail: nadia.email,
      memberInjuryNotes: nadia.injuryNotes,
      spot: 6,
      spotLabel: "Mat #6",
      creditBucket: "yoga",
      creditCost: 1,
      usedUnlimited: false,
      status: "confirmed",
      createdAt: addDaysTimestamp(now, -2),
    });
  }

  if (nadiaRecSession) {
    const bId = "bkg-nadia-recovery";
    nadiaRecSession.bookedSpots["1"] = {
      bookingId: bId,
      memberId: nadia.id,
      memberName: nadia.name,
    };
    bookings.unshift({
      id: bId,
      sessionId: nadiaRecSession.id,
      sessionTitle: nadiaRecSession.title,
      modality: "recovery",
      date: day3ISO,
      startTime: nadiaRecSession.startTime,
      durationMin: nadiaRecSession.durationMin,
      room: nadiaRecSession.room,
      instructorName: nadiaRecSession.instructorName,
      memberId: nadia.id,
      memberName: nadia.name,
      memberEmail: nadia.email,
      memberInjuryNotes: nadia.injuryNotes,
      spot: 1,
      spotLabel: "Pod A: Infrared + 8°C Plunge",
      creditBucket: "recovery",
      creditCost: 1,
      usedUnlimited: false,
      status: "confirmed",
      createdAt: addDaysTimestamp(now, -1),
    });
  }

  if (rakaRefSession) {
    const bId = "bkg-raka-reformer";
    rakaRefSession.bookedSpots["9"] = {
      bookingId: bId,
      memberId: raka.id,
      memberName: raka.name,
    };
    bookings.unshift({
      id: bId,
      sessionId: rakaRefSession.id,
      sessionTitle: rakaRefSession.title,
      modality: "reformer",
      date: day2ISO,
      startTime: rakaRefSession.startTime,
      durationMin: rakaRefSession.durationMin,
      room: rakaRefSession.room,
      instructorName: rakaRefSession.instructorName,
      memberId: raka.id,
      memberName: raka.name,
      memberEmail: raka.email,
      memberInjuryNotes: raka.injuryNotes,
      spot: 9,
      spotLabel: "Reformer #9",
      creditBucket: "reformer",
      creditCost: 1,
      usedUnlimited: false,
      status: "confirmed",
      createdAt: addDaysTimestamp(now, -1),
    });
  }
  void tomorrowISO;

  // Add one completed past booking for Nadia
  bookings.push({
    id: "bkg-nadia-past-1",
    sessionId: "ses-past-1",
    sessionTitle: { en: "Reformer Foundations", id: "Reformer Foundations" },
    modality: "reformer",
    date: addDaysISO(now, -3),
    startTime: "08:30",
    durationMin: 50,
    room: { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" },
    instructorName: "Sinta Wijaya",
    memberId: nadia.id,
    memberName: nadia.name,
    memberEmail: nadia.email,
    spot: 4,
    spotLabel: "Reformer #4",
    creditBucket: "reformer",
    creditCost: 1,
    status: "checked_in",
    createdAt: addDaysTimestamp(now, -6),
    checkedInAt: addDaysTimestamp(now, -3),
  });

  // Ledger entries (7 itemized for Nadia + 3 for Raka)
  const ledger: CreditLedgerEntry[] = [
    {
      id: "led-1",
      memberId: nadia.id,
      date: addDaysTimestamp(now, -18),
      type: "purchase",
      bucket: "reformer",
      delta: 10,
      balanceAfter: 10,
      description: {
        en: "10 Class Signature Pack Purchase (INVPL2026001)",
        id: "Pembelian Paket 10 Kelas Signature (INVPL2026001)",
      },
      expiresAt: addDaysTimestamp(now, 52),
    },
    {
      id: "led-2",
      memberId: nadia.id,
      date: addDaysTimestamp(now, -12),
      type: "purchase",
      bucket: "recovery",
      delta: 5,
      balanceAfter: 5,
      description: {
        en: "Signature Unlimited Monthly Recovery Credits (INVPL2026002)",
        id: "Kredit Pemulihan Bulanan Signature Unlimited (INVPL2026002)",
      },
      expiresAt: addDaysTimestamp(now, 38),
    },
    {
      id: "led-3",
      memberId: nadia.id,
      date: addDaysTimestamp(now, -9),
      type: "purchase",
      bucket: "yoga",
      delta: 5,
      balanceAfter: 5,
      description: {
        en: "Mindful Yoga Studio Credit Allocation",
        id: "Alokasi Kredit Yoga Mindful Studio",
      },
      expiresAt: addDaysTimestamp(now, 45),
    },
    {
      id: "led-4",
      memberId: nadia.id,
      date: addDaysTimestamp(now, -6),
      type: "booking",
      bucket: "reformer",
      delta: -1,
      balanceAfter: 9,
      description: {
        en: "Booked Reformer Foundations · Reformer #4",
        id: "Pesanan Reformer Foundations · Reformer #4",
      },
    },
    {
      id: "led-5",
      memberId: nadia.id,
      date: addDaysTimestamp(now, -2),
      type: "booking",
      bucket: "reformer",
      delta: -1,
      balanceAfter: 8,
      description: {
        en: "Booked Reformer Sculpt & Burn · Reformer #4",
        id: "Pesanan Reformer Sculpt & Burn · Reformer #4",
      },
    },
    {
      id: "led-6",
      memberId: nadia.id,
      date: addDaysTimestamp(now, -2),
      type: "booking",
      bucket: "yoga",
      delta: -1,
      balanceAfter: 4,
      description: {
        en: "Booked Restorative Yin & Sound Bath · Mat #6",
        id: "Pesanan Restorative Yin & Sound Bath · Matras #6",
      },
    },
    {
      id: "led-7",
      memberId: nadia.id,
      date: addDaysTimestamp(now, -1),
      type: "booking",
      bucket: "recovery",
      delta: -1,
      balanceAfter: 3,
      description: {
        en: "Booked Thermal Contrast Recovery · Pod A",
        id: "Pesanan Pemulihan Termal Kontras · Pod A",
      },
    },
    {
      id: "led-r1",
      memberId: raka.id,
      date: addDaysTimestamp(now, -15),
      type: "purchase",
      bucket: "reformer",
      delta: 5,
      balanceAfter: 5,
      description: {
        en: "5 Class Flow Pack Purchase (INVPL2026003)",
        id: "Pembelian Paket 5 Kelas Flow (INVPL2026003)",
      },
      expiresAt: addDaysTimestamp(now, 42),
    },
    {
      id: "led-r2",
      memberId: raka.id,
      date: addDaysTimestamp(now, -7),
      type: "booking",
      bucket: "reformer",
      delta: -2,
      balanceAfter: 3,
      description: {
        en: "Completed 2 Reformer Foundations Sessions",
        id: "Menyelesaikan 2 Sesi Reformer Foundations",
      },
    },
    {
      id: "led-r3",
      memberId: raka.id,
      date: addDaysTimestamp(now, -1),
      type: "booking",
      bucket: "reformer",
      delta: -1,
      balanceAfter: 2,
      description: {
        en: "Booked Reformer Foundations · Reformer #9",
        id: "Pesanan Reformer Foundations · Reformer #9",
      },
    },
  ];

  // Paid Xendit IDR Invoices
  const invoices: Invoice[] = [
    {
      id: "inv-1",
      externalId: "INVPL2026001",
      xenditInvoiceId: "xnd_seed_001",
      mode: "sandbox",
      memberId: nadia.id,
      memberName: nadia.name,
      memberEmail: nadia.email,
      planSlug: "signature-unlimited",
      planName: { en: "Signature Unlimited", id: "Signature Unlimited" },
      addOns: [],
      subtotalIDR: 3850000,
      discountIDR: 0,
      totalIDR: 3850000,
      paymentChannel: "BCA Virtual Account",
      status: "PAID",
      createdAt: addDaysTimestamp(now, -12),
      paidAt: addDaysTimestamp(now, -12),
    },
    {
      id: "inv-2",
      externalId: "INVPL2026002",
      xenditInvoiceId: "xnd_seed_002",
      mode: "sandbox",
      memberId: nadia.id,
      memberName: nadia.name,
      memberEmail: nadia.email,
      planSlug: "pack-10-signature",
      planName: { en: "10 Class Signature Pack", id: "Paket 10 Kelas Signature" },
      addOns: [
        {
          id: "addon-grip-socks",
          name: {
            en: "PilatesLab Organic Grip Socks",
            id: "Kaus Kaki Grip Organik PilatesLab",
          },
          priceIDR: 165000,
        },
      ],
      subtotalIDR: 3215000,
      discountIDR: 0,
      totalIDR: 3215000,
      paymentChannel: "QRIS",
      status: "PAID",
      createdAt: addDaysTimestamp(now, -18),
      paidAt: addDaysTimestamp(now, -18),
    },
    {
      id: "inv-3",
      externalId: "INVPL2026003",
      xenditInvoiceId: "xnd_seed_003",
      mode: "sandbox",
      memberId: raka.id,
      memberName: raka.name,
      memberEmail: raka.email,
      planSlug: "pack-5-flow",
      planName: { en: "5 Class Flow Pack", id: "Paket 5 Kelas Flow" },
      addOns: [],
      subtotalIDR: 1650000,
      discountIDR: 0,
      totalIDR: 1650000,
      paymentChannel: "GoPay",
      status: "PAID",
      createdAt: addDaysTimestamp(now, -15),
      paidAt: addDaysTimestamp(now, -15),
    },
    {
      id: "inv-4",
      externalId: "INVPL2026004",
      xenditInvoiceId: "xnd_seed_004",
      mode: "sandbox",
      memberId: "mem-kevin",
      memberName: "Kevin Hartono",
      memberEmail: "kevin@example.id",
      planSlug: "ritual-all-access",
      planName: { en: "Ritual All Access", id: "Ritual All Access" },
      addOns: [],
      subtotalIDR: 5250000,
      discountIDR: 0,
      totalIDR: 5250000,
      paymentChannel: "BCA Virtual Account",
      status: "PAID",
      createdAt: addDaysTimestamp(now, -5),
      paidAt: addDaysTimestamp(now, -5),
    },
    {
      id: "inv-5",
      externalId: "INVPL2026005",
      xenditInvoiceId: "xnd_seed_005",
      mode: "sandbox",
      memberId: "mem-audrey",
      memberName: "Audrey Tanuwijaya",
      memberEmail: "audrey@example.id",
      planSlug: "essential-flow",
      planName: { en: "Essential Flow", id: "Essential Flow" },
      addOns: [],
      subtotalIDR: 2250000,
      discountIDR: 0,
      totalIDR: 2250000,
      paymentChannel: "QRIS",
      status: "PAID",
      createdAt: addDaysTimestamp(now, -2),
      paidAt: addDaysTimestamp(now, -2),
    },
  ];

  const inquiries: Inquiry[] = [
    {
      id: "inq-1",
      name: "Michelle Sutanto",
      email: "michelle@bridalstudio.id",
      phone: "+62 811 9044 2211",
      category: "bridal",
      groupSize: "10",
      preferredDate: addDaysISO(now, 12),
      notes: "Bridal morning Reformer private buyout followed by matcha bar & recovery pods.",
      status: "new",
      createdAt: addDaysTimestamp(now, -1),
    },
    {
      id: "inq-2",
      name: "Hendri Susilo",
      email: "hendri@senopativentures.id",
      phone: "+62 812 7702 8899",
      category: "corporate",
      groupSize: "12",
      preferredDate: addDaysISO(now, 19),
      notes: "Executive leadership team morning mobility & cold plunge contrast session.",
      status: "contacted",
      createdAt: addDaysTimestamp(now, -3),
    },
  ];

  const activity: ActivityLogItem[] = [
    {
      id: "act-1",
      timestamp: addDaysTimestamp(now, -1),
      category: "booking",
      message: {
        en: "Nadia Kusuma reserved Reformer #4 for Reformer Sculpt & Burn",
        id: "Nadia Kusuma memesan Reformer #4 untuk Reformer Sculpt & Burn",
      },
    },
    {
      id: "act-2",
      timestamp: addDaysTimestamp(now, -1),
      category: "waitlist",
      message: {
        en: "Raka Pratama joined Waitlist (#2) for Reformer Jump & Cardio",
        id: "Raka Pratama bergabung Daftar Tunggu (#2) untuk Reformer Jump & Cardio",
      },
    },
    {
      id: "act-3",
      timestamp: addDaysTimestamp(now, -2),
      category: "payment",
      message: {
        en: "Audrey Tanuwijaya paid Rp 2.250.000 via QRIS (INVPL2026005)",
        id: "Audrey Tanuwijaya membayar Rp 2.250.000 via QRIS (INVPL2026005)",
      },
    },
    {
      id: "act-4",
      timestamp: addDaysTimestamp(now, -3),
      category: "booking",
      message: {
        en: "Today's 18:30 Reformer Jump & Cardio reached 12/12 full capacity",
        id: "Kelas 18:30 Reformer Jump & Cardio hari ini mencapai kapasitas penuh 12/12",
      },
    },
  ];

  // Keep todayISO referenced cleanly
  void todayISO;

  return {
    siteConfig: DEFAULT_SITE_CONFIG,
    instructors: DEFAULT_INSTRUCTORS,
    members,
    sessions,
    bookings,
    ledger,
    invoices,
    inquiries,
    activity,
  };
}
