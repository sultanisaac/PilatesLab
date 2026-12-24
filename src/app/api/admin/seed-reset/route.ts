import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { resetAndReseed } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST() {
  const { error } = await requireAdmin();
  if (error) return error;

  await resetAndReseed();
  return NextResponse.json({
    ok: true,
    message: "Demo dataset has been reset and reseeded in Upstash Redis.",
  });
}

