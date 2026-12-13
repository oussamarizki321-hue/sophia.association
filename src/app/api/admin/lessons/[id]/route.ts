import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const patchLessonSchema = z.object({
  playlistName: z.string().trim().min(1).optional(),
  orderIndex: z.number().int().min(1).optional(),
  titleEn: z.string().trim().min(2).optional(),
  titleFr: z.string().trim().min(2).optional(),
  titleAr: z.string().trim().min(2).optional(),
  descriptionEn: z.string().trim().optional(),
  descriptionFr: z.string().trim().optional(),
  descriptionAr: z.string().trim().optional(),
  videoUrl: z.string().trim().optional(),
  durationMinutes: z.number().int().min(1).optional(),
  documentUrl: z.string().nullable().optional(),
  documentName: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  isFreePreview: z.boolean().optional(),
  isFree: z.boolean().optional(),
  priceMad: z.number().min(0).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchLessonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid lesson update" }, { status: 400 });
    }

    const lesson = await prisma.recordedLesson.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ lesson });
  } catch (error) {
    return handleAdminError(error);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await prisma.recordedLesson.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminError(error);
  }
}
