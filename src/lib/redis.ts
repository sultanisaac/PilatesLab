import { Redis } from "@upstash/redis";
import {
  addOneHour,
  getMaxBookableISO,
  getSlotDropInPriceIDR,
  getTodayISO,
  groupSlotsIntoContiguousBlocks,
  parseISODate,
  type PickedSlotInput,
} from "./calendar";
import { getSpotLabel } from "./currency";
import { generateToken, hashPassword } from "./password";
import {
  buildDailyHourlySessions,
  buildSingleDynamicSession,
} from "./schedule-generator";
import { buildInitialSeedData } from "./seed";
import type {
  ActivityLogItem,
  AuthSession,
  BiText,
  Booking,
  CreditBucket,
  CreditLedgerEntry,
  HeldBookingBlock,
  HeldSlotItem,
  Inquiry,
  Instructor,
  Invoice,
  InvoiceAddOn,
  Member,
  PlanItem,
  SiteConfig,
  SpotHold,
  StudioSession,
  WaitlistEntry,
} from "./types";

// ============================================================================
// KV Storage Adapter: Upstash Redis (Production) + Memory Fallback (Local Dev)
// ============================================================================

interface KVAdapter {
  mode: "upstash" | "memory";
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, opts?: { ex?: number; nx?: boolean }): Promise<boolean>;
  del(key: string): Promise<void>;
  keys(pattern: string): Promise<string[]>;
}

interface MemoryEntry {
  value: string;
  expiresAt: number | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __pilateslabMemoryKV: Map<string, MemoryEntry> | undefined;
  // eslint-disable-next-line no-var
  var __pilateslabSeedPromise: Promise<void> | undefined;
}

function getMemoryMap(): Map<string, MemoryEntry> {
  if (!globalThis.__pilateslabMemoryKV) {
    globalThis.__pilateslabMemoryKV = new Map<string, MemoryEntry>();
  }
  return globalThis.__pilateslabMemoryKV;
}

function createMemoryAdapter(): KVAdapter {
  const store = getMemoryMap();

  const prune = (key: string) => {
    const entry = store.get(key);
    if (entry && entry.expiresAt !== null && Date.now() > entry.expiresAt) {
      store.delete(key);
      return null;
    }
    return entry || null;
  };

  return {
    mode: "memory",
    async get<T>(key: string): Promise<T | null> {
      const entry = prune(key);
      if (!entry) return null;
      try {
        return JSON.parse(entry.value) as T;
      } catch {
        return entry.value as unknown as T;
      }
    },
    async set(key: string, value: unknown, opts?: { ex?: number; nx?: boolean }): Promise<boolean> {
      if (opts?.nx) {
        const existing = prune(key);
        if (existing) return false;
      }
      const expiresAt = opts?.ex ? Date.now() + opts.ex * 1000 : null;
      store.set(key, { value: JSON.stringify(value), expiresAt });
      return true;
    },
    async del(key: string): Promise<void> {
      store.delete(key);
    },
    async keys(pattern: string): Promise<string[]> {
      const prefix = pattern.replace(/\*$/, "");
      const result: string[] = [];
      for (const k of Array.from(store.keys())) {
        if (prune(k) && k.startsWith(prefix)) {
          result.push(k);
        }
      }
      return result;
    },
  };
}

let cachedAdapter: KVAdapter | null = null;

export function getKV(): KVAdapter {
  if (cachedAdapter) return cachedAdapter;

  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();

  if (url && token) {
    const client = new Redis({ url, token });
    cachedAdapter = {
      mode: "upstash",
      async get<T>(key: string): Promise<T | null> {
        const val = await client.get<T>(key);
        return val ?? null;
      },
      async set(key: string, value: unknown, opts?: { ex?: number; nx?: boolean }): Promise<boolean> {
        if (opts?.nx && opts?.ex) {
          const res = await client.set(key, value, { nx: true, ex: opts.ex });
          return res === "OK";
        }
        if (opts?.nx) {
          const res = await client.set(key, value, { nx: true });
          return res === "OK";
        }
        if (opts?.ex) {
          const res = await client.set(key, value, { ex: opts.ex });
          return res === "OK";
        }
        const res = await client.set(key, value);
        return res === "OK";
      },
      async del(key: string): Promise<void> {
        await client.del(key);
      },
      async keys(pattern: string): Promise<string[]> {
        return await client.keys(pattern);
      },
    };
    return cachedAdapter;
  }

  cachedAdapter = createMemoryAdapter();
  return cachedAdapter;
}

export function getStorageMode(): "upstash" | "memory" {
  return getKV().mode;
}

// ============================================================================
// Namespaced Redis Keys
// ============================================================================

const KEYS = {
  seeded: "pilateslab:seeded",
  siteConfig: "pilateslab:site_config",
  instructors: "pilateslab:instructors",
  sessionIds: "pilateslab:sessions",
  session: (id: string) => `pilateslab:session:${id}`,
  hold: (holdId: string) => `pilateslab:hold:${holdId}`,
  heldSpot: (sessionId: string, spot: number) => `pilateslab:heldspot:${sessionId}:${spot}`,
  spotLock: (sessionId: string, spot: number) => `pilateslab:lock:session:${sessionId}:spot:${spot}`,
  memberIds: "pilateslab:members",
  member: (id: string) => `pilateslab:member:${id}`,
  memberEmail: (email: string) => `pilateslab:member_email:${email.trim().toLowerCase()}`,
  memberLedger: (id: string) => `pilateslab:member:${id}:ledger`,
  memberBookings: (id: string) => `pilateslab:member:${id}:bookings`,
  bookingIds: "pilateslab:bookings",
  booking: (id: string) => `pilateslab:booking:${id}`,
  invoiceIds: "pilateslab:invoices",
  invoice: (id: string) => `pilateslab:invoice:${id}`,
  invoiceExt: (externalId: string) => `pilateslab:invoice:ext:${externalId}`,
  inquiries: "pilateslab:inquiries",
  activity: "pilateslab:activity",
  authSession: (token: string) => `pilateslab:session:${token}`,
};

// ============================================================================
// Auto Seeder & Reset
// ============================================================================

export async function seedDatabase(): Promise<void> {
  const kv = getKV();
  const bundle = buildInitialSeedData();

  await kv.set(KEYS.siteConfig, bundle.siteConfig);
  await kv.set(KEYS.instructors, bundle.instructors);

  // Members
  const memberIds: string[] = [];
  for (const m of bundle.members) {
    memberIds.push(m.id);
    await kv.set(KEYS.member(m.id), m);
    await kv.set(KEYS.memberEmail(m.email), m.id);
    await kv.set(KEYS.memberLedger(m.id), []);
    await kv.set(KEYS.memberBookings(m.id), []);
  }
  await kv.set(KEYS.memberIds, memberIds);

  // Sessions
  const sessionIds: string[] = [];
  for (const s of bundle.sessions) {
    sessionIds.push(s.id);
    await kv.set(KEYS.session(s.id), s);
  }
  await kv.set(KEYS.sessionIds, sessionIds);

  // Bookings
  const bookingIds: string[] = [];
  const bookingsByMember = new Map<string, string[]>();
  for (const b of bundle.bookings) {
    bookingIds.push(b.id);
    await kv.set(KEYS.booking(b.id), b);
    const list = bookingsByMember.get(b.memberId) || [];
    list.push(b.id);
    bookingsByMember.set(b.memberId, list);
  }
  await kv.set(KEYS.bookingIds, bookingIds);
  for (const [mId, bIds] of Array.from(bookingsByMember.entries())) {
    await kv.set(KEYS.memberBookings(mId), bIds);
  }

  // Ledger grouped by member
  const ledgerByMember = new Map<string, CreditLedgerEntry[]>();
  for (const entry of bundle.ledger) {
    const list = ledgerByMember.get(entry.memberId) || [];
    list.push(entry);
    ledgerByMember.set(entry.memberId, list);
  }
  for (const [mId, entries] of Array.from(ledgerByMember.entries())) {
    entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    await kv.set(KEYS.memberLedger(mId), entries);
  }

  // Invoices
  const invoiceIds: string[] = [];
  for (const inv of bundle.invoices) {
    invoiceIds.push(inv.id);
    await kv.set(KEYS.invoice(inv.id), inv);
    await kv.set(KEYS.invoiceExt(inv.externalId), inv.id);
  }
  await kv.set(KEYS.invoiceIds, invoiceIds);

  await kv.set(KEYS.inquiries, bundle.inquiries);
  await kv.set(KEYS.activity, bundle.activity);
  await kv.set(KEYS.seeded, { version: 1, seededAt: new Date().toISOString() });
}

