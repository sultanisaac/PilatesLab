import assert from "node:assert/strict";
import { describe, it } from "node:test";

// Force isolated in-memory KV before importing redis.ts so tests never touch live Upstash Redis
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;
delete process.env.KV_REST_API_URL;
delete process.env.KV_REST_API_TOKEN;

import {
  addOneHour,
  buildMondayFirstMonthGrid,
  getAllowedYearMonthRange,
  getMaxBookableISO,
  getSlotDropInPriceIDR,
  getTodayISO,
  groupBlocksByDate,
  groupSlotsIntoContiguousBlocks,
  isMonthInRange,
  toISODate,
  validateTypedDate,
  type PickedSlotInput,
} from "../src/lib/calendar";
import {
  bookMultiSessionSpots,
  cancelBookingAndProcessWaitlist,
  createInvoiceRecord,
  createMember,
  createMultiSpotHold,
  getHeldSpotsForSession,
  getSessionById,
  getSessionsForDate,
  getStorageMode,
  markInvoicePaidAndProvision,
} from "../src/lib/redis";
import type { PlanItem } from "../src/lib/types";

function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + days);
  return toISODate(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}

describe("PilatesLab Calendar Math & Strict DD / MM / YYYY Jump Validation", () => {
  const fixedToday = "2027-06-15";
  const fixedMax = getMaxBookableISO(fixedToday); // 2028-06-15

  it("computes +12 months bookable window accurately including leap years", () => {
    assert.equal(fixedMax, "2028-06-15");
    assert.equal(getMaxBookableISO("2028-02-29"), "2029-02-28");
  });

  it("rejects impossible calendar dates such as 31/02, 30/02, non-leap 29/02, and 31/04", () => {
    assert.deepEqual(validateTypedDate("31", "02", "2028", fixedToday), {
      ok: false,
      reason: "impossible_date",
    });
    assert.deepEqual(validateTypedDate("30", "02", "2028", fixedToday), {
      ok: false,
      reason: "impossible_date",
    });
    assert.deepEqual(validateTypedDate("29", "02", "2027", "2027-01-10"), {
      ok: false,
      reason: "impossible_date",
    });
    assert.deepEqual(validateTypedDate("31", "04", "2028", fixedToday), {
      ok: false,
      reason: "impossible_date",
    });
    assert.deepEqual(validateTypedDate("15", "13", "2027", fixedToday), {
      ok: false,
      reason: "impossible_date",
    });
  });

  it("accepts valid leap day 29/02/2028 when inside the 12 month window", () => {
    const res = validateTypedDate("29", "02", "2028", fixedToday);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.iso, "2028-02-29");
    }
  });

  it("rejects malformed, past, and >12 month out-of-range dates while accepting bounds", () => {
    assert.deepEqual(validateTypedDate("ab", "07", "2027", fixedToday), {
      ok: false,
      reason: "invalid_format",
    });
    assert.deepEqual(validateTypedDate("14", "06", "2027", fixedToday), {
      ok: false,
      reason: "past_date",
    });
    assert.deepEqual(validateTypedDate("16", "06", "2028", fixedToday), {
      ok: false,
      reason: "out_of_range",
    });
    const todayRes = validateTypedDate("15", "06", "2027", fixedToday);
    const maxRes = validateTypedDate("15", "06", "2028", fixedToday);
    assert.equal(todayRes.ok, true);
    assert.equal(maxRes.ok, true);
  });

  it("builds a Monday-to-Sunday 7-column month grid with accurate disabled boundaries", () => {
    const cells = buildMondayFirstMonthGrid(2027, 6, fixedToday);
    assert.equal(cells.length % 7, 0);

    // First column must always be Monday (JS getDay() === 1), last column Sunday (0)
    const first = cells[0];
    const last = cells[cells.length - 1];
    assert.equal(new Date(first.year, first.month - 1, first.day).getDay(), 1);
    assert.equal(new Date(last.year, last.month - 1, last.day).getDay(), 0);

    const june14 = cells.find((c) => c.iso === "2027-06-14")!;
    const june15 = cells.find((c) => c.iso === "2027-06-15")!;
    const june16 = cells.find((c) => c.iso === "2027-06-16")!;
    assert.equal(june14.isDisabled, true);
    assert.equal(june15.isDisabled, false);
    assert.equal(june15.isToday, true);
    assert.equal(june16.isDisabled, false);

    const range = getAllowedYearMonthRange(fixedToday);
    assert.deepEqual(range.years, [2027, 2028]);
    assert.equal(isMonthInRange(2027, 5, fixedToday), false);
    assert.equal(isMonthInRange(2027, 6, fixedToday), true);
    assert.equal(isMonthInRange(2028, 6, fixedToday), true);
    assert.equal(isMonthInRange(2028, 7, fixedToday), false);
  });
});

