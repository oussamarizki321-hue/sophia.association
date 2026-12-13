import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const updateStudentSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  phone: z.string().trim().max(30).optional().nullable(),
  preferredLang: z.enum(["en", "fr", "ar"]).optional(),
  isActive: z.boolean().optional(),
  enrollmentAction: z
    .object({
      courseId: z.string().min(1),
      paymentStatus: z.enum(["FREE", "PENDING", "PAID", "WAIVED"]).optional(),
      status: z.enum(["ACTIVE", "COMPLETED", "SUSPENDED"]).optional(),
    })
    .optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateStudentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid student update" }, { status: 400 });
    }

    const { fullName, email, phone, preferredLang, isActive, enrollmentAction } = parsed.data;

    if (enrollmentAction) {
      await prisma.enrollment.upsert({
        where: {
          userId_courseId: { userId: id, courseId: enrollmentAction.courseId },
        },
        update: {
          ...(enrollmentAction.paymentStatus
            ? { paymentStatus: enrollmentAction.paymentStatus }
            : {}),
          ...(enrollmentAction.status ? { status: enrollmentAction.status } : {}),
        },
        create: {
          userId: id,
          courseId: enrollmentAction.courseId,
          paymentStatus: enrollmentAction.paymentStatus || "WAIVED",
          status: enrollmentAction.status || "ACTIVE",
        },
      });
    }

    const student = await prisma.user.update({
      where: { id },
      data: {
        ...(fullName !== undefined ? { fullName } : {}),
        ...(email !== undefined ? { email } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(preferredLang !== undefined ? { preferredLang } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        preferredLang: true,
        isActive: true,
      },
    });

    return NextResponse.json({ student });
  } catch (error) {
    return handleAdminError(error);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await prisma.user.delete({ where: { id, role: "STUDENT" } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminError(error);
  }
}
