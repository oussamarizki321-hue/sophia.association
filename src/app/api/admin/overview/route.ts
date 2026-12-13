import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

export async function GET() {
  try {
    await requireAdmin();

    const [
      totalStudents,
      activeStudents,
      totalCourses,
      upcomingLiveLessons,
      pendingBookings,
      students,
      languages,
      courses,
      lessons,
      slots,
      bookings,
      quizzes,
      settings,
      testimonials,
      faqs,
      contactMessages,
      totalCertificates,
      totalQuizAttempts,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.user.count({ where: { role: "STUDENT", isActive: true } }),
      prisma.course.count(),
      prisma.liveBooking.count({
        where: { status: "APPROVED", slot: { startTime: { gt: new Date() } } },
      }),
      prisma.liveBooking.count({ where: { status: "PENDING" } }),
      prisma.user.findMany({
        where: { role: "STUDENT" },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          preferredLang: true,
          isActive: true,
          createdAt: true,
          enrollments: {
            include: { course: { select: { id: true, titleEn: true, titleFr: true } } },
          },
          _count: {
            select: {
              lessonProgress: true,
              quizAttempts: true,
              bookings: true,
              certificates: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.language.findMany({ orderBy: { displayOrder: "asc" } }),
      prisma.course.findMany({
        include: {
          language: true,
          _count: { select: { lessons: true, enrollments: true, quizzes: true } },
        },
        orderBy: [{ languageId: "asc" }, { level: "asc" }],
      }),
      prisma.recordedLesson.findMany({
        include: { course: { include: { language: true } } },
        orderBy: [{ courseId: "asc" }, { orderIndex: "asc" }],
      }),
      prisma.availabilitySlot.findMany({
        include: { language: true, booking: { include: { student: { select: { fullName: true, email: true } } } } },
        orderBy: { startTime: "asc" },
      }),
      prisma.liveBooking.findMany({
        include: {
          student: { select: { id: true, fullName: true, email: true, phone: true } },
          slot: true,
          language: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.quiz.findMany({
        include: {
          course: { include: { language: true } },
          questions: { orderBy: { orderIndex: "asc" } },
          _count: { select: { attempts: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.faqItem.findMany({ orderBy: { orderIndex: "asc" } }),
      prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.certificate.count(),
      prisma.quizAttempt.count(),
    ]);

    return NextResponse.json({
      stats: {
        totalStudents,
        activeStudents,
        totalCourses,
        upcomingLiveLessons,
        pendingBookings,
        totalCertificates,
        totalQuizAttempts,
      },
      students,
      languages,
      courses,
      lessons,
      slots,
      bookings,
      quizzes,
      settings,
      testimonials,
      faqs,
      contactMessages,
    });
  } catch (error) {
    return handleAdminError(error);
  }
}
