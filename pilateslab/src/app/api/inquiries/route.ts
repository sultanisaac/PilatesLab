import { NextRequest, NextResponse } from "next/server";
import { createInquiry } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      category?: "private" | "bridal" | "corporate";
      groupSize?: string;
      preferredDate?: string;
      notes?: string;
    };

    if (!body.name?.trim() || !body.email?.trim() || !body.phone?.trim()) {
      return NextResponse.json(
        { error: "Name, email, and WhatsApp phone are required." },
        { status: 400 }
      );
    }

    const inquiry = await createInquiry({
      name: body.name.trim(),
      email: body.email.trim(),
      phone: body.phone.trim(),
      category: body.category || "private",
      groupSize: body.groupSize || "1",
      preferredDate: body.preferredDate || "",
      notes: (body.notes || "").trim(),
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not save inquiry.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

