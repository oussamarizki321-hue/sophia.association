import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, settings, languages, testimonials, faqs] = await Promise.all([
    getSessionUser(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.language.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    }),
    prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.faqItem.findMany({
      where: { isPublished: true },
      orderBy: { orderIndex: "asc" },
    }),
  ]);

  const safeSettings = settings ?? {
    brandName: "SOFIA LANGUAGES",
    sloganEn: "Learn Languages. Open New Worlds.",
    sloganFr: "Apprenez des langues. Ouvrez de nouveaux mondes.",
    sloganAr: "تعلّم اللغات. افتح عوالم جديدة.",
    heroTitleEn: "Master Global Languages with Sofia",
    heroTitleFr: "Maîtrisez les langues avec Sofia",
    heroTitleAr: "أتقن اللغات العالمية مع صوفيا",
    heroSubtitleEn: "Online Language Academy from Errachidia, Morocco.",
    heroSubtitleFr: "Académie de langues en ligne depuis Errachidia, Maroc.",
    heroSubtitleAr: "أكاديمية لغات عبر الإنترنت من الرشيدية، المغرب.",
    sofiaBioEn: "",
    sofiaBioFr: "",
    sofiaBioAr: "",
    methodologyEn: "",
    methodologyFr: "",
    methodologyAr: "",
    contactEmail: "contact@sofialanguages.com",
    contactPhone: "+212 661 00 00 00",
    whatsappNumber: "212661000000",
    locationText: "Errachidia, Morocco",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <HomeClient
        settings={safeSettings as Record<string, unknown>}
        languages={languages as unknown as Array<Record<string, unknown>>}
        testimonials={testimonials as unknown as Array<Record<string, unknown>>}
        faqs={faqs as unknown as Array<Record<string, unknown>>}
      />
      <Footer
        contactEmail={safeSettings.contactEmail}
        contactPhone={safeSettings.contactPhone}
        whatsappNumber={safeSettings.whatsappNumber}
        locationText={safeSettings.locationText}
        instagramHandle={"instagramHandle" in safeSettings ? String(safeSettings.instagramHandle) : "sophia.association"}
        facebookName={"facebookName" in safeSettings ? String(safeSettings.facebookName) : "Sophia Association"}
      />
    </div>
  );
}
