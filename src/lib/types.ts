export type Lang = "en" | "id";

export interface BiText {
  en: string;
  id: string;
}

export type Modality = "reformer" | "yoga" | "recovery" | "private";
export type CreditBucket = "reformer" | "yoga" | "recovery";
export type PlanCategory = "intro" | "membership" | "pack" | "recovery" | "private";

export interface PlanItem {
  slug: string;
  category: PlanCategory;
  name: BiText;
  tagline: BiText;
  badge?: BiText;
  priceIDR: number;
  compareAtIDR?: number;
  billingCycle: "once" | "monthly";
  validityDays: number;
  credits: {
    reformer: number;
    yoga: number;
    recovery: number;
    unlimitedClasses?: boolean;
  };
  perClassRateIDR?: number;
  bookingWindowDays: number;
  guestPassesPerPeriod: number;
  freezeAllowance: number;
  features: BiText[];
  highlight?: boolean;
}

export interface ClassCatalogItem {
  id: string;
  slug: string;
  name: BiText;
  modality: Modality;
  durationMin: number;
  level: "beginner" | "all" | "intermediate" | "specialized";
  levelLabel: BiText;
  intensity: number;
  creditBucket: CreditBucket;
  creditCost: number;
  creditLabel: BiText;
  image: string;
  summary: BiText;
  experienceBullets: BiText[];
  equipment: BiText[];
}

export interface Instructor {
  id: string;
  name: string;
  role: BiText;
  certifications: BiText;
  languages: string;
  bio: BiText;
  style: BiText;
  specialties: Modality[];
  avatarInitials: string;
  accentColor: string;
}

export interface SpotAssignment {
  bookingId: string;
  memberId: string;
  memberName: string;
}

export interface WaitlistEntry {
  id: string;
  sessionId: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  createdAt: string;
}

export interface StudioSession {
  id: string;
  classSlug: string;
  title: BiText;
  modality: CreditBucket;
  instructorId: string;
  instructorName: string;
  date: string;
  startTime: string;
  endTime?: string;
  durationMin: number;
  slotCount?: number;
  sessionIds?: string[];
  room: BiText;
  level: "beginner" | "all" | "intermediate" | "specialized";
  levelLabel: BiText;
  capacity: number;
  spotType: "bed" | "mat" | "pod";
  bookedSpots: Record<string, SpotAssignment>;
  waitlist: WaitlistEntry[];
  creditBucket: CreditBucket;
  creditCost: number;
  status: "active" | "cancelled";
}

export interface HeldSlotItem {
  sessionId: string;
  date: string;
  startTime: string;
  endTime: string;
  modality: CreditBucket;
  title: BiText;
  room: BiText;
  instructorName: string;
  spot: number;
  spotLabel: string;
  spotType: "bed" | "mat" | "pod";
  priceIDR: number;
}

export interface HeldBookingBlock {
  blockId: string;
  date: string;
  startTime: string;
  endTime: string;
  modality: CreditBucket;
  title: BiText;
  room: BiText;
  instructorName: string;
  spot: number;
  spotLabel: string;
  spotType: "bed" | "mat" | "pod";
  slotCount: number;
  sessionIds: string[];
  totalPriceIDR: number;
}

export interface SpotHold {
  holdId: string;
  sessionId: string;
  spot: number;
  spotLabel: string;
  items?: HeldSlotItem[];
  blocks?: HeldBookingBlock[];
  totalDropInIDR?: number;
  memberId?: string;
  planSlug?: string;
  expiresAt: string;
}

export interface WalletCreditLot {
  id: string;
  bucket: CreditBucket;
  remaining: number;
  initial: number;
  expiresAt: string;
  source: string;
}

export interface GuestPass {
  code: string;
  createdAt: string;
  status: "active" | "used";
}

export interface ConsistencyWeek {
  week: string;
  reformer: number;
  yoga: number;
  recovery: number;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: "member" | "admin";
  preferredLang: Lang;
  preferredBed: number;
  injuryNotes: string;
  membership: {
    planSlug: string;
    planName: BiText;
    status: "active" | "frozen" | "none";
    unlimitedClasses: boolean;
    renewsAt?: string;
    frozenUntil?: string;
    guestPassesRemaining: number;
    freezesRemaining: number;
  };
  wallet: {
    reformer: number;
    yoga: number;
    recovery: number;
    lots: WalletCreditLot[];
  };
  waiver: {
    signed: boolean;
    signatureName?: string;
    signedAt?: string;
    version: string;
  };
  guestPasses: GuestPass[];
  weeklyConsistency: ConsistencyWeek[];
  createdAt: string;
}

export type SafeMember = Omit<Member, "passwordHash">;

export interface Booking {
  id: string;
  sessionId: string;
  sessionTitle: BiText;
  modality: CreditBucket;
  date: string;
  startTime: string;
  endTime?: string;
  durationMin: number;
  slotCount?: number;
  sessionIds?: string[];
  room: BiText;
  instructorName: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  memberInjuryNotes?: string;
  spot: number;
  spotLabel: string;
  creditBucket: CreditBucket;
  creditCost: number;
  usedUnlimited?: boolean;
  status:
    | "confirmed"
    | "checked_in"
    | "no_show"
    | "cancelled_refunded"
    | "cancelled_late";
  createdAt: string;
  checkedInAt?: string;
  cancelledAt?: string;
}

export interface CreditLedgerEntry {
  id: string;
  memberId: string;
  date: string;
  type: "purchase" | "booking" | "refund" | "admin_adjustment" | "late_cancel";
  bucket: CreditBucket;
  delta: number;
  balanceAfter: number;
  description: BiText;
  expiresAt?: string;
}

export interface InvoiceAddOn {
  id: string;
  name: BiText;
  priceIDR: number;
}

export interface Invoice {
  id: string;
  externalId: string;
  xenditInvoiceId?: string;
  xenditInvoiceUrl?: string;
  mode: "xendit_live" | "sandbox";
  memberId: string;
  memberName: string;
  memberEmail: string;
  planSlug: string;
  planName: BiText;
  addOns: InvoiceAddOn[];
  promoCode?: string;
  subtotalIDR: number;
  discountIDR: number;
  totalIDR: number;
  paymentChannel: string;
  status: "PENDING" | "PAID" | "EXPIRED";
  holdId?: string;
  createdBookingId?: string;
  createdBookingIds?: string[];
  createdAt: string;
  paidAt?: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  category: "private" | "bridal" | "corporate";
  groupSize: string;
  preferredDate: string;
  notes: string;
  status: "new" | "contacted" | "booked";
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  category: "payment" | "booking" | "waitlist" | "cancel" | "member" | "admin";
  message: BiText;
}

export interface TestimonialItem {
  id: string;
  author: string;
  role: BiText;
  quote: BiText;
  rating: number;
  tag: BiText;
}

export interface FaqItem {
  id: string;
  question: BiText;
  answer: BiText;
}

export interface SiteConfig {
  announcement: BiText;
  heroEyebrow: BiText;
  heroHeadline: BiText;
  heroSubcopy: BiText;
  studioName: string;
  locationAddress: BiText;
  studioHours: BiText;
  whatsappNumber: string;
  cancellationCutoffHours: number;
  maxWaitlistSize: number;
  plans: PlanItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export interface AuthSession {
  token: string;
  userId: string;
  role: "member" | "admin";
  email: string;
  createdAt: string;
}

