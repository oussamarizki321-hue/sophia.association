import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const slotSchema = z.object({
  languageId: z.string().optional().nullable(),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional().nullable(),
  dateStr: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeStr: z.string().regex(/^\d{2}:\d{2}$/),
  durationMinutes: z.number().int().min(15).max(180).default(60),
  priceMad: z.number().min(0).default(150),
  isFree: z.boolean().default(false),
  isTrial: z.boolean().default(false),
  notes: z.string().trim().max(200).optional().nullable(),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = slotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid slot data" },
        { status: 400 }
      );
    }

    const { dateStr, timeStr, durationMinutes, languageId, level, priceMad, isFree, isTrial, notes } =
      parsed.data;

    // Interpret dateStr + timeStr in Africa/Casablanca (UTC+1)
    const startTime = new Date(`${dateStr}T${timeStr}:00+01:00`);
    if (Number.isNaN(startTime.getTime())) {
      return NextResponse.json({ error: "Invalid date or time" }, { status: 400 });
    }
    const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);

    const slot = await prisma.availabilitySlot.create({
      data: {
        languageId: languageId || null,
        level: level || null,
        startTime,
        endTime,
        priceMad: isFree ? 0 : priceMad,
        isFree,
        isTrial,
        isAvailable: true,
        notes: notes || (isTrial ? "Free Trial Session" : "1-on-1 Live Coaching"),
      },
      include: { language: true },
    });

    return NextResponse.json({ slot }, { status: 201 });
  } catch (error) {
    return handleAdminError(error);
  }
}
