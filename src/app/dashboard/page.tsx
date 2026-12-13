import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StudentDashboardClient } from "@/components/StudentDashboardClient";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const [
    enrollments,
    progress,
    bookings,
    quizAttempts,
    certificates,
    notifications,
    settings,
  ] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId: user.id },
      include: {
        course: {
          include: {
            language: true,
            lessons: { where: { isPublished: true }, select: { id: true } },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    }),
    prisma.lessonProgress.findMany({
      where: { userId: user.id },
      select: { lessonId: true, completed: true },
    }),
    prisma.liveBooking.findMany({
      where: { studentId: user.id },
      include: { slot: true, language: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.quizAttempt.findMany({
      where: { userId: user.id },
      include: {
        quiz: { include: { course: { include: { language: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.certificate.findMany({
      where: { userId: user.id },
      orderBy: { issuedAt: "desc" },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} brandName={settings?.brandName} logoUrl={settings?.logoUrl} />
      <StudentDashboardClient
        user={user}
        enrollments={enrollments as never}
        progress={progress}
        bookings={bookings.map((b) => ({
          ...b,
          slot: {
            startTime: b.slot.startTime.toISOString(),
            endTime: b.slot.endTime.toISOString(),
          },
        }))}
        quizAttempts={quizAttempts.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        }))}
        certificates={certificates.map((c) => ({
          ...c,
          issuedAt: c.issuedAt.toISOString(),
        }))}
        notifications={notifications.map((n) => ({
          ...n,
          createdAt: n.createdAt.toISOString(),
        }))}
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
