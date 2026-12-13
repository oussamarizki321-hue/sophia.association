import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const schema = z.object({
  titleEn: z.string().trim().min(2),
  titleFr: z.string().trim().min(2),
  titleAr: z.string().trim().min(2),
  messageEn: z.string().trim().min(2),
  messageFr: z.string().trim().min(2),
  messageAr: z.string().trim().min(2),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid announcement" }, { status: 400 });
    }

    const students = await prisma.user.findMany({
      where: { role: "STUDENT", isActive: true },
      select: { id: true },
    });

    if (students.length > 0) {
      await prisma.notification.createMany({
        data: students.map((s) => ({
          userId: s.id,
          type: "ANNOUNCEMENT",
          ...parsed.data,
          linkUrl: "/dashboard",
        })),
      });
    }

    return NextResponse.json({ count: students.length }, { status: 201 });
  } catch (error) {
    return handleAdminError(error);
  }
}
