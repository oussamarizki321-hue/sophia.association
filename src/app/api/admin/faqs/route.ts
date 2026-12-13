import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const schema = z.object({
  orderIndex: z.number().int().default(1),
  questionEn: z.string().trim().min(3),
  questionFr: z.string().trim().min(3),
  questionAr: z.string().trim().min(3),
  answerEn: z.string().trim().min(3),
  answerFr: z.string().trim().min(3),
  answerAr: z.string().trim().min(3),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid FAQ" }, { status: 400 });
    }
    const faq = await prisma.faqItem.create({ data: parsed.data });
    return NextResponse.json({ faq }, { status: 201 });
  } catch (error) {
    return handleAdminError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await prisma.faqItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminError(error);
  }
}
