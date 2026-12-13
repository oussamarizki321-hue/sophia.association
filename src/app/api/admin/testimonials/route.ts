import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const schema = z.object({
  studentName: z.string().trim().min(2),
  roleOrCity: z.string().trim().min(2),
  quoteEn: z.string().trim().min(5),
  quoteFr: z.string().trim().min(5),
  quoteAr: z.string().trim().min(5),
  rating: z.number().int().min(1).max(5).default(5),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid testimonial" }, { status: 400 });
    }
    const testimonial = await prisma.testimonial.create({ data: parsed.data });
    return NextResponse.json({ testimonial }, { status: 201 });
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
    await prisma.testimonial.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminError(error);
  }
}
