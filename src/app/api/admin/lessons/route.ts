import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const lessonSchema = z.object({
  courseId: z.string().min(1),
  playlistName: z.string().trim().min(1).default("Module 1"),
  orderIndex: z.number().int().min(1).default(1),
  titleEn: z.string().trim().min(2),
  titleFr: z.string().trim().min(2),
  titleAr: z.string().trim().min(2),
  descriptionEn: z.string().trim().min(2),
  descriptionFr: z.string().trim().min(2),
  descriptionAr: z.string().trim().min(2),
  videoUrl: z.string().trim().min(3),
  durationMinutes: z.number().int().min(1).default(15),
  documentUrl: z.string().trim().optional().nullable(),
  documentName: z.string().trim().optional().nullable(),
  exerciseTextEn: z.string().trim().optional().nullable(),
  exerciseTextFr: z.string().trim().optional().nullable(),
  exerciseTextAr: z.string().trim().optional().nullable(),
  isPublished: z.boolean().default(true),
  isFreePreview: z.boolean().default(false),
  isFree: z.boolean().default(false),
  priceMad: z.number().min(0).default(0),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = lessonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid lesson data" },
        { status: 400 }
      );
    }

    const lesson = await prisma.recordedLesson.create({
      data: {
        ...parsed.data,
        documentUrl: parsed.data.documentUrl || null,
        documentName: parsed.data.documentName || null,
        exerciseTextEn: parsed.data.exerciseTextEn || null,
        exerciseTextFr: parsed.data.exerciseTextFr || null,
        exerciseTextAr: parsed.data.exerciseTextAr || null,
      },
      include: { course: { include: { language: true } } },
    });

    // Notify enrolled students of new recorded lesson
    if (lesson.isPublished) {
      const enrollments = await prisma.enrollment.findMany({
        where: { courseId: lesson.courseId, status: "ACTIVE" },
        select: { userId: true },
      });
      if (enrollments.length > 0) {
        await prisma.notification.createMany({
          data: enrollments.map((e) => ({
            userId: e.userId,
            type: "NEW_LESSON",
            titleEn: `New Lesson: ${lesson.titleEn}`,
            titleFr: `Nouvelle leçon : ${lesson.titleFr}`,
            titleAr: `درس جديد: ${lesson.titleAr}`,
            messageEn: `A new recorded lesson was added to ${lesson.course.titleEn}.`,
            messageFr: `Une nouvelle leçon a été ajoutée à ${lesson.course.titleFr}.`,
            messageAr: `تمت إضافة درس مسجل جديد إلى ${lesson.course.titleAr}.`,
            linkUrl: `/languages/${lesson.course.language.slug}`,
          })),
        });
      }
    }

    return NextResponse.json({ lesson }, { status: 201 });
  } catch (error) {
    return handleAdminError(error);
  }
}
