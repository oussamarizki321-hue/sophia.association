import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }

    const { id: courseId } = await context.params;
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { language: true },
    });

    if (!course || !course.isPublished) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    if (!course.enrollmentEnabled) {
      return NextResponse.json(
        { error: "Enrollment for this course is currently paused." },
        { status: 403 }
      );
    }

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId } },
    });

    if (existing) {
      return NextResponse.json({ enrollment: existing });
    }

    const isFreeCourse = course.isFree || course.priceMad <= 0;
    const enrollment = await prisma.enrollment.create({
      data: {
        userId: user.id,
        courseId,
        status: "ACTIVE",
        paymentStatus: isFreeCourse ? "FREE" : "PENDING",
      },
    });

    await createNotification({
      userId: user.id,
      type: "ANNOUNCEMENT",
      titleEn: `Enrolled in ${course.titleEn}`,
      titleFr: `Inscription à ${course.titleFr}`,
      titleAr: `تم التسجيل في ${course.titleAr}`,
      messageEn: isFreeCourse
        ? "You now have full access to all recorded lessons, downloads, and quizzes."
        : "Your enrollment request is registered. Follow the payment instructions or contact Sofia to unlock full paid content.",
      messageFr: isFreeCourse
        ? "Vous avez maintenant accès à toutes les leçons enregistrées, ressources et quiz."
        : "Votre demande d'inscription est enregistrée. Suivez les instructions de paiement ou contactez Sofia pour débloquer tout le contenu.",
      messageAr: isFreeCourse
        ? "لديك الآن وصول كامل إلى جميع الدروس المسجلة والملفات والاختبارات."
        : "تم تسجيل طلب التحاقك. اتبع تعليمات الدفع أو تواصل مع صوفيا لتفعيل الوصول الكامل.",
      linkUrl: `/languages/${course.language.slug}`,
      emailTo: user.email,
    });

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    console.error("Enroll error:", error);
    return NextResponse.json({ error: "Enrollment failed." }, { status: 500 });
  }
}
