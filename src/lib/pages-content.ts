import type { BiText } from "./types";

export interface StudioSpaceItem {
  id: string;
  name: BiText;
  capacityLabel: BiText;
  image: string;
  description: BiText;
  highlights: BiText[];
}

export const STUDIO_SPACES: StudioSpaceItem[] = [
  {
    id: "space-reformer",
    name: {
      en: "Studio A: Light Oak Reformer Sanctuary",
      id: "Studio A: Ruang Reformer Kayu Ek",
    },
    capacityLabel: { en: "Max 12 Reformer Beds", id: "Maks 12 Bed Reformer" },
    image: "/Homepage/Hero-section.jpg",
    description: {
      en: "Bathed in morning Senopati light through sheer linen curtains, Studio A features 12 custom light oak Reformers arranged across two calm aisles with arched limewash acoustic walls.",
      id: "Bermandikan cahaya pagi Senopati melalui tirai linen tipis, Studio A menghadirkan 12 Reformer kayu ek kustom di dua koridor tenang dengan dinding lengkung plaster akustik.",
    },
    highlights: [
      { en: "Custom light oak carriages with ultra quiet dual rails", id: "Carriage kayu ek kustom dengan rel ganda hening" },
      { en: "Spacious spacing for unobstructed posture alignment", id: "Jarak lega untuk arahan postur tanpa hambatan" },
      { en: "Full suite of sitting boxes, rings, toning balls & jumpboards", id: "Lengkap dengan sitting box, ring, bola toning & jumpboard" },
    ],
  },
  {
    id: "space-yoga",
    name: {
      en: "Studio B: Zen Yoga & Breathwork Hall",
      id: "Studio B: Ruang Yoga Zen & Pernapasan",
    },
    capacityLabel: { en: "16 Organic Mats", id: "16 Matras Organik" },
    image: "/images/modality-yoga.jpg",
    description: {
      en: "A serene pale oak sanctuary crafted for unhurried Vinyasa flows, restorative Yin holds, pranayama breathwork, and acoustic crystal singing bowl immersion.",
      id: "Ruang tenang berlantai kayu ek muda yang dirancang untuk aliran Vinyasa, relaksasi Yin mendalam, latihan napas pranayama, dan imersi suara mangkuk kristal.",
    },
    highlights: [
      { en: "Organic woven yoga mats, natural cork blocks & linen bolsters", id: "Matras yoga organik, blok gabus alami & guling linen" },
      { en: "Dimmable warm recessed lighting for evening Sound Baths", id: "Pencahayaan hangat redup untuk sesi Sound Bath malam" },
      { en: "Pure botanical aromatherapy diffusion & air purification", id: "Aromaterapi botanikal murni & pemurni udara ruangan" },
    ],
  },
  {
    id: "space-recovery",
    name: {
      en: "Nordic Japandi Thermal Recovery Suite",
      id: "Suite Pemulihan Termal Nordic Japandi",
    },
    capacityLabel: { en: "4 Private Contrast Pods", id: "4 Pod Kontras Privat" },
    image: "/images/modality-recovery.jpg",
    description: {
      en: "Four private architectural suites pairing aromatic cedar Full Spectrum Infrared Saunas with travertine Cold Plunge tubs maintained at 8°C and 10°C.",
      id: "Empat suite arsitektural privat yang memadukan Sauna Inframerah kayu cedar aromatik dengan bak Cold Plunge travertine bersuhu 8°C dan 10°C.",
    },
    highlights: [
      { en: "Continuous UV + ozone sanitation turning over 100% of water", id: "Sanitasi UV + ozon berkelanjutan menyaring 100% air" },
      { en: "Available as Solo Pods or Duo Private Contrast Suites", id: "Tersedia sebagai Pod Solo maupun Suite Kontras Duo Privat" },
      { en: "Private rainfall shower, eucalyptus towels & guided breath timer", id: "Pancuran privat, handuk eukaliptus & timer napas terpandu" },
    ],
  },
  {
    id: "space-lounge",
    name: {
      en: "Travertine Tea Lounge & Reception",
      id: "Lounge Teh Travertine & Resepsionis",
    },
    capacityLabel: { en: "Complimentary for All Members", id: "Gratis bagi Seluruh Member" },
    image: "/images/studio-lounge.jpg",
    description: {
      en: "Arrive early or linger after class at our sculpted travertine counter featuring ceremonial matcha, filtered electrolyte water, organic grip socks, and Dyson equipped dressing suites.",
      id: "Datang lebih awal atau bersantai setelah sesi di meja travertine kami yang menyajikan matcha seremonial, air elektrolit, kaus kaki grip organik, dan ruang ganti berfasilitas Dyson.",
    },
    highlights: [
      { en: "Ceremonial Uji matcha & warm herbal recovery infusions", id: "Matcha seremonial Uji & seduhan herbal pemulihan hangat" },
      { en: "Keypad lockers, botanical body care & Dyson hair dryers", id: "Loker berkode, perawatan botanikal & pengering rambut Dyson" },
      { en: "Complimentary valet & secure basement parking on Senopati", id: "Valet gratis & parkir basemen aman di kawasan Senopati" },
    ],
  },
];