export async function ensureSeeded(): Promise<void> {
  const kv = getKV();
  const existing = await kv.get(KEYS.seeded);
  if (existing) return;

  if (!globalThis.__pilateslabSeedPromise) {
    globalThis.__pilateslabSeedPromise = seedDatabase().finally(() => {
      globalThis.__pilateslabSeedPromise = undefined;
    });
  }
  await globalThis.__pilateslabSeedPromise;
}

export async function resetAndReseed(): Promise<void> {
  const kv = getKV();
  const allKeys = await kv.keys("pilateslab:*");
  for (const key of allKeys) {
    if (!key.startsWith("pilateslab:session:auth_")) {
      await kv.del(key);
    }
  }
  await seedDatabase();
}

// ============================================================================
// Site Config & Instructors
// ============================================================================

export async function getSiteConfig(): Promise<SiteConfig> {
  await ensureSeeded();
  const cfg = await getKV().get<SiteConfig>(KEYS.siteConfig);
  if (!cfg) {
    await seedDatabase();
    return (await getKV().get<SiteConfig>(KEYS.siteConfig))!;
  }
  return cfg;
}

export async function saveSiteConfig(config: SiteConfig): Promise<SiteConfig> {
  await ensureSeeded();
  await getKV().set(KEYS.siteConfig, config);
  return config;
}

export async function getInstructors(): Promise<Instructor[]> {
  await ensureSeeded();
  return (await getKV().get<Instructor[]>(KEYS.instructors)) || [];
}

export async function saveInstructors(instructors: Instructor[]): Promise<Instructor[]> {
  await ensureSeeded();
  await getKV().set(KEYS.instructors, instructors);
  return instructors;
}

// ============================================================================
// Activity Feed
// ============================================================================

export async function getActivityLog(): Promise<ActivityLogItem[]> {
  await ensureSeeded();
  return (await getKV().get<ActivityLogItem[]>(KEYS.activity)) || [];
}

export async function pushActivity(
  category: ActivityLogItem["category"],
  message: BiText
): Promise<void> {
  const kv = getKV();
  const current = (await kv.get<ActivityLogItem[]>(KEYS.activity)) || [];
  const next: ActivityLogItem = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    category,
    message,
  };
  await kv.set(KEYS.activity, [next, ...current].slice(0, 50));
}

// ============================================================================
// Auth Sessions (7 day TTL)
// ============================================================================

export async function createAuthSession(
  userId: string,
  role: "member" | "admin",
  email: string
): Promise<AuthSession> {
  const token = `auth_${generateToken(24)}`;
  const session: AuthSession = {
    token,
    userId,
    role,
    email,
    createdAt: new Date().toISOString(),
  };
  await getKV().set(KEYS.authSession(token), session, { ex: 60 * 60 * 24 * 7 });
  return session;
}

export async function getAuthSession(token: string): Promise<AuthSession | null> {
  if (!token) return null;
  return await getKV().get<AuthSession>(KEYS.authSession(token));
}

export async function deleteAuthSession(token: string): Promise<void> {
  if (!token) return;
  await getKV().del(KEYS.authSession(token));
}

// ============================================================================
// Members & Credit Wallets
// ============================================================================

export async function getAllMembers(): Promise<Member[]> {
  await ensureSeeded();
  const kv = getKV();
  const ids = (await kv.get<string[]>(KEYS.memberIds)) || [];
  const members = await Promise.all(ids.map((id) => kv.get<Member>(KEYS.member(id))));
  return members.filter((m): m is Member => Boolean(m));
}

export async function getMemberById(id: string): Promise<Member | null> {
  await ensureSeeded();
  return await getKV().get<Member>(KEYS.member(id));
}

export async function getMemberByEmail(email: string): Promise<Member | null> {
  await ensureSeeded();
  const kv = getKV();
  const id = await kv.get<string>(KEYS.memberEmail(email));
  if (!id) return null;
  return await kv.get<Member>(KEYS.member(id));
}

export async function saveMember(member: Member): Promise<Member> {
  const kv = getKV();
  await kv.set(KEYS.member(member.id), member);
  await kv.set(KEYS.memberEmail(member.email), member.id);
  return member;
}

export async function createMember(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  injuryNotes?: string;
  preferredLang?: "en" | "id";
  waiverSignature?: string;
}): Promise<Member> {
  await ensureSeeded();
  const kv = getKV();
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await getMemberByEmail(normalizedEmail);
  if (existing) {
    throw new Error("An account with this email already exists.");
  }

  const nowISO = new Date().toISOString();
  const id = `mem-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const member: Member = {
    id,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim() || "+62 812 0000 0000",
    passwordHash: hashPassword(input.password),
    role: "member",
    preferredLang: input.preferredLang || "en",
    preferredBed: 4,
    injuryNotes: (input.injuryNotes || "").trim(),
    membership: {
      planSlug: "",
      planName: { en: "Pay As You Go", id: "Bayar per Paket" },
      status: "none",
      unlimitedClasses: false,
      guestPassesRemaining: 0,
      freezesRemaining: 0,
    },
    wallet: {
      reformer: 0,
      yoga: 0,
      recovery: 0,
      lots: [],
    },
    waiver: input.waiverSignature
      ? {
          signed: true,
          signatureName: input.waiverSignature.trim(),
          signedAt: nowISO,
          version: "PilatesLab Waiver v2.4 (2026)",
        }
      : {
          signed: false,
          version: "PilatesLab Waiver v2.4 (2026)",
        },
    guestPasses: [],
    weeklyConsistency: [
      { week: "W1", reformer: 0, yoga: 0, recovery: 0 },
      { week: "W2", reformer: 0, yoga: 0, recovery: 0 },
      { week: "W3", reformer: 0, yoga: 0, recovery: 0 },
      { week: "W4", reformer: 0, yoga: 0, recovery: 0 },
      { week: "W5", reformer: 0, yoga: 0, recovery: 0 },
      { week: "W6", reformer: 1, yoga: 0, recovery: 0 },
    ],
    createdAt: nowISO,
  };

  const ids = (await kv.get<string[]>(KEYS.memberIds)) || [];
  await kv.set(KEYS.memberIds, [id, ...ids]);
  await kv.set(KEYS.member(id), member);
  await kv.set(KEYS.memberEmail(normalizedEmail), id);
  await kv.set(KEYS.memberLedger(id), []);
  await kv.set(KEYS.memberBookings(id), []);

  await pushActivity("member", {
    en: `New member registered: ${member.name} (${member.email})`,
    id: `Member baru terdaftar: ${member.name} (${member.email})`,
  });

  return member;
}

export async function getMemberLedger(memberId: string): Promise<CreditLedgerEntry[]> {
  await ensureSeeded();
  return (await getKV().get<CreditLedgerEntry[]>(KEYS.memberLedger(memberId))) || [];
}

export async function appendLedgerEntry(entry: CreditLedgerEntry): Promise<void> {
  const kv = getKV();
  const current = (await kv.get<CreditLedgerEntry[]>(KEYS.memberLedger(entry.memberId))) || [];
  await kv.set(KEYS.memberLedger(entry.memberId), [entry, ...current].slice(0, 120));
}

export async function adjustMemberCredits(params: {
  memberId: string;
  bucket: CreditBucket;
  delta: number;
  type: CreditLedgerEntry["type"];
  description: BiText;
  expiresAt?: string;
  source?: string;
}): Promise<Member> {
  const member = await getMemberById(params.memberId);
  if (!member) throw new Error("Member not found");

  const nextVal = Math.max(0, member.wallet[params.bucket] + params.delta);
  member.wallet[params.bucket] = nextVal;

  if (params.delta > 0) {
    const expiry =
      params.expiresAt ||
      new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
    member.wallet.lots.push({
      id: `lot-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      bucket: params.bucket,
      remaining: params.delta,
      initial: params.delta,
      expiresAt: expiry,
      source: params.source || params.description.en,
    });
  } else if (params.delta < 0) {
    let toConsume = Math.abs(params.delta);
    const matchingLots = member.wallet.lots
      .filter((l) => l.bucket === params.bucket && l.remaining > 0)
      .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());

    for (const lot of matchingLots) {
      if (toConsume <= 0) break;
      const deduct = Math.min(lot.remaining, toConsume);
      lot.remaining -= deduct;
      toConsume -= deduct;
    }
    member.wallet.lots = member.wallet.lots.filter((l) => l.remaining > 0);
  }

  await saveMember(member);
  await appendLedgerEntry({
    id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    memberId: member.id,
    date: new Date().toISOString(),
    type: params.type,
    bucket: params.bucket,
    delta: params.delta,
    balanceAfter: nextVal,
    description: params.description,
    expiresAt: params.expiresAt,
  });

  return member;
}

