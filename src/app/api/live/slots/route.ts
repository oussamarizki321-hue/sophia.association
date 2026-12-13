import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const languageId = searchParams.get("languageId");
    const level = searchParams.get("level");

    const now = new Date();
    const slots = await prisma.availabilitySlot.findMany({
      where: {
        isAvailable: true,
        startTime: { gt: now },
        booking: null,
        ...(languageId
          ? {
              OR: [{ languageId }, { languageId: null }],
            }
          : {}),
        ...(level
          ? {
              OR: [{ level }, { level: null }],
            }
          : {}),
      },
      include: {
        language: true,
      },
      orderBy: { startTime: "asc" },
    });

    return NextResponse.json({ slots });
  } catch (error) {
    console.error("Get slots error:", error);
    return NextResponse.json({ error: "Failed to load slots" }, { status: 500 });
  }
}