describe("Contiguous Time Block Grouping & Gap-Hour Preservation", () => {
  function makePicked(
    date: string,
    startTime: string,
    modality: "reformer" | "yoga" | "recovery",
    spot: number
  ): PickedSlotInput {
    return {
      sessionId: `ses-cal-${date.replace(/-/g, "")}-${startTime.slice(0, 2)}`,
      date,
      startTime,
      durationMin: 50,
      modality,
      title: { en: "Reformer Sculpt & Burn", id: "Reformer Sculpt & Burn" },
      room: { en: "Studio A", id: "Studio A" },
      instructorName: "Alya Mahendra",
      spot,
      spotLabel: modality === "recovery" ? `Pod #${spot}` : `Bed #${spot}`,
      spotType: modality === "recovery" ? "pod" : "bed",
      priceIDR: getSlotDropInPriceIDR(modality),
    };
  }

  it("merges strictly contiguous hours into 1 block while keeping unpicked gap hours separate", () => {
    const picked: PickedSlotInput[] = [
      makePicked("2027-08-10", "08:00", "reformer", 3),
      makePicked("2027-08-10", "09:00", "reformer", 3),
      // 10:00 intentionally skipped (gap hour!)
      makePicked("2027-08-10", "11:00", "reformer", 3),
      makePicked("2027-08-11", "16:00", "recovery", 2),
    ];

    const blocks = groupSlotsIntoContiguousBlocks(picked);
    assert.equal(blocks.length, 3);

    // Block 1: 08:00 -> 10:00 (2 hrs contiguous)
    assert.equal(blocks[0].date, "2027-08-10");
    assert.equal(blocks[0].startTime, "08:00");
    assert.equal(blocks[0].endTime, "10:00");
    assert.equal(blocks[0].slotCount, 2);
    assert.equal(blocks[0].totalPriceIDR, 720000);

    // Block 2: 11:00 -> 12:00 (separate block, leaving 10:00 open!)
    assert.equal(blocks[1].date, "2027-08-10");
    assert.equal(blocks[1].startTime, "11:00");
    assert.equal(blocks[1].endTime, "12:00");
    assert.equal(blocks[1].slotCount, 1);
    assert.equal(blocks[1].totalPriceIDR, 360000);

    // Block 3: next date 16:00 -> 17:00
    assert.equal(blocks[2].date, "2027-08-11");
    assert.equal(blocks[2].startTime, "16:00");
    assert.equal(blocks[2].endTime, "17:00");
    assert.equal(blocks[2].totalPriceIDR, 275000);

    const byDate = groupBlocksByDate(picked);
    assert.equal(byDate.length, 2);
    assert.equal(byDate[0].date, "2027-08-10");
    assert.equal(byDate[0].blocks.length, 2);
    assert.equal(byDate[0].totalSlots, 3);
    assert.equal(byDate[1].date, "2027-08-11");
    assert.equal(byDate[1].blocks.length, 1);
    assert.equal(addOneHour("18:00"), "19:00");
  });

  it("keeps adjacent hours separate if assigned to different beds", () => {
    const blocks = groupSlotsIntoContiguousBlocks([
      makePicked("2027-08-12", "08:00", "reformer", 2),
      makePicked("2027-08-12", "09:00", "reformer", 5),
    ]);
    assert.equal(blocks.length, 2);
  });
});