// ============================================================================
// Timetable Sessions & Spot Holds
// ============================================================================

export async function getAllSessions(): Promise<StudioSession[]> {
  await ensureSeeded();
  const kv = getKV();
  const ids = (await kv.get<string[]>(KEYS.sessionIds)) || [];
  const list = await Promise.all(ids.map((id) => kv.get<StudioSession>(KEYS.session(id))));
  return list
    .filter((s): s is StudioSession => Boolean(s))
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
}

export async function getSessionById(sessionId: string): Promise<StudioSession | null> {
  await ensureSeeded();
  const stored = await getKV().get<StudioSession>(KEYS.session(sessionId));
  if (stored) return stored;
  return buildSingleDynamicSession(sessionId);
}

export async function saveSession(session: StudioSession): Promise<StudioSession> {
  const kv = getKV();
  await kv.set(KEYS.session(session.id), session);
  const ids = (await kv.get<string[]>(KEYS.sessionIds)) || [];
  if (!ids.includes(session.id)) {
    await kv.set(KEYS.sessionIds, [...ids, session.id]);
  }
  return session;
}

/**
 * Returns a complete 12-hourly-slot day schedule for ANY valid date from today through
 * +12 months ahead, preserving all persisted Redis bookings, waitlists, and Admin sessions.
 */
export async function getSessionsForDate(dateISO: string): Promise<StudioSession[]> {
  await ensureSeeded();
  if (!parseISODate(dateISO)) return [];

  const todayISO = getTodayISO();
  const maxISO = getMaxBookableISO(todayISO);
  const allPersisted = await getAllSessions();
  const persistedForDate = allPersisted.filter(
    (s) => s.date === dateISO && s.status === "active"
  );

  // If date is outside bookable range, only return persisted records if any
  if (dateISO < todayISO || dateISO > maxISO) {
    return persistedForDate;
  }

  const generated = buildDailyHourlySessions(dateISO);
  const byHour = new Map<string, StudioSession>();

  // First place deterministic hourly slots
  for (const g of generated) {
    byHour.set(g.startTime.slice(0, 2), g);
  }

  // Persisted Redis sessions take priority (preserve seeded/booked/waitlist/admin sessions!)
  const extraNonHourly: StudioSession[] = [];
  for (const p of persistedForDate) {
    const hourKey = p.startTime.slice(0, 2);
    if (p.startTime.endsWith(":00") && byHour.has(hourKey)) {
      byHour.set(hourKey, p);
    } else if (p.id.startsWith("ses-d")) {
      // Seeded sessions like 06:30, 08:30, 18:30: replace nearest matching hour so grid stays crisp 12-slot!
      if (byHour.has(hourKey)) {
        byHour.set(hourKey, p);
      } else {
        extraNonHourly.push(p);
      }
    } else {
      extraNonHourly.push(p);
    }
  }

  return [...Array.from(byHour.values()), ...extraNonHourly].sort((a, b) =>
    a.startTime.localeCompare(b.startTime)
  );
}

export async function getHeldSpotsForSession(
  sessionId: string,
  capacity: number
): Promise<number[]> {
  const kv = getKV();
  const spots: number[] = [];
  const checks = Array.from({ length: capacity }, (_, i) => i + 1);
  const results = await Promise.all(
    checks.map((sp) => kv.get<string>(KEYS.heldSpot(sessionId, sp)))
  );
  results.forEach((val, idx) => {
    if (val) spots.push(idx + 1);
  });
  return spots;
}

export async function createStudioSession(input: {
  title: BiText;
  classSlug: string;
  modality: CreditBucket;
  instructorId: string;
  instructorName: string;
  date: string;
  startTime: string;
  durationMin: number;
  room: BiText;
  level: StudioSession["level"];
  levelLabel: BiText;
  capacity: number;
}): Promise<StudioSession> {
  await ensureSeeded();
  const kv = getKV();
  const id = `ses-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`;
  const spotType: StudioSession["spotType"] =
    input.modality === "reformer" ? "bed" : input.modality === "yoga" ? "mat" : "pod";

  const session: StudioSession = {
    id,
    classSlug: input.classSlug,
    title: input.title,
    modality: input.modality,
    instructorId: input.instructorId,
    instructorName: input.instructorName,
    date: input.date,
    startTime: input.startTime,
    durationMin: input.durationMin,
    room: input.room,
    level: input.level,
    levelLabel: input.levelLabel,
    capacity: input.capacity,
    spotType,
    bookedSpots: {},
    waitlist: [],
    creditBucket: input.modality,
    creditCost: 1,
    status: "active",
  };

  const ids = (await kv.get<string[]>(KEYS.sessionIds)) || [];
  await kv.set(KEYS.sessionIds, [...ids, id]);
  await kv.set(KEYS.session(id), session);

  await pushActivity("admin", {
    en: `New class added to timetable: ${input.title.en} (${input.date} ${input.startTime})`,
    id: `Kelas baru ditambahkan ke jadwal: ${input.title.id} (${input.date} ${input.startTime})`,
  });

  return session;
}

export async function getSpotHold(holdId: string): Promise<SpotHold | null> {
  if (!holdId) return null;
  const hold = await getKV().get<SpotHold>(KEYS.hold(holdId));
  if (!hold) return null;
  if (new Date(hold.expiresAt).getTime() <= Date.now()) {
    await deleteSpotHold(holdId);
    return null;
  }
  return hold;
}

