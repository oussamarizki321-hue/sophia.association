import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CoursesClient } from "@/components/CoursesClient";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const [user, languages, courses, settings] = await Promise.all([
    getSessionUser(),
    prisma.language.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    }),
    prisma.course.findMany({
      where: { isPublished: true },
      include: {
        language: true,
        _count: { select: { lessons: true, quizzes: true } },
      },
      orderBy: [{ languageId: "asc" }, { level: "asc" }],
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const enrollments = user
    ? await prisma.enrollment.findMany({
        where: { userId: user.id },
        select: { courseId: true },
      })
    : [];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} brandName={settings?.brandName} logoUrl={settings?.logoUrl} />
      <CoursesClient
        languages={languages as unknown as Array<Record<string, unknown>>}
        courses={courses as never}
        enrolledCourseIds={enrollments.map((e) => e.courseId)}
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
