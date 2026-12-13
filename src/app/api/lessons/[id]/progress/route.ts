import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const progressSchema = z.object({
  lastPositionSeconds: z.number().int().min(0).optional(),
  completed: z.boolean().optional(),
  exerciseCompleted: z.boolean().optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: lessonId } = await context.params;
    const body = await req.json();
    const parsed = progressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid progress data" }, { status: 400 });
    }

    const lesson = await prisma.recordedLesson.findUnique({
      where: { id: lessonId },
      include: { course: true },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    // Verify enrollment or free preview / free lesson or admin
    if (user.role !== "ADMIN" && !lesson.isFreePreview && !lesson.isFree) {
      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: lesson.courseId } },
      });
      const isPaidOrFree =
        lesson.course.isFree ||
        lesson.course.priceMad <= 0 ||
        enrollment?.paymentStatus === "PAID" ||
        enrollment?.paymentStatus === "WAIVED" ||
        enrollment?.paymentStatus === "FREE";

      if (!enrollment || enrollment.status !== "ACTIVE" || !isPaidOrFree) {
        return NextResponse.json(
          { error: "Course enrollment required to track this lesson." },
          { status: 403 }
        );
      }
    }

    const existing = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId } },
    });

    const progress = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      update: {
        lastPositionSeconds:
          parsed.data.lastPositionSeconds ?? existing?.lastPositionSeconds ?? 0,
        completed: parsed.data.completed ?? existing?.completed ?? false,
        exerciseCompleted:
          parsed.data.exerciseCompleted ?? existing?.exerciseCompleted ?? false,
      },
      create: {
        userId: user.id,
        lessonId,
        lastPositionSeconds: parsed.data.lastPositionSeconds ?? 0,
        completed: parsed.data.completed ?? false,
        exerciseCompleted: parsed.data.exerciseCompleted ?? false,
      },
    });

    return NextResponse.json({ progress });
  } catch (error) {
    console.error("Progress error:", error);
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}
