import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const createQuizSchema = z.object({
  courseId: z.string().min(1),
  titleEn: z.string().trim().min(2),
  titleFr: z.string().trim().min(2),
  titleAr: z.string().trim().min(2),
  descriptionEn: z.string().trim().default("Assessment quiz"),
  descriptionFr: z.string().trim().default("Quiz d'évaluation"),
  descriptionAr: z.string().trim().default("اختبار تقييمي"),
  passingScore: z.number().int().min(10).max(100).default(70),
  questions: z
    .array(
      z.object({
        questionEn: z.string().trim().min(2),
        questionFr: z.string().trim().min(2),
        questionAr: z.string().trim().min(2),
        options: z.array(
          z.object({
            en: z.string().trim().min(1),
            fr: z.string().trim().min(1),
            ar: z.string().trim().min(1),
          })
        ).min(2),
        correctIndex: z.number().int().min(0),
        explanationEn: z.string().optional(),
        explanationFr: z.string().optional(),
        explanationAr: z.string().optional(),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createQuizSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid quiz data" },
        { status: 400 }
      );
    }

    const quiz = await prisma.quiz.create({
      data: {
        courseId: parsed.data.courseId,
        titleEn: parsed.data.titleEn,
        titleFr: parsed.data.titleFr,
        titleAr: parsed.data.titleAr,
        descriptionEn: parsed.data.descriptionEn,
        descriptionFr: parsed.data.descriptionFr,
        descriptionAr: parsed.data.descriptionAr,
        passingScore: parsed.data.passingScore,
        isPublished: true,
        questions: {
          create: parsed.data.questions.map((q, idx) => ({
            orderIndex: idx + 1,
            questionEn: q.questionEn,
            questionFr: q.questionFr,
            questionAr: q.questionAr,
            optionsJson: JSON.stringify(q.options),
            correctIndex: q.correctIndex,
            explanationEn: q.explanationEn || null,
            explanationFr: q.explanationFr || null,
            explanationAr: q.explanationAr || null,
          })),
        },
      },
      include: { questions: true, course: { include: { language: true } } },
    });

    return NextResponse.json({ quiz }, { status: 201 });
  } catch (error) {
    return handleAdminError(error);
  }
}
