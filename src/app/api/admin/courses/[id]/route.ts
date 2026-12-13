import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const patchCourseSchema = z.object({
  titleEn: z.string().trim().min(2).optional(),
  titleFr: z.string().trim().min(2).optional(),
  titleAr: z.string().trim().min(2).optional(),
  descriptionEn: z.string().trim().min(5).optional(),
  descriptionFr: z.string().trim().min(5).optional(),
  descriptionAr: z.string().trim().min(5).optional(),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
  priceMad: z.number().min(0).optional(),
  promoPriceMad: z.number().min(0).nullable().optional(),
  isFree: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  imageUrl: z.string().nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid course update" }, { status: 400 });
    }

    const course = await prisma.course.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ course });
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
    await prisma.course.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminError(error);
  }
}