describe("Conflict-Safe Multi-Slot Holds & Single-Invoice Multi-Block Checkout", () => {
  it("runs strictly against isolated in-memory KV without touching Upstash", () => {
    assert.equal(getStorageMode(), "memory");
  });

  it("prevents overlapping holds with rollback, keeps gap hour open, and provisions 1 Booking per contiguous block", async () => {
    const todayISO = getTodayISO();
    const dateA = addDaysISO(todayISO, 45);
    const dateB = addDaysISO(todayISO, 46);

    const sessionsA = await getSessionsForDate(dateA);
    const sessionsB = await getSessionsForDate(dateB);
    assert.equal(sessionsA.length, 12);
    assert.equal(sessionsB.length, 12);

    const slot07 = sessionsA.find((s) => s.startTime === "07:00")!; // reformer
    const slot08 = sessionsA.find((s) => s.startTime === "08:00")!; // reformer
    const slot09 = sessionsA.find((s) => s.startTime === "09:00")!; // reformer (GAP!)
    const slot11 = sessionsA.find((s) => s.startTime === "11:00")!; // yoga
    const slotB16 = sessionsB.find((s) => s.startTime === "16:00")!; // recovery

    // 1. Guest A holds 07:00 + 08:00 (Bed #5, contiguous 2 hrs) + 11:00 (Mat #5) on Date A,
    //    skipping 09:00 (gap hour!), plus 16:00 (Pod #3) on Date B
    const holdA = await createMultiSpotHold({
      items: [
        { sessionId: slot07.id, spot: 5 },
        { sessionId: slot08.id, spot: 5 },
        { sessionId: slot11.id, spot: 5 },
        { sessionId: slotB16.id, spot: 3 },
      ],
      planSlug: "custom-multi-slot",
    });

    assert.equal(holdA.items?.length, 4);
    assert.equal(holdA.blocks?.length, 3);
    assert.equal(holdA.totalDropInIDR, 360000 * 3 + 275000);

    // Gap hour 09:00 must NOT be held!
    const held08 = await getHeldSpotsForSession(slot08.id, slot08.capacity);
    const held09 = await getHeldSpotsForSession(slot09.id, slot09.capacity);
    assert.equal(held08.includes(5), true);
    assert.equal(held09.includes(5), false);

    // 2. Guest B attempts an overlapping multi-slot hold (09:00 Bed #5 + 08:00 Bed #5)
    //    Must reject cleanly AND roll back 09:00 so it is NOT left locked/held!
    await assert.rejects(
      () =>
        createMultiSpotHold({
          items: [
            { sessionId: slot09.id, spot: 5 },
            { sessionId: slot08.id, spot: 5 },
          ],
        }),
      /held|booked/i
    );
    const held09AfterRollback = await getHeldSpotsForSession(slot09.id, slot09.capacity);
    assert.equal(held09AfterRollback.includes(5), false);

    // 3. Guest C immediately books the unpicked gap hour 09:00 Bed #5!
    const guestC = await createMember({
      name: "Budi Gap Tester",
      email: "budi.gap@test.pilateslab.id",
      phone: "+62 812 1111 2222",
      password: "Password123",
      waiverSignature: "Budi Gap Tester",
    });
    const gapBookingRes = await bookMultiSessionSpots({
      memberId: guestC.id,
      items: [{ sessionId: slot09.id, spot: 5 }],
      bypassCreditCheck: true,
    });
    assert.equal(gapBookingRes.bookings.length, 1);
    assert.equal(gapBookingRes.bookings[0].startTime, "09:00");
    assert.equal(gapBookingRes.bookings[0].endTime, "10:00");

    // 4. Guest A pays ONE single Xendit IDR invoice for all 3 contiguous blocks
    const guestA = await createMember({
      name: "Clara Multi Block",
      email: "clara.multi@test.pilateslab.id",
      phone: "+62 812 3333 4444",
      password: "Password123",
      waiverSignature: "Clara Multi Block",
    });

    const multiPlan: PlanItem = {
      slug: "custom-multi-slot",
      category: "pack",
      name: {
        en: "Selected Studio Sessions (4 hrs · 3 blocks)",
        id: "Sesi Studio Pilihan (4 jam · 3 blok)",
      },
      tagline: { en: "Single invoice direct booking", id: "Satu tagihan langsung" },
      priceIDR: holdA.totalDropInIDR!,
      billingCycle: "once",
      validityDays: 30,
      credits: { reformer: 0, yoga: 0, recovery: 0 },
      bookingWindowDays: 365,
      guestPassesPerPeriod: 0,
      freezeAllowance: 0,
      features: [],
    };

    const invoice = await createInvoiceRecord({
      externalId: "INVPLTEST001",
      mode: "sandbox",
      member: guestA,
      plan: multiPlan,
      addOns: [],
      subtotalIDR: multiPlan.priceIDR,
      discountIDR: 0,
      totalIDR: multiPlan.priceIDR,
      paymentChannel: "QRIS",
      holdId: holdA.holdId,
    });

    const paid = await markInvoicePaidAndProvision(invoice.externalId, "QRIS");
    assert.equal(paid.invoice.status, "PAID");
    assert.equal(paid.createdBookings?.length, 3);

    const b1 = paid.createdBookings![0];
    const b2 = paid.createdBookings![1];
    const b3 = paid.createdBookings![2];

    assert.equal(b1.date, dateA);
    assert.equal(b1.startTime, "07:00");
    assert.equal(b1.endTime, "09:00");
    assert.equal(b1.slotCount, 2);
    assert.deepEqual(b1.sessionIds, [slot07.id, slot08.id]);

    assert.equal(b2.date, dateA);
    assert.equal(b2.startTime, "11:00");
    assert.equal(b2.endTime, "12:00");
    assert.equal(b2.slotCount, 1);

    assert.equal(b3.date, dateB);
    assert.equal(b3.startTime, "16:00");
    assert.equal(b3.endTime, "17:00");
    assert.equal(b3.spot, 3);

    // Verify gap hour 09:00 is still owned by Guest C while 07:00, 08:00, 11:00 belong to Guest A
    const fresh07 = (await getSessionById(slot07.id))!;
    const fresh08 = (await getSessionById(slot08.id))!;
    const fresh09 = (await getSessionById(slot09.id))!;
    const fresh11 = (await getSessionById(slot11.id))!;
    assert.equal(fresh07.bookedSpots["5"]?.memberId, guestA.id);
    assert.equal(fresh08.bookedSpots["5"]?.memberId, guestA.id);
    assert.equal(fresh09.bookedSpots["5"]?.memberId, guestC.id);
    assert.equal(fresh11.bookedSpots["5"]?.memberId, guestA.id);

    // 5. Cancelling Guest A's 2-hour contiguous block releases BOTH 07:00 and 08:00 cleanly
    await cancelBookingAndProcessWaitlist({ bookingId: b1.id });
    const afterCancel07 = (await getSessionById(slot07.id))!;
    const afterCancel08 = (await getSessionById(slot08.id))!;
    const afterCancel11 = (await getSessionById(slot11.id))!;
    assert.equal(afterCancel07.bookedSpots["5"], undefined);
    assert.equal(afterCancel08.bookedSpots["5"], undefined);
    assert.equal(afterCancel11.bookedSpots["5"]?.memberId, guestA.id);
  });
});
