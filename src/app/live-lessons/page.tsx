import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LiveLessonsClient } from "@/components/LiveLessonsClient";

export const dynamic = "force-dynamic";

export default async function LiveLessonsPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string; level?: string }>;
}) {
  const { lang, level } = await searchParams;
  const now = new Date();

  const [user, languages, slots, settings] = await Promise.all([
    getSessionUser(),
    prisma.language.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    }),
    prisma.availabilitySlot.findMany({
      where: {
        isAvailable: true,
        startTime: { gt: now },
        booking: null,
      },
      orderBy: { startTime: "asc" },
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const myBookings = user
    ? await prisma.liveBooking.findMany({
        where: { studentId: user.id },
        include: { slot: true, language: true },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} brandName={settings?.brandName} logoUrl={settings?.logoUrl} />
      <LiveLessonsClient
        languages={languages as unknown as Array<Record<string, unknown>>}
        initialSlots={slots.map((s) => ({
          ...s,
          startTime: s.startTime.toISOString(),
          endTime: s.endTime.toISOString(),
        }))}
        myBookings={myBookings.map((b) => ({
          ...b,
          slot: {
            startTime: b.slot.startTime.toISOString(),
            endTime: b.slot.endTime.toISOString(),
          },
        }))}
        isLoggedIn={Boolean(user)}
        defaultLangSlug={lang}
        defaultLevel={level}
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
