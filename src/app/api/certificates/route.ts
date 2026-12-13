import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import crypto from "crypto";

const certSchema = z.object({
  courseId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = certSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "courseId is required" }, { status: 400 });
    }

    const { courseId } = parsed.data;
    const existing = await prisma.certificate.findUnique({
      where: { userId_courseId: { userId: user.id, courseId } },
    });
    if (existing) {
      return NextResponse.json({ certificate: existing });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        lessons: { where: { isPublished: true } },
        quizzes: { where: { isPublished: true } },
      },
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId } },
    });
    if (!enrollment) {
      return NextResponse.json(
        { error: "You must be enrolled in this course." },
        { status: 403 }
      );
    }

    // Check lesson completion percentage
    const totalLessons = course.lessons.length;
    const completedLessons =
      totalLessons === 0
        ? 0
        : await prisma.lessonProgress.count({
            where: {
              userId: user.id,
              lessonId: { in: course.lessons.map((l) => l.id) },
              completed: true,
            },
          });

    const completionPct =
      totalLessons === 0 ? 100 : Math.round((completedLessons / totalLessons) * 100);

    if (completionPct < course.requiredCompletionPct) {
      return NextResponse.json(
        {
          error: `Complete at least ${course.requiredCompletionPct}% of lessons (currently ${completionPct}%).`,
        },
        { status: 400 }
      );
    }

    // Check quiz pass if course has quizzes
    if (course.quizzes.length > 0) {
      const passingAttempt = await prisma.quizAttempt.findFirst({
        where: {
          userId: user.id,
          quizId: { in: course.quizzes.map((q) => q.id) },
          score: { gte: course.requiredQuizScore },
        },
      });
      if (!passingAttempt) {
        return NextResponse.json(
          {
            error: `Pass a course quiz with at least ${course.requiredQuizScore}% to earn your certificate.`,
          },
          { status: 400 }
        );
      }
    }

    const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
    const referenceCode = `SL-${new Date().getFullYear()}-${rand}`;

    const certificate = await prisma.certificate.create({
      data: {
        referenceCode,
        userId: user.id,
        courseId,
        studentName: user.fullName,
        courseTitle: course.titleEn,
        instructorName: "Sofia",
      },
    });

    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { status: "COMPLETED" },
    });

    return NextResponse.json({ certificate }, { status: 201 });
  } catch (error) {
    console.error("Certificate error:", error);
    return NextResponse.json(
      { error: "Failed to generate certificate." },
      { status: 500 }
    );
  }
}
