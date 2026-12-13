import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, settings, languages, courses, testimonials, faqs] =
    await Promise.all([
      getSessionUser(),
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      prisma.language.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.course.findMany({
        where: { isPublished: true, language: { isActive: true } },
        include: {
          language: true,
          _count: { select: { lessons: true, quizzes: true } },
        },
        orderBy: [{ languageId: "asc" }, { level: "asc" }],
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
    brandName: "SOPHIA ASSOCIATION",
    logoUrl: null,
    sloganEn: "Learn Languages. Open New Worlds.",
    sloganFr: "Apprenez des langues. Ouvrez de nouveaux mondes.",
    sloganAr: "تعلّم اللغات. افتح عوالم جديدة.",
    heroTitleEn: "Sophia Association — Academic Support & Foreign Languages",
    heroTitleFr: "Sophia Association — Soutien Scolaire & Langues Étrangères",
    heroTitleAr: "جمعية صوفيا — مركز للدعم المدرسي واللغات الأجنبية",
    heroSubtitleEn: "Online Language Academy from Centre Tinejdad, Errachidia, Morocco.",
    heroSubtitleFr: "Académie de langues en ligne depuis Centre Tinejdad, Errachidia, Maroc.",
    heroSubtitleAr: "أكاديمية لغات عبر الإنترنت من مركز تنجداد، الرشيدية، المغرب.",
    sofiaBioEn: "",
    sofiaBioFr: "",
    sofiaBioAr: "",
    methodologyEn: "",
    methodologyFr: "",
    methodologyAr: "",
    contactEmail: "contact@sofialanguages.com",
    contactPhone: "+212 725 99 60 50",
    whatsappNumber: "212725996050",
    locationText: "Centre Tinejdad, Errachidia, Morocco",
    instagramHandle: "sophia.association",
    facebookName: "Sophia Association",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        user={user}
        brandName={safeSettings.brandName}
        logoUrl={safeSettings.logoUrl}
      />
      <HomeClient
        initialSettings={safeSettings as Record<string, unknown>}
        initialLanguages={languages as unknown as Array<Record<string, unknown>>}
        initialCourses={courses as never}
        initialTestimonials={testimonials as unknown as Array<Record<string, unknown>>}
        initialFaqs={faqs as unknown as Array<Record<string, unknown>>}
      />
      <Footer
        brandName={safeSettings.brandName}
        logoUrl={safeSettings.logoUrl}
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