export async function createMultiSpotHold(params: {
  items: { sessionId: string; spot: number }[];
  memberId?: string;
  planSlug?: string;
}): Promise<SpotHold> {
  await ensureSeeded();
  const kv = getKV();

  // Deduplicate and deterministically sort to prevent lock deadlocks
  const uniqueMap = new Map<string, { sessionId: string; spot: number }>();
  for (const raw of params.items) {
    const key = `${raw.sessionId}::${raw.spot}`;
    uniqueMap.set(key, { sessionId: raw.sessionId, spot: Number(raw.spot) });
  }
  const sortedItems = Array.from(uniqueMap.values()).sort((a, b) =>
    `${a.sessionId}:${a.spot}`.localeCompare(`${b.sessionId}:${b.spot}`)
  );

  if (sortedItems.length === 0) {
    throw new Error("Please select at least one time slot to hold.");
  }

  const acquiredLocks: string[] = [];
  try {
    // 1. Acquire atomic SET NX lock on EVERY requested slot
    for (const req of sortedItems) {
      const lockKey = KEYS.spotLock(req.sessionId, req.spot);
      const ok = await kv.set(lockKey, "1", { nx: true, ex: 15 });
      if (!ok) {
        throw new Error(
          `Spot #${req.spot} is currently being reserved by another guest. Please pick another spot.`
        );
      }
      acquiredLocks.push(lockKey);
    }

    // 2. Validate every slot against live bookedSpots AND active heldSpot reservations
    const resolvedItems: HeldSlotItem[] = [];
    const pickedInputs: PickedSlotInput[] = [];

    for (const req of sortedItems) {
      const session = await getSessionById(req.sessionId);
      if (!session || session.status !== "active") {
        throw new Error(`Session ${req.sessionId} is no longer available.`);
      }
      if (req.spot < 1 || req.spot > session.capacity) {
        throw new Error(`Invalid spot number #${req.spot} for ${session.title.en}.`);
      }
      if (session.bookedSpots[String(req.spot)]) {
        throw new Error(
          `${getSpotLabel(session.spotType, req.spot, "en")} on ${session.date} at ${session.startTime} is already booked.`
        );
      }
      const existingHolder = await kv.get<string>(KEYS.heldSpot(req.sessionId, req.spot));
      if (existingHolder) {
        throw new Error(
          `${getSpotLabel(session.spotType, req.spot, "en")} on ${session.date} at ${session.startTime} is currently held by another guest.`
        );
      }

      const spotLabel = getSpotLabel(session.spotType, req.spot, "en");
      const priceIDR = getSlotDropInPriceIDR(session.modality);
      const endTime = addOneHour(session.startTime);

      resolvedItems.push({
        sessionId: session.id,
        date: session.date,
        startTime: session.startTime,
        endTime,
        modality: session.modality,
        title: session.title,
        room: session.room,
        instructorName: session.instructorName,
        spot: req.spot,
        spotLabel,
        spotType: session.spotType,
        priceIDR,
      });

      pickedInputs.push({
        sessionId: session.id,
        date: session.date,
        startTime: session.startTime,
        durationMin: session.durationMin,
        modality: session.modality,
        title: session.title,
        room: session.room,
        instructorName: session.instructorName,
        spot: req.spot,
        spotLabel,
        spotType: session.spotType,
        priceIDR,
      });
    }

    const contiguous = groupSlotsIntoContiguousBlocks(pickedInputs);
    const blocks: HeldBookingBlock[] = contiguous.map((b) => ({
      blockId: b.blockId,
      date: b.date,
      startTime: b.startTime,
      endTime: b.endTime,
      modality: b.modality,
      title: b.title,
      room: b.room,
      instructorName: b.instructorName,
      spot: b.spot,
      spotLabel: b.spotLabel,
      spotType: b.spotType,
      slotCount: b.slotCount,
      sessionIds: b.sessionIds,
      totalPriceIDR: b.totalPriceIDR,
    }));

    const totalDropInIDR = resolvedItems.reduce((sum, i) => sum + i.priceIDR, 0);
    const holdId = `hold_${generateToken(8)}`;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const first = resolvedItems[0];
    const hold: SpotHold = {
      holdId,
      sessionId: first.sessionId,
      spot: first.spot,
      spotLabel: first.spotLabel,
      items: resolvedItems,
      blocks,
      totalDropInIDR,
      memberId: params.memberId,
      planSlug: params.planSlug,
      expiresAt,
    };

    // 3. Persist heldSpot keys (15 min TTL) and hold record atomically
    for (const item of resolvedItems) {
      await kv.set(KEYS.heldSpot(item.sessionId, item.spot), holdId, { ex: 900 });
    }
    await kv.set(KEYS.hold(holdId), hold, { ex: 900 });

    return hold;
  } finally {
    await Promise.all(acquiredLocks.map((k) => kv.del(k)));
  }
}

export async function createSpotHold(params: {
  sessionId: string;
  spot: number;
  memberId?: string;
  planSlug?: string;
}): Promise<SpotHold> {
  return createMultiSpotHold({
    items: [{ sessionId: params.sessionId, spot: params.spot }],
    memberId: params.memberId,
    planSlug: params.planSlug,
  });
}

export async function deleteSpotHold(holdId: string): Promise<void> {
  const kv = getKV();
  const existing = await kv.get<SpotHold>(KEYS.hold(holdId));
  if (existing) {
    const items = existing.items || [{ sessionId: existing.sessionId, spot: existing.spot }];
    for (const item of items) {
      const owner = await kv.get<string>(KEYS.heldSpot(item.sessionId, item.spot));
      if (!owner || owner === holdId) {
        await kv.del(KEYS.heldSpot(item.sessionId, item.spot));
      }
    }
  }
  await kv.del(KEYS.hold(holdId));
}

// ============================================================================
// Bookings, 12 Hour Cancellation Engine & Auto Waitlist
// ============================================================================

