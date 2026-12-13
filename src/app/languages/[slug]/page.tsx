import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LanguageProgramClient } from "@/components/LanguageProgramClient";

export const dynamic = "force-dynamic";

export default async function LanguageProgramPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ level?: string }>;
}) {
  const { slug } = await params;
  const { level } = await searchParams;

  const [user, language, settings] = await Promise.all([
    getSessionUser(),
    prisma.language.findUnique({ where: { slug } }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!language || !language.isActive) {
    notFound();
  }

  const courses = await prisma.course.findMany({
    where: { languageId: language.id, isPublished: true },
    include: {
      lessons: {
        where: { isPublished: true },
        orderBy: { orderIndex: "asc" },
      },
      quizzes: {
        where: { isPublished: true },
        include: { questions: { orderBy: { orderIndex: "asc" } } },
      },
    },
    orderBy: { level: "asc" },
  });

  const [enrollments, progress, certificates, passedAttempts] = user
    ? await Promise.all([
        prisma.enrollment.findMany({
          where: { userId: user.id },
          select: { courseId: true, status: true, paymentStatus: true },
        }),
        prisma.lessonProgress.findMany({
          where: { userId: user.id },
          select: {
            lessonId: true,
            lastPositionSeconds: true,
            completed: true,
            exerciseCompleted: true,
          },
        }),
        prisma.certificate.findMany({
          where: { userId: user.id },
          select: { courseId: true, referenceCode: true },
        }),
        prisma.quizAttempt.findMany({
          where: { userId: user.id, passed: true },
          select: { quizId: true },
        }),
      ])
    : [[], [], [], []];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} brandName={settings?.brandName} logoUrl={settings?.logoUrl} />
      <LanguageProgramClient
        language={language as unknown as Record<string, unknown>}
        courses={courses as never}
        initialLevel={level}
        isLoggedIn={Boolean(user)}
        isAdmin={user?.role === "ADMIN"}
        enrollments={enrollments}
        initialProgress={progress}
        certificates={certificates}
        passedQuizIds={passedAttempts.map((a) => a.quizId)}
        paymentInstructions={(settings || {}) as Record<string, unknown>}
      />
      <Footer
        contactEmail={settings?.contactEmail}
        contactPhone={settings?.contactPhone}
        whatsappNumber={settings?.whatsappNumber}
        locationText={settings?.locationText}
      />
    </div>
  );
}
