import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getSiteConfig,
  pushActivity,
  saveInstructors,
  saveSiteConfig,
  updateInquiryStatus,
} from "@/lib/redis";
import type { Inquiry, Instructor, SiteConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PUT(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      siteConfig?: Partial<SiteConfig>;
      instructors?: Instructor[];
      inquiryUpdate?: { id: string; status: Inquiry["status"] };
    };

    let updatedConfig: SiteConfig | undefined;
    if (body.siteConfig) {
      const current = await getSiteConfig();
      updatedConfig = {
        ...current,
        ...body.siteConfig,
      };
      await saveSiteConfig(updatedConfig);
      await pushActivity("admin", {
        en: "Published live bilingual CMS & studio settings update",
        id: "Menerbitkan pembaruan CMS dwibahasa & pengaturan studio",
      });
    }

    if (body.instructors) {
      await saveInstructors(body.instructors);
    }

    if (body.inquiryUpdate) {
      await updateInquiryStatus(body.inquiryUpdate.id, body.inquiryUpdate.status);
    }

    return NextResponse.json({ ok: true, siteConfig: updatedConfig });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not save CMS updates.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