export interface InstructorExtendedBio {
  experience: BiText;
  trainingHours: BiText;
  philosophy: BiText;
  signatureClasses: BiText[];
  focusAreas: BiText[];
  privateNote: BiText;
}

export const INSTRUCTOR_EXTENDED: Record<string, InstructorExtendedBio> = {
  "inst-sinta": {
    experience: { en: "9+ Years Teaching (Jakarta & Melbourne)", id: "9+ Tahun Mengajar (Jakarta & Melbourne)" },
    trainingHours: { en: "850+ Certified Clinical & STOTT Hours", id: "850+ Jam Sertifikasi Klinis & STOTT" },
    philosophy: {
      en: "True core strength never feels rushed. When you slow down the carriage return and pair breath with spinal alignment, every muscle fiber wakes up cleanly while protecting your joints for decades.",
      id: "Kekuatan otot inti sejati tidak pernah tergesa. Saat Anda memperlambat gerak carriage dan menyelaraskan napas dengan tulang belakang, setiap serat otot aktif penuh sembari menjaga sendi jangka panjang.",
    },
    signatureClasses: [
      { en: "Reformer Foundations (Beginner Friendly)", id: "Reformer Foundations (Ramah Pemula)" },
      { en: "Prenatal & Postnatal Gentle Reformer", id: "Prenatal & Postnatal Gentle Reformer" },
      { en: "Private 1:1 Postural & Rehab Assessment", id: "Asesmen Postur & Rehabilitasi Privat 1:1" },
    ],
    focusAreas: [
      { en: "Pelvic Floor & Diastasis Care", id: "Perawatan Dasar Panggul & Diastasis" },
      { en: "First Timer Spring Calibration", id: "Penyetelan Pegas bagi Pemula" },
      { en: "Spinal Articulation & Neck Relief", id: "Artikulasi Tulang Belakang & Leher" },
    ],
    privateNote: {
      en: "Available for bespoke Prenatal series and postural rehabilitation assessments.",
      id: "Tersedia untuk seri Prenatal khusus dan asesmen rehabilitasi postur.",
    },
  },
  "inst-alya": {
    experience: { en: "7+ Years Athletic Reformer Coaching", id: "7+ Tahun Pelatihan Reformer Atletik" },
    trainingHours: { en: "700+ Polestar Comprehensive Hours", id: "700+ Jam Polestar Komprehensif" },
    philosophy: {
      en: "Athletic Pilates should leave you energized, sculpted, and tall rather than depleted. Progressive tempo and crisp form cues build lean endurance you feel in every daily movement.",
      id: "Pilates atletik seharusnya membuat Anda bugar, kuat, dan tegak tanpa kelelahan berlebih. Tempo progresif dan arahan postur rapi membangun daya tahan ramping untuk aktivitas harian.",
    },
    signatureClasses: [
      { en: "Reformer Sculpt & Burn (Level 2 to 3)", id: "Reformer Sculpt & Burn (Level 2 hingga 3)" },
      { en: "Reformer Jump & Cardio (Plyometric)", id: "Reformer Jump & Cardio (Plyometrik)" },
      { en: "Athletic Glute & Oblique Conditioning", id: "Pengondisian Glute & Oblik Atletik" },
    ],
    focusAreas: [
      { en: "Low Impact Jumpboard Stamina", id: "Stamina Jumpboard Ramah Sendi" },
      { en: "Unilateral Balance & Glute Activation", id: "Keseimbangan Satu Sisi & Aktivasi Glute" },
      { en: "Sculpted Upper Body Endurance", id: "Daya Tahan Tubuh Bagian Atas" },
    ],
    privateNote: {
      en: "Ideal for runners, padel players, and movers chasing strong athletic conditioning.",
      id: "Ideal bagi pelari, pemain padel, dan peserta yang mengejar kebugaran atletik.",
    },
  },
  "inst-dimas": {
    experience: { en: "8+ Years Yoga & Breathwork (Ubud & Tokyo)", id: "8+ Tahun Yoga & Napas (Ubud & Tokyo)" },
    trainingHours: { en: "RYT 500 + 200h Sound & Fascia Training", id: "RYT 500 + 200 Jam Pelatihan Suara & Fasia" },
    philosophy: {
      en: "Urban life locks the hips, shoulders, and breath into permanent tension. Through conscious alignment, long fascial holds, and acoustic stillness, we guide your nervous system safely back to calm.",
      id: "Ritme kota mengunci pinggul, bahu, dan napas dalam ketegangan konstan. Melalui keselarasan gerak, tahanan fasia dalam, dan keheningan akustik, kita menuntun sistem saraf kembali tenang.",
    },
    signatureClasses: [
      { en: "Slow Align Vinyasa (All Levels)", id: "Slow Align Vinyasa (Semua Level)" },
      { en: "Restorative Yin & Crystal Sound Bath", id: "Restorative Yin & Crystal Sound Bath" },
      { en: "Pranayama Breathwork & Mobility Reset", id: "Pernapasan Pranayama & Reset Mobilitas" },
    ],
    focusAreas: [
      { en: "Hip & Thoracic Joint Longevity", id: "Kesehatan Sendi Pinggul & Punggung Atas" },
      { en: "Deep Parasympathetic Stress Reset", id: "Pemulihan Stres Sistem Saraf" },
      { en: "432Hz Crystal Singing Bowl Immersion", id: "Imersi Mangkuk Kristal 432Hz" },
    ],
    privateNote: {
      en: "Leads private bridal sound baths and executive corporate breathwork mornings.",
      id: "Memandu sesi sound bath bridal privat dan kelas pernapasan korporat.",
    },
  },
  "inst-clara": {
    experience: { en: "6+ Years Sports Physiotherapy & Thermal Recovery", id: "6+ Tahun Fisioterapi Olahraga & Termal" },
    trainingHours: { en: "B.Sc Physiotherapy · FRC Mobility Certified", id: "S.Ft Fisioterapi · Bersertifikat Mobilitas FRC" },
    philosophy: {
      en: "Recovery is where adaptation actually happens. Combining intentional Reformer mechanics with measured infrared heat and 8°C cold exposure restores tissue quality and mental resilience.",
      id: "Pemulihan adalah momen saat tubuh benar benar bertumbuh. Memadukan mekanika Reformer terukur dengan panas inframerah dan paparan dingin 8°C memulihkan jaringan serta ketahanan mental.",
    },
    signatureClasses: [
      { en: "Thermal Contrast Recovery Suite (45 min)", id: "Suite Pemulihan Termal Kontras (45 mnt)" },
      { en: "Private 1:1 Posture & Rehab Reformer", id: "Reformer Privat 1:1 Postur & Rehabilitasi" },
      { en: "Guided First Timer Cold Plunge Coaching", id: "Panduan Cold Plunge bagi Pemula" },
    ],
    focusAreas: [
      { en: "Sports Injury & Back Care Programming", id: "Program Pemulihan Cedera & Punggung" },
      { en: "Contrast Sauna & Cold Plunge Protocols", id: "Protokol Sauna & Cold Plunge Kontras" },
      { en: "Joint Mobility & Athletic Longevity", id: "Mobilitas Sendi & Kebugaran Jangka Panjang" },
    ],
    privateNote: {
      en: "Oversees all contrast therapy sanitation standards and 1:1 rehab intakes.",
      id: "Mengawasi seluruh standar sanitasi terapi kontras dan asesmen rehabilitasi 1:1.",
    },
  },
};

