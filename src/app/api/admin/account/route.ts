import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin, verifyPassword } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const accountSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newUsername: z.string().trim().min(3).max(50).toLowerCase().optional(),
  newEmail: z.string().trim().email().toLowerCase().optional(),
  fullName: z.string().trim().min(2).max(100).optional(),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(100).optional().or(z.literal("")),
});

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = accountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const dbAdmin = await prisma.user.findUnique({ where: { id: admin.id } });
    if (!dbAdmin || !(await verifyPassword(parsed.data.currentPassword, dbAdmin.passwordHash))) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 403 }
      );
    }

    if (parsed.data.newUsername && parsed.data.newUsername !== dbAdmin.username) {
      const taken = await prisma.user.findUnique({
        where: { username: parsed.data.newUsername },
      });
      if (taken) {
        return NextResponse.json(
          { error: "Username is already taken." },
          { status: 409 }
        );
      }
    }

    const updateData: {
      username?: string;
      email?: string;
      fullName?: string;
      passwordHash?: string;
    } = {};

    if (parsed.data.newUsername) updateData.username = parsed.data.newUsername;
    if (parsed.data.newEmail) updateData.email = parsed.data.newEmail;
    if (parsed.data.fullName) updateData.fullName = parsed.data.fullName;
    if (parsed.data.newPassword) {
      updateData.passwordHash = await hashPassword(parsed.data.newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: admin.id },
      data: updateData,
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json({ admin: updated });
  } catch (error) {
    return handleAdminError(error);
  }
}
