import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const attemptSchema = z.object({
  answers: z.array(z.number().int().min(0)),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to take quizzes." }, { status: 401 });
    }

    const { id: quizId } = await context.params;
    const body = await req.json();
    const parsed = attemptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid answers" }, { status: 400 });
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        course: true,
        questions: { orderBy: { orderIndex: "asc" } },
      },
    });

    if (!quiz || !quiz.isPublished) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    if (user.role !== "ADMIN") {
      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: quiz.courseId } },
      });
      if (!enrollment || enrollment.status !== "ACTIVE") {
        return NextResponse.json(
          { error: "Please enroll in this course before taking its quiz." },
          { status: 403 }
        );
      }
    }

    const total = quiz.questions.length;
    if (total === 0) {
      return NextResponse.json({ error: "Quiz has no questions." }, { status: 400 });
    }

    let correctCount = 0;
    const review = quiz.questions.map((q, idx) => {
      const selected = parsed.data.answers[idx] ?? -1;
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) correctCount++;
      return {
        questionId: q.id,
        selected,
        correctIndex: q.correctIndex,
        isCorrect,
        explanationEn: q.explanationEn,
        explanationFr: q.explanationFr,
        explanationAr: q.explanationAr,
      };
    });

    const score = Math.round((correctCount / total) * 100);
    const passed = score >= quiz.passingScore;

    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: user.id,
        quizId: quiz.id,
        score,
        passed,
        answersJson: JSON.stringify(parsed.data.answers),
      },
    });

    return NextResponse.json({
      attempt,
      score,
      passed,
      correctCount,
      total,
      review,
    });
  } catch (error) {
    console.error("Quiz attempt error:", error);
    return NextResponse.json({ error: "Failed to grade quiz" }, { status: 500 });
  }
}