export type FaqCategoryId =
  | "all"
  | "first_visit"
  | "booking_policy"
  | "wallet_billing"
  | "recovery_safety";

export interface ExtendedFaqItem {
  id: string;
  category: Exclude<FaqCategoryId, "all">;
  question: BiText;
  answer: BiText;
}

export const EXTRA_FAQS: ExtendedFaqItem[] = [
  {
    id: "faq-ext-1",
    category: "first_visit",
    question: {
      en: "Why are grip socks mandatory for every Reformer class?",
      id: "Mengapa kaus kaki grip wajib digunakan di setiap kelas Reformer?",
    },
    answer: {
      en: "Grip socks prevent slipping during standing lunges, scooter work, and footbar pushes while keeping our oak carriages hygienic for every mover. Bring your own pair or pick up PilatesLab Organic Grip Socks at reception or checkout for Rp 165.000.",
      id: "Kaus kaki grip mencegah terpeleset saat latihan lunge berdiri dan dorongan footbar sekaligus menjaga kebersihan carriage kayu ek kami. Bawa milik Anda sendiri atau tambahkan PilatesLab Organic Grip Socks di resepsionis maupun checkout seharga Rp 165.000.",
    },
  },
  {
    id: "faq-ext-2",
    category: "first_visit",
    question: {
      en: "What if I arrive late for a Reformer or Yoga session?",
      id: "Bagaimana jika saya datang terlambat ke sesi Reformer atau Yoga?",
    },
    answer: {
      en: "For your safety and to keep the room serene, studio doors close 5 minutes after class begins so everyone completes the warm up and spring orientation. If you anticipate a delay, please message our WhatsApp concierge in advance.",
      id: "Demi keselamatan Anda dan ketenangan ruangan, pintu studio ditutup 5 menit setelah kelas dimulai agar seluruh peserta mengikuti pemanasan serta penyetelan pegas. Bila terkendala di jalan, hubungi concierge WhatsApp kami lebih awal.",
    },
  },
  {
    id: "faq-ext-3",
    category: "booking_policy",
    question: {
      en: "How does automatic Waitlist promotion work when a class is full?",
      id: "Bagaimana cara kerja promosi Daftar Tunggu Otomatis saat kelas penuh?",
    },
    answer: {
      en: "When a class shows Full on /schedule, tap Join Auto Waitlist to enter our FIFO queue. Whenever a booked member cancels, the #1 person in line is promoted automatically into the open Reformer bed and notified cleanly inside their Member Portal.",
      id: "Saat kelas bertanda Penuh di jadwal, ketuk Gabung Daftar Tunggu untuk masuk antrean FIFO. Begitu ada pembatalan, peserta urutan #1 langsung dipromosikan ke bed Reformer yang terbuka dan tampil di Portal Member.",
    },
  },
  {
    id: "faq-ext-4",
    category: "booking_policy",
    question: {
      en: "Can I book a class before buying a pack if I am a guest?",
      id: "Apakah tamu baru bisa memilih bed dulu sebelum membeli paket kelas?",
    },
    answer: {
      en: "Yes! Pick any open Reformer bed, Yoga mat, or Recovery pod on /schedule and tap Hold Spot & Choose Class Pack. We lock your exact spot for 15 minutes in Redis while you complete IDR checkout, then confirm that exact spot automatically.",
      id: "Ya! Pilih bed Reformer, matras Yoga, atau pod Pemulihan mana saja di halaman jadwal lalu ketuk Kunci Tempat & Pilih Paket Kelas. Sistem mengunci nomor tempat Anda selama 15 menit saat Anda menyelesaikan pembayaran IDR, lalu mengonfirmasinya otomatis.",
    },
  },
  {
    id: "faq-ext-5",
    category: "wallet_billing",
    question: {
      en: "Can I share my class pack credits with a friend or family member?",
      id: "Apakah kredit paket kelas dapat dibagikan ke kerabat atau keluarga?",
    },
    answer: {
      en: "Class packs are tied to your personal digital waiver and health notes, so credits are individual. However, Signature Unlimited, Ritual All Access, Essential Flow, and the 20 Class Studio Pack include complimentary Buddy Guest Passes you can generate inside /member.",
      id: "Paket kelas terhubung dengan surat pernyataan digital dan catatan kesehatan pribadi Anda sehingga kredit bersifat individual. Namun, Signature Unlimited, Ritual All Access, Essential Flow, serta Paket 20 Kelas menyertakan Tiket Tamu gratis yang dapat dibuat di portal member.",
    },
  },
  {
    id: "faq-ext-6",
    category: "recovery_safety",
    question: {
      en: "What should I bring for the Thermal Contrast Recovery Suite?",
      id: "Apa yang perlu saya bawa untuk sesi Suite Pemulihan Termal Kontras?",
    },
    answer: {
      en: "Simply bring comfortable swimwear for the Cedar Infrared Sauna and Cold Plunge. Everything else is ready inside your private pod: organic linen towels, chilled eucalyptus face towels, botanical shower amenities, Dyson hair dryers, and electrolyte tea.",
      id: "Cukup bawa pakaian renang yang nyaman untuk Sauna Inframerah Cedar dan Cold Plunge. Seluruh keperluan lain sudah tersedia di pod privat Anda: handuk linen organik, handuk wajah eukaliptus dingin, perlengkapan bilas botanikal, pengering Dyson, dan teh elektrolit.",
    },
  },
];

export function getFaqCategory(faqId: string): Exclude<FaqCategoryId, "all"> {
  switch (faqId) {
    case "faq-1":
    case "faq-10":
      return "first_visit";
    case "faq-2":
    case "faq-4":
    case "faq-9":
      return "booking_policy";
    case "faq-3":
    case "faq-5":
    case "faq-8":
      return "wallet_billing";
    case "faq-6":
    case "faq-7":
      return "recovery_safety";
    default:
      return "first_visit";
  }
}

