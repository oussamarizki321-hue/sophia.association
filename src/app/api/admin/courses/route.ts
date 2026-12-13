import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const courseSchema = z.object({
  languageId: z.string().min(1),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  titleEn: z.string().trim().min(2),
  titleFr: z.string().trim().min(2),
  titleAr: z.string().trim().min(2),
  descriptionEn: z.string().trim().min(5),
  descriptionFr: z.string().trim().min(5),
  descriptionAr: z.string().trim().min(5),
  imageUrl: z.string().trim().optional().nullable(),
  priceMad: z.number().min(0).default(0),
  promoPriceMad: z.number().min(0).optional().nullable(),
  isFree: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  enrollmentEnabled: z.boolean().default(true),
  requiredCompletionPct: z.number().int().min(10).max(100).default(80),
  requiredQuizScore: z.number().int().min(10).max(100).default(70),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = courseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid course data" },
        { status: 400 }
      );
    }

    const baseSlug = parsed.data.titleEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const course = await prisma.course.create({
      data: {
        ...parsed.data,
        slug,
        imageUrl: parsed.data.imageUrl || null,
        promoPriceMad: parsed.data.promoPriceMad ?? null,
      },
      include: { language: true },
    });

    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath(`/languages/${course.language.slug}`);

    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    return handleAdminError(error);
  }
}
