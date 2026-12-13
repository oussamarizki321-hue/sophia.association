import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const createStudentSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(6).max(100),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  preferredLang: z.enum(["en", "fr", "ar"]).default("fr"),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createStudentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid student data" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const student = await prisma.user.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        passwordHash,
        phone: parsed.data.phone || null,
        preferredLang: parsed.data.preferredLang,
        role: "STUDENT",
        isActive: true,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        preferredLang: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (error) {
    return handleAdminError(error);
  }
}
