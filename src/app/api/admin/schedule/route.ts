import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getTodayISO, parseISODate } from "@/lib/calendar";
import {
  cancelEntireSession,
  createStudioSession,
  getInstructors,
  getSessionById,
  getSessionsForDate,
  saveSession,
} from "@/lib/redis";
import type { CreditBucket, StudioSession } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get("date") || getTodayISO();
  const validDate = parseISODate(dateParam) ? dateParam : getTodayISO();
  const sessions = await getSessionsForDate(validDate);
  return NextResponse.json({ date: validDate, sessions });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      titleEn?: string;
      titleId?: string;
      modality?: CreditBucket;
      instructorId?: string;
      date?: string;
      startTime?: string;
      durationMin?: number;
      capacity?: number;
      level?: StudioSession["level"];
    };

    if (!body.titleEn?.trim() || !body.date || !body.startTime) {
      return NextResponse.json(
        { error: "Class title, date, and start time are required." },
        { status: 400 }
      );
    }

    const modality: CreditBucket = body.modality || "reformer";
    const instructors = await getInstructors();
    const inst =
      instructors.find((i) => i.id === body.instructorId) || instructors[0];

    const room =
      modality === "reformer"
        ? { en: "Studio A: Oak Reformer", id: "Studio A: Oak Reformer" }
        : modality === "yoga"
          ? { en: "Studio B: Zen Yoga", id: "Studio B: Zen Yoga" }
          : { en: "Recovery Suite: Nordic Pods", id: "Ruang Pemulihan: Pod Nordic" };

    const level = body.level || "all";
    const levelLabelMap = {
      beginner: { en: "Beginner Friendly", id: "Ramah Pemula" },
      all: { en: "All Levels", id: "Semua Level" },
      intermediate: { en: "Intermediate", id: "Menengah" },
      specialized: { en: "Prenatal / Specialized", id: "Prenatal / Khusus" },
    };

    const defaultCap = modality === "reformer" ? 12 : modality === "yoga" ? 16 : 4;
    const session = await createStudioSession({
      title: {
        en: body.titleEn.trim(),
        id: (body.titleId || body.titleEn).trim(),
      },
      classSlug: body.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
      modality,
      instructorId: inst?.id || "inst-sinta",
      instructorName: inst?.name || "Sinta Wijaya",
      date: body.date,
      startTime: body.startTime,
      durationMin: Number(body.durationMin) || (modality === "recovery" ? 45 : 50),
      room,
      level,
      levelLabel: levelLabelMap[level],
      capacity: Number(body.capacity) || defaultCap,
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create session.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      sessionId?: string;
      startTime?: string;
      instructorId?: string;
      capacity?: number;
    };
    if (!body.sessionId) {
      return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
    }
    const session = await getSessionById(body.sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found." }, { status: 404 });
    }
    if (body.startTime) session.startTime = body.startTime;
    if (body.capacity && body.capacity >= Object.keys(session.bookedSpots).length) {
      session.capacity = body.capacity;
    }
    if (body.instructorId) {
      const instructors = await getInstructors();
      const inst = instructors.find((i) => i.id === body.instructorId);
      if (inst) {
        session.instructorId = inst.id;
        session.instructorName = inst.name;
      }
    }
    await saveSession(session);
    return NextResponse.json({ session });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not update session.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
  }

  try {
    const result = await cancelEntireSession(sessionId);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not cancel session.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

