import { NextResponse } from "next/server";
import { getInstructors, getSiteConfig } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET() {
  const [siteConfig, instructors] = await Promise.all([
    getSiteConfig(),
    getInstructors(),
  ]);
  return NextResponse.json({ siteConfig, instructors });
}

