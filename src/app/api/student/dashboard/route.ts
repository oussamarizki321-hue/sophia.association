import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [enrollments, progress, bookings, quizAttempts, certificates, notifications] =
      await Promise.all([
        prisma.enrollment.findMany({
          where: { userId: user.id },
          include: {
            course: {
              include: {
                language: true,
                lessons: { where: { isPublished: true }, orderBy: { orderIndex: "asc" } },
                quizzes: { where: { isPublished: true } },
              },
            },
          },
          orderBy: { enrolledAt: "desc" },
        }),
        prisma.lessonProgress.findMany({
          where: { userId: user.id },
        }),
        prisma.liveBooking.findMany({
          where: { studentId: user.id },
          include: { slot: true, language: true },
          orderBy: { createdAt: "desc" },
        }),
        prisma.quizAttempt.findMany({
          where: { userId: user.id },
          include: {
            quiz: {
              include: { course: { include: { language: true } } },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.certificate.findMany({
          where: { userId: user.id },
          include: { course: { include: { language: true } } },
          orderBy: { issuedAt: "desc" },
        }),
        prisma.notification.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          take: 30,
        }),
      ]);

    return NextResponse.json({
      user,
      enrollments,
      progress,
      bookings,
      quizAttempts,
      certificates,
      notifications,
    });
  } catch (error) {
    console.error("Student dashboard error:", error);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
