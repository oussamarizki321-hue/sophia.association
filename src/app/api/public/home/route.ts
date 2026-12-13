import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settings, languages, courses, testimonials, faqs] = await Promise.all([
      prisma.siteSettings.findUnique({
        where: { id: "default" },
        select: {
          brandName: true,
          logoUrl: true,
          sloganEn: true,
          sloganFr: true,
          sloganAr: true,
          heroTitleEn: true,
          heroTitleFr: true,
          heroTitleAr: true,
          heroSubtitleEn: true,
          heroSubtitleFr: true,
          heroSubtitleAr: true,
          sofiaBioEn: true,
          sofiaBioFr: true,
          sofiaBioAr: true,
          methodologyEn: true,
          methodologyFr: true,
          methodologyAr: true,
          contactEmail: true,
          contactPhone: true,
          whatsappNumber: true,
          locationText: true,
          instagramHandle: true,
          facebookName: true,
        },
      }),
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

    return NextResponse.json(
      { settings, languages, courses, testimonials, faqs },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Public home API error:", error);
    return NextResponse.json({ error: "Failed to load site data" }, { status: 500 });
  }
}