export async function getAllBookings(): Promise<Booking[]> {
  await ensureSeeded();
  const kv = getKV();
  const ids = (await kv.get<string[]>(KEYS.bookingIds)) || [];
  const list = await Promise.all(ids.map((id) => kv.get<Booking>(KEYS.booking(id))));
  return list
    .filter((b): b is Booking => Boolean(b))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getBookingById(bookingId: string): Promise<Booking | null> {
  await ensureSeeded();
  return await getKV().get<Booking>(KEYS.booking(bookingId));
}

export async function getMemberBookings(memberId: string): Promise<Booking[]> {
  await ensureSeeded();
  const kv = getKV();
  const ids = (await kv.get<string[]>(KEYS.memberBookings(memberId))) || [];
  const list = await Promise.all(ids.map((id) => kv.get<Booking>(KEYS.booking(id))));
  return list
    .filter((b): b is Booking => Boolean(b))
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
}

export function canMemberBookBucket(
  member: Member,
  bucket: CreditBucket
): { eligible: boolean; useUnlimited: boolean; debitBucket: CreditBucket } {
  const hasActiveUnlimited =
    member.membership.unlimitedClasses && member.membership.status === "active";

  if (bucket === "reformer") {
    if (member.wallet.reformer >= 1) {
      return { eligible: true, useUnlimited: false, debitBucket: "reformer" };
    }
    if (hasActiveUnlimited) {
      return { eligible: true, useUnlimited: true, debitBucket: "reformer" };
    }
    return { eligible: false, useUnlimited: false, debitBucket: "reformer" };
  }

  if (bucket === "yoga") {
    if (member.wallet.yoga >= 1) {
      return { eligible: true, useUnlimited: false, debitBucket: "yoga" };
    }
    if (hasActiveUnlimited) {
      return { eligible: true, useUnlimited: true, debitBucket: "yoga" };
    }
    if (member.wallet.reformer >= 1) {
      return { eligible: true, useUnlimited: false, debitBucket: "reformer" };
    }
    return { eligible: false, useUnlimited: false, debitBucket: "yoga" };
  }

  // Recovery strictly requires recovery credits
  if (member.wallet.recovery >= 1) {
    return { eligible: true, useUnlimited: false, debitBucket: "recovery" };
  }
  return { eligible: false, useUnlimited: false, debitBucket: "recovery" };
}

export async function bookMultiSessionSpots(params: {
  memberId: string;
  items: { sessionId: string; spot: number }[];
  holdId?: string;
  bypassCreditCheck?: boolean;
}): Promise<{ bookings: Booking[]; member: Member; sessions: StudioSession[] }> {
  await ensureSeeded();
  const kv = getKV();

  const uniqueMap = new Map<string, { sessionId: string; spot: number }>();
  for (const raw of params.items) {
    uniqueMap.set(`${raw.sessionId}::${raw.spot}`, {
      sessionId: raw.sessionId,
      spot: Number(raw.spot),
    });
  }
  const sortedItems = Array.from(uniqueMap.values()).sort((a, b) =>
    `${a.sessionId}:${a.spot}`.localeCompare(`${b.sessionId}:${b.spot}`)
  );

  if (sortedItems.length === 0) {
    throw new Error("Please select at least one time slot to book.");
  }

  const acquiredLocks: string[] = [];
  try {
    // 1. Acquire atomic locks across ALL slots
    for (const req of sortedItems) {
      const lockKey = KEYS.spotLock(req.sessionId, req.spot);
      const ok = await kv.set(lockKey, "1", { nx: true, ex: 15 });
      if (!ok) {
        throw new Error("One of your selected spots is locked by another request. Please retry.");
      }
      acquiredLocks.push(lockKey);
    }

    const member = await getMemberById(params.memberId);
    if (!member) throw new Error("Member account not found.");

    // 2. Load & verify every requested session and spot
    const sessionMap = new Map<string, StudioSession>();
    const pickedInputs: PickedSlotInput[] = [];

    for (const req of sortedItems) {
      const session = sessionMap.get(req.sessionId) || (await getSessionById(req.sessionId));
      if (!session || session.status !== "active") {
        throw new Error("One of the selected sessions is no longer active.");
      }
      if (req.spot < 1 || req.spot > session.capacity) {
        throw new Error(`Invalid spot number #${req.spot}.`);
      }
      if (session.bookedSpots[String(req.spot)]) {
        throw new Error(
          `${getSpotLabel(session.spotType, req.spot, "en")} on ${session.date} at ${session.startTime} has already been booked.`
        );
      }
      const heldOwner = await kv.get<string>(KEYS.heldSpot(req.sessionId, req.spot));
      if (heldOwner && heldOwner !== params.holdId) {
        throw new Error(
          `${getSpotLabel(session.spotType, req.spot, "en")} on ${session.date} at ${session.startTime} is currently held by another guest.`
        );
      }
      const alreadyInSession = Object.values(session.bookedSpots).some(
        (a) => a.memberId === member.id
      );
      if (alreadyInSession) {
        throw new Error(`You already have a booking on ${session.date} at ${session.startTime}.`);
      }

      sessionMap.set(session.id, session);
      pickedInputs.push({
        sessionId: session.id,
        date: session.date,
        startTime: session.startTime,
        durationMin: session.durationMin,
        modality: session.modality,
        title: session.title,
        room: session.room,
        instructorName: session.instructorName,
        spot: req.spot,
        spotLabel: getSpotLabel(session.spotType, req.spot, "en"),
        spotType: session.spotType,
        priceIDR: getSlotDropInPriceIDR(session.modality),
      });
    }

    // 3. Group into contiguous blocks (1 booking per contiguous block so gap hours stay open!)
    const blocks = groupSlotsIntoContiguousBlocks(pickedInputs);

    // 4. Verify member has sufficient wallet credits for ALL blocks BEFORE mutating
    const simWallet = {
      reformer: member.wallet.reformer,
      yoga: member.wallet.yoga,
      recovery: member.wallet.recovery,
    };
    const activeUnlimited =
      member.membership.unlimitedClasses && member.membership.status === "active";

    const blockDebits: { debitBucket: CreditBucket; creditsNeeded: number; useUnlimited: boolean }[] = [];

    for (const block of blocks) {
      if (params.bypassCreditCheck) {
        blockDebits.push({
          debitBucket: block.modality,
          creditsNeeded: 0,
          useUnlimited: false,
        });
        continue;
      }

      if (block.modality === "recovery") {
        if (simWallet.recovery < block.slotCount) {
          throw new Error("Insufficient Thermal Recovery credits in your wallet for all selected slots.");
        }
        simWallet.recovery -= block.slotCount;
        blockDebits.push({
          debitBucket: "recovery",
          creditsNeeded: block.slotCount,
          useUnlimited: false,
        });
      } else if (block.modality === "reformer") {
        if (simWallet.reformer >= block.slotCount) {
          simWallet.reformer -= block.slotCount;
          blockDebits.push({
            debitBucket: "reformer",
            creditsNeeded: block.slotCount,
            useUnlimited: false,
          });
        } else if (activeUnlimited) {
          blockDebits.push({
            debitBucket: "reformer",
            creditsNeeded: 0,
            useUnlimited: true,
          });
        } else {
          throw new Error("Insufficient Reformer credits in your wallet for all selected slots.");
        }
      } else {
        // Yoga: prefers yoga bucket, falls back to unlimited or flexible reformer bucket
        if (simWallet.yoga >= block.slotCount) {
          simWallet.yoga -= block.slotCount;
          blockDebits.push({
            debitBucket: "yoga",
            creditsNeeded: block.slotCount,
            useUnlimited: false,
          });
        } else if (activeUnlimited) {
          blockDebits.push({
            debitBucket: "yoga",
            creditsNeeded: 0,
            useUnlimited: true,
          });
        } else if (simWallet.reformer >= block.slotCount) {
          simWallet.reformer -= block.slotCount;
          blockDebits.push({
            debitBucket: "reformer",
            creditsNeeded: block.slotCount,
            useUnlimited: false,
          });
        } else {
          throw new Error("Insufficient Yoga / Flexible credits in your wallet for all selected slots.");
        }
      }
    }

    // 5. Commit ONE booking per contiguous block + mark ONLY picked sessions occupied
    let updatedMember = member;
    const createdBookings: Booking[] = [];
    const allBookingIds = (await kv.get<string[]>(KEYS.bookingIds)) || [];
    const memberBookingIds = (await kv.get<string[]>(KEYS.memberBookings(member.id))) || [];

    for (let idx = 0; idx < blocks.length; idx++) {
      const block = blocks[idx];
      const debit = blockDebits[idx];
      const bookingId = `bkg-${Date.now().toString(36)}${idx}${Math.random().toString(36).slice(2, 5)}`;

      const booking: Booking = {
        id: bookingId,
        sessionId: block.sessionIds[0],
        sessionIds: block.sessionIds,
        sessionTitle: block.title,
        modality: block.modality,
        date: block.date,
        startTime: block.startTime,
        endTime: block.endTime,
        durationMin: block.slots.reduce((sum, s) => sum + s.durationMin, 0),
        slotCount: block.slotCount,
        room: block.room,
        instructorName: block.instructorName,
        memberId: member.id,
        memberName: member.name,
        memberEmail: member.email,
        memberInjuryNotes: member.injuryNotes || undefined,
        spot: block.spot,
        spotLabel: block.spotLabel,
        creditBucket: debit.debitBucket,
        creditCost: debit.creditsNeeded,
        usedUnlimited: debit.useUnlimited,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      };

      if (debit.creditsNeeded > 0) {
        updatedMember = await adjustMemberCredits({
          memberId: member.id,
          bucket: debit.debitBucket,
          delta: -debit.creditsNeeded,
          type: "booking",
          description: {
            en: `Booked ${block.title.en} (${block.startTime} to ${block.endTime}) · ${block.spotLabel}`,
            id: `Pesanan ${block.title.id} (${block.startTime} hingga ${block.endTime}) · ${block.spotLabel}`,
          },
        });
      }

      if (updatedMember.weeklyConsistency.length > 0) {
        const lastWeek =
          updatedMember.weeklyConsistency[updatedMember.weeklyConsistency.length - 1];
        lastWeek[block.modality] = (lastWeek[block.modality] || 0) + block.slotCount;
      }

      // Mark ONLY the sessions inside this contiguous block as booked
      for (const sId of block.sessionIds) {
        const ses = sessionMap.get(sId)!;
        ses.waitlist = ses.waitlist.filter((w) => w.memberId !== member.id);
        ses.bookedSpots[String(block.spot)] = {
          bookingId: booking.id,
          memberId: member.id,
          memberName: member.name,
        };
        await saveSession(ses);
      }

      await kv.set(KEYS.booking(booking.id), booking);
      allBookingIds.unshift(booking.id);
      memberBookingIds.unshift(booking.id);
      createdBookings.push(booking);

      await pushActivity("booking", {
        en: `${member.name} booked ${block.spotLabel} for ${block.title.en} (${block.date} ${block.startTime} to ${block.endTime})`,
        id: `${member.name} memesan ${block.spotLabel} untuk ${block.title.id} (${block.date} ${block.startTime} hingga ${block.endTime})`,
      });
    }

    await saveMember(updatedMember);
    await kv.set(KEYS.bookingIds, allBookingIds);
    await kv.set(KEYS.memberBookings(member.id), memberBookingIds);

    if (params.holdId) {
      await deleteSpotHold(params.holdId);
    }

    return {
      bookings: createdBookings,
      member: updatedMember,
      sessions: Array.from(sessionMap.values()),
    };
  } finally {
    await Promise.all(acquiredLocks.map((k) => kv.del(k)));
  }
}

export async function bookSessionSpot(params: {
  memberId: string;
  sessionId: string;
  spot: number;
  holdId?: string;
  bypassCreditCheck?: boolean;
}): Promise<{ booking: Booking; member: Member; session: StudioSession }> {
  const res = await bookMultiSessionSpots({
    memberId: params.memberId,
    items: [{ sessionId: params.sessionId, spot: params.spot }],
    holdId: params.holdId,
    bypassCreditCheck: params.bypassCreditCheck,
  });
  return {
    booking: res.bookings[0],
    member: res.member,
    session: res.sessions[0],
  };
}

export function getHoursUntilSession(dateStr: string, startTime: string): number {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = startTime.split(":").map(Number);
  const target = new Date(year, (month || 1) - 1, day || 1, hour || 0, minute || 0, 0);
  return (target.getTime() - Date.now()) / (1000 * 60 * 60);
}

export async function cancelBookingAndProcessWaitlist(params: {
  bookingId: string;
  forceRefund?: boolean;
}): Promise<{
  booking: Booking;
  refunded: boolean;
  promotedMemberName?: string;
}> {
  await ensureSeeded();
  const kv = getKV();
  const booking = await getBookingById(params.bookingId);
  if (!booking) throw new Error("Booking not found.");
  if (booking.status === "cancelled_refunded" || booking.status === "cancelled_late") {
    return { booking, refunded: booking.status === "cancelled_refunded" };
  }

  const siteConfig = await getSiteConfig();
  const hoursUntil = getHoursUntilSession(booking.date, booking.startTime);
  const isRefundable = Boolean(params.forceRefund) || hoursUntil >= siteConfig.cancellationCutoffHours;

  booking.status = isRefundable ? "cancelled_refunded" : "cancelled_late";
  booking.cancelledAt = new Date().toISOString();
  await kv.set(KEYS.booking(booking.id), booking);

  // Process credit refund or late cancel log
  if (isRefundable && !booking.usedUnlimited && booking.creditCost > 0) {
    await adjustMemberCredits({
      memberId: booking.memberId,
      bucket: booking.creditBucket,
      delta: booking.creditCost,
      type: "refund",
      description: {
        en: `12 Hour Free Cancel Refund · ${booking.sessionTitle.en} (${booking.spotLabel})`,
        id: `Pengembalian Batal 12 Jam · ${booking.sessionTitle.id} (${booking.spotLabel})`,
      },
      source: "Cancellation Auto Refund",
    });
  } else if (!isRefundable) {
    const member = await getMemberById(booking.memberId);
    if (member) {
      await appendLedgerEntry({
        id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        memberId: member.id,
        date: new Date().toISOString(),
        type: "late_cancel",
        bucket: booking.creditBucket,
        delta: 0,
        balanceAfter: member.wallet[booking.creditBucket],
        description: {
          en: `Late Cancellation (<12h) · ${booking.sessionTitle.en} (${booking.spotLabel})`,
          id: `Pembatalan Mendadak (<12 jam) · ${booking.sessionTitle.id} (${booking.spotLabel})`,
        },
      });
    }
  }

  await pushActivity("cancel", {
    en: `${booking.memberName} cancelled ${booking.spotLabel} (${isRefundable ? "Credit refunded" : "Late cancel"})`,
    id: `${booking.memberName} membatalkan ${booking.spotLabel} (${isRefundable ? "Kredit kembali" : "Batal mendadak"})`,
  });

  // Release spot across ALL sessions in this contiguous block & auto-promote #1 waitlist
  let promotedMemberName: string | undefined;
  const targetSessionIds =
    booking.sessionIds && booking.sessionIds.length > 0
      ? booking.sessionIds
      : [booking.sessionId];

  for (const sId of targetSessionIds) {
    const session = await getSessionById(sId);
    if (!session) continue;
    delete session.bookedSpots[String(booking.spot)];
    await saveSession(session);

    if (session.status === "active" && session.waitlist.length > 0) {
      const nextInLine = session.waitlist[0];
      try {
        await bookSessionSpot({
          memberId: nextInLine.memberId,
          sessionId: session.id,
          spot: booking.spot,
          bypassCreditCheck: false,
        });
        promotedMemberName = nextInLine.memberName;
        await pushActivity("waitlist", {
          en: `Auto promoted ${nextInLine.memberName} from Waitlist to ${booking.spotLabel}`,
          id: `Promosi otomatis ${nextInLine.memberName} dari Daftar Tunggu ke ${booking.spotLabel}`,
        });
      } catch {
        // If #1 lacks credits, keep spot open
      }
    }
  }

  return { booking, refunded: isRefundable, promotedMemberName };
}

export async function joinSessionWaitlist(
  sessionId: string,
  memberId: string
): Promise<{ entry: WaitlistEntry; position: number }> {
  await ensureSeeded();
  const [session, member, config] = await Promise.all([
    getSessionById(sessionId),
    getMemberById(memberId),
    getSiteConfig(),
  ]);
  if (!session || session.status !== "active") {
    throw new Error("Session not found.");
  }
  if (!member) {
    throw new Error("Please sign in to join the Waitlist.");
  }

  const alreadyBooked = Object.values(session.bookedSpots).some((b) => b.memberId === member.id);
  if (alreadyBooked) {
    throw new Error("You are already booked into this session.");
  }

  const existingIdx = session.waitlist.findIndex((w) => w.memberId === member.id);
  if (existingIdx >= 0) {
    return { entry: session.waitlist[existingIdx], position: existingIdx + 1 };
  }

  if (session.waitlist.length >= config.maxWaitlistSize) {
    throw new Error("Waitlist is currently full for this session.");
  }

  const entry: WaitlistEntry = {
    id: `wl-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`,
    sessionId: session.id,
    memberId: member.id,
    memberName: member.name,
    memberEmail: member.email,
    createdAt: new Date().toISOString(),
  };

  session.waitlist.push(entry);
  await saveSession(session);

  await pushActivity("waitlist", {
    en: `${member.name} joined Waitlist (#${session.waitlist.length}) for ${session.title.en}`,
    id: `${member.name} bergabung Daftar Tunggu (#${session.waitlist.length}) untuk ${session.title.id}`,
  });

  return { entry, position: session.waitlist.length };
}

export async function promoteWaitlistEntry(
  waitlistId: string
): Promise<{ booking: Booking; session: StudioSession }> {
  await ensureSeeded();
  const sessions = await getAllSessions();
  const session = sessions.find((s) => s.waitlist.some((w) => w.id === waitlistId));
  if (!session) throw new Error("Waitlist entry not found.");

  const entry = session.waitlist.find((w) => w.id === waitlistId)!;
  let openSpot: number | null = null;
  for (let i = 1; i <= session.capacity; i++) {
    if (!session.bookedSpots[String(i)]) {
      openSpot = i;
      break;
    }
  }

  // If class is full at front desk, allow front desk override by increasing capacity by 1 or notify
  if (openSpot === null) {
    // Allow front desk VIP squeeze spot or tell admin
    session.capacity += 1;
    openSpot = session.capacity;
    await saveSession(session);
  }

  const result = await bookSessionSpot({
    memberId: entry.memberId,
    sessionId: session.id,
    spot: openSpot,
    bypassCreditCheck: true,
  });

  await pushActivity("admin", {
    en: `Front desk promoted ${entry.memberName} into ${result.booking.spotLabel} (${session.title.en})`,
    id: `Meja depan mempromosikan ${entry.memberName} ke ${result.booking.spotLabel} (${session.title.id})`,
  });

  return { booking: result.booking, session: result.session };
}

export async function updateBookingAttendance(
  bookingId: string,
  action: "check_in" | "no_show" | "cancel_refund"
): Promise<Booking> {
  await ensureSeeded();
  if (action === "cancel_refund") {
    const res = await cancelBookingAndProcessWaitlist({ bookingId, forceRefund: true });
    return res.booking;
  }

  const booking = await getBookingById(bookingId);
  if (!booking) throw new Error("Booking not found.");

  if (action === "check_in") {
    booking.status = "checked_in";
    booking.checkedInAt = new Date().toISOString();
    await pushActivity("admin", {
      en: `Checked in ${booking.memberName} at ${booking.spotLabel} (${booking.sessionTitle.en})`,
      id: `Check In ${booking.memberName} di ${booking.spotLabel} (${booking.sessionTitle.id})`,
    });
  } else {
    booking.status = "no_show";
    await pushActivity("admin", {
      en: `Marked ${booking.memberName} as No Show for ${booking.sessionTitle.en}`,
      id: `Menandai ${booking.memberName} Tidak Hadir untuk ${booking.sessionTitle.id}`,
    });
  }

  await getKV().set(KEYS.booking(booking.id), booking);
  return booking;
}

export async function cancelEntireSession(sessionId: string): Promise<{ refundedCount: number }> {
  await ensureSeeded();
  const session = await getSessionById(sessionId);
  if (!session) throw new Error("Session not found.");

  session.status = "cancelled";
  const bookingIds = Object.values(session.bookedSpots).map((s) => s.bookingId);
  session.bookedSpots = {};
  session.waitlist = [];
  await saveSession(session);

  let refundedCount = 0;
  for (const bId of bookingIds) {
    const b = await getBookingById(bId);
    if (b && b.status === "confirmed") {
      await cancelBookingAndProcessWaitlist({ bookingId: bId, forceRefund: true });
      refundedCount += 1;
    }
  }

  await pushActivity("admin", {
    en: `Cancelled session ${session.title.en} (${session.date} ${session.startTime}) and refunded ${refundedCount} bookings`,
    id: `Membatalkan sesi ${session.title.id} (${session.date} ${session.startTime}) dan mengembalikan ${refundedCount} pesanan`,
  });

  return { refundedCount };
}

// ============================================================================
// Xendit IDR Invoices & Wallet Provisioning
// ============================================================================

export async function getAllInvoices(): Promise<Invoice[]> {
  await ensureSeeded();
  const kv = getKV();
  const ids = (await kv.get<string[]>(KEYS.invoiceIds)) || [];
  const list = await Promise.all(ids.map((id) => kv.get<Invoice>(KEYS.invoice(id))));
  return list
    .filter((i): i is Invoice => Boolean(i))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  await ensureSeeded();
  return await getKV().get<Invoice>(KEYS.invoice(id));
}

export async function getInvoiceByExternalId(externalId: string): Promise<Invoice | null> {
  await ensureSeeded();
  const kv = getKV();
  const id = await kv.get<string>(KEYS.invoiceExt(externalId));
  if (!id) return null;
  return await kv.get<Invoice>(KEYS.invoice(id));
}

export async function getMemberInvoices(memberId: string): Promise<Invoice[]> {
  const all = await getAllInvoices();
  return all.filter((i) => i.memberId === memberId);
}

export async function createInvoiceRecord(input: {
  externalId: string;
  xenditInvoiceId?: string;
  xenditInvoiceUrl?: string;
  mode: "xendit_live" | "sandbox";
  member: Member;
  plan: PlanItem;
  addOns: InvoiceAddOn[];
  promoCode?: string;
  subtotalIDR: number;
  discountIDR: number;
  totalIDR: number;
  paymentChannel: string;
  holdId?: string;
}): Promise<Invoice> {
  await ensureSeeded();
  const kv = getKV();
  const id = `inv-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`;
  const invoice: Invoice = {
    id,
    externalId: input.externalId,
    xenditInvoiceId: input.xenditInvoiceId,
    xenditInvoiceUrl: input.xenditInvoiceUrl,
    mode: input.mode,
    memberId: input.member.id,
    memberName: input.member.name,
    memberEmail: input.member.email,
    planSlug: input.plan.slug,
    planName: input.plan.name,
    addOns: input.addOns,
    promoCode: input.promoCode || undefined,
    subtotalIDR: input.subtotalIDR,
    discountIDR: input.discountIDR,
    totalIDR: input.totalIDR,
    paymentChannel: input.paymentChannel,
    status: "PENDING",
    holdId: input.holdId,
    createdAt: new Date().toISOString(),
  };

  const ids = (await kv.get<string[]>(KEYS.invoiceIds)) || [];
  await kv.set(KEYS.invoiceIds, [id, ...ids]);
  await kv.set(KEYS.invoice(id), invoice);
  await kv.set(KEYS.invoiceExt(invoice.externalId), id);
  return invoice;
}

export async function markInvoicePaidAndProvision(
  externalId: string,
  paymentChannel?: string
): Promise<{
  invoice: Invoice;
  member: Member;
  createdBooking?: Booking;
  createdBookings?: Booking[];
  depositedSummary: { reformer: number; yoga: number; recovery: number };
}> {
  await ensureSeeded();
  const kv = getKV();
  const invoice = await getInvoiceByExternalId(externalId);
  if (!invoice) {
    throw new Error("Invoice not found.");
  }

  let member = await getMemberById(invoice.memberId);
  if (!member) {
    throw new Error("Member associated with invoice not found.");
  }

  const config = await getSiteConfig();
  const plan = config.plans.find((p) => p.slug === invoice.planSlug);

  // Idempotent return if already PAID
  if (invoice.status === "PAID") {
    const existingIds =
      invoice.createdBookingIds && invoice.createdBookingIds.length > 0
        ? invoice.createdBookingIds
        : invoice.createdBookingId
          ? [invoice.createdBookingId]
          : [];
    const loadedBookings = (
      await Promise.all(existingIds.map((bId) => getBookingById(bId)))
    ).filter((b): b is Booking => Boolean(b));
    return {
      invoice,
      member,
      createdBooking: loadedBookings[0],
      createdBookings: loadedBookings,
      depositedSummary: {
        reformer: plan?.credits.reformer || 0,
        yoga: plan?.credits.yoga || 0,
        recovery: plan?.credits.recovery || 0,
      },
    };
  }

  invoice.status = "PAID";
  invoice.paidAt = new Date().toISOString();
  if (paymentChannel) {
    invoice.paymentChannel = paymentChannel;
  }

  const deposited = { reformer: 0, yoga: 0, recovery: 0 };

  if (plan) {
    const expiresAt = new Date(
      Date.now() + plan.validityDays * 24 * 60 * 60 * 1000
    ).toISOString();

    if (plan.billingCycle === "monthly") {
      member.membership = {
        planSlug: plan.slug,
        planName: plan.name,
        status: "active",
        unlimitedClasses: Boolean(plan.credits.unlimitedClasses),
        renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        guestPassesRemaining: member.membership.guestPassesRemaining + plan.guestPassesPerPeriod,
        freezesRemaining: Math.max(member.membership.freezesRemaining, plan.freezeAllowance),
      };
      await saveMember(member);
    } else if (member.membership.status === "none") {
      member.membership = {
        ...member.membership,
        planSlug: plan.slug,
        planName: plan.name,
        guestPassesRemaining: member.membership.guestPassesRemaining + plan.guestPassesPerPeriod,
      };
      await saveMember(member);
    }

    if (plan.credits.reformer > 0) {
      member = await adjustMemberCredits({
        memberId: member.id,
        bucket: "reformer",
        delta: plan.credits.reformer,
        type: "purchase",
        description: {
          en: `${plan.name.en} (${invoice.externalId})`,
          id: `${plan.name.id} (${invoice.externalId})`,
        },
        expiresAt,
        source: plan.name.en,
      });
      deposited.reformer += plan.credits.reformer;
    }

    if (plan.credits.yoga > 0) {
      member = await adjustMemberCredits({
        memberId: member.id,
        bucket: "yoga",
        delta: plan.credits.yoga,
        type: "purchase",
        description: {
          en: `${plan.name.en} Yoga Allocation (${invoice.externalId})`,
          id: `Alokasi Yoga ${plan.name.id} (${invoice.externalId})`,
        },
        expiresAt,
        source: plan.name.en,
      });
      deposited.yoga += plan.credits.yoga;
    }

    if (plan.credits.recovery > 0) {
      member = await adjustMemberCredits({
        memberId: member.id,
        bucket: "recovery",
        delta: plan.credits.recovery,
        type: "purchase",
        description: {
          en: `${plan.name.en} Recovery Credits (${invoice.externalId})`,
          id: `Kredit Pemulihan ${plan.name.id} (${invoice.externalId})`,
        },
        expiresAt,
        source: plan.name.en,
      });
      deposited.recovery += plan.credits.recovery;
    }
  }

  // Provision credit add-ons
  for (const addOn of invoice.addOns) {
    if (addOn.id === "addon-contrast-recovery") {
      member = await adjustMemberCredits({
        memberId: member.id,
        bucket: "recovery",
        delta: 1,
        type: "purchase",
        description: {
          en: `Add On: ${addOn.name.en} (${invoice.externalId})`,
          id: `Tambahan: ${addOn.name.id} (${invoice.externalId})`,
        },
        source: addOn.name.en,
      });
      deposited.recovery += 1;
    } else if (addOn.id === "addon-private-assessment") {
      member = await adjustMemberCredits({
        memberId: member.id,
        bucket: "reformer",
        delta: 1,
        type: "purchase",
        description: {
          en: `Add On: ${addOn.name.en} (${invoice.externalId})`,
          id: `Tambahan: ${addOn.name.id} (${invoice.externalId})`,
        },
        source: addOn.name.en,
      });
      deposited.reformer += 1;
    }
  }

  // Auto-confirm ALL held contiguous blocks (single-slot OR multi-date/multi-block)
  let createdBooking: Booking | undefined;
  let createdBookings: Booking[] = [];
  if (invoice.holdId) {
    const hold = await getSpotHold(invoice.holdId);
    if (hold) {
      const holdItems =
        hold.items && hold.items.length > 0
          ? hold.items.map((i) => ({ sessionId: i.sessionId, spot: i.spot }))
          : [{ sessionId: hold.sessionId, spot: hold.spot }];
      const isDirectMultiDropIn = invoice.planSlug === "custom-multi-slot";
      try {
        const res = await bookMultiSessionSpots({
          memberId: member.id,
          items: holdItems,
          holdId: hold.holdId,
          bypassCreditCheck: isDirectMultiDropIn,
        });
        createdBookings = res.bookings;
        createdBooking = res.bookings[0];
        member = res.member;
        invoice.createdBookingId = res.bookings[0]?.id;
        invoice.createdBookingIds = res.bookings.map((b) => b.id);
      } catch {
        // Hold spot conflict; member retains credits safely in wallet
      }
    }
  }

  await kv.set(KEYS.invoice(invoice.id), invoice);

  await pushActivity("payment", {
    en: `${member.name} paid Rp ${invoice.totalIDR.toLocaleString("id-ID")} via ${invoice.paymentChannel} (${invoice.externalId})`,
    id: `${member.name} membayar Rp ${invoice.totalIDR.toLocaleString("id-ID")} melalui ${invoice.paymentChannel} (${invoice.externalId})`,
  });

  return { invoice, member, createdBooking, createdBookings, depositedSummary: deposited };
}

// ============================================================================
// Inquiries (Private 1:1, Bridal, Corporate)
// ============================================================================

export async function getInquiries(): Promise<Inquiry[]> {
  await ensureSeeded();
  return (await getKV().get<Inquiry[]>(KEYS.inquiries)) || [];
}

export async function createInquiry(
  input: Omit<Inquiry, "id" | "status" | "createdAt">
): Promise<Inquiry> {
  await ensureSeeded();
  const kv = getKV();
  const current = (await kv.get<Inquiry[]>(KEYS.inquiries)) || [];
  const item: Inquiry = {
    ...input,
    id: `inq-${Date.now().toString(36)}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  await kv.set(KEYS.inquiries, [item, ...current]);

  await pushActivity("member", {
    en: `New ${input.category} inquiry from ${input.name} (${input.groupSize} guests)`,
    id: `Permintaan ${input.category} baru dari ${input.name} (${input.groupSize} tamu)`,
  });

  return item;
}

export async function updateInquiryStatus(
  id: string,
  status: Inquiry["status"]
): Promise<Inquiry | null> {
  await ensureSeeded();
  const kv = getKV();
  const current = (await kv.get<Inquiry[]>(KEYS.inquiries)) || [];
  let updated: Inquiry | null = null;
  const next = current.map((item) => {
    if (item.id === id) {
      updated = { ...item, status };
      return updated;
    }
    return item;
  });
  await kv.set(KEYS.inquiries, next);
  return updated;
}

