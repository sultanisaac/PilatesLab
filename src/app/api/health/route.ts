import { NextResponse } from "next/server";
import { ensureSeeded, getStorageMode } from "@/lib/redis";
import { isXenditConfigured } from "@/lib/xendit";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  return NextResponse.json({
    ok: true,
    service: "pilateslab",
    storage: getStorageMode(),
    xenditMode: isXenditConfigured() ? "xendit_live" : "sandbox",
    timestamp: new Date().toISOString(),
  });
}

