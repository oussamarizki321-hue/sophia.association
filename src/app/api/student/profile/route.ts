import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hashPassword } from "@/lib/auth";

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  preferredLang: z.enum(["en", "fr", "ar"]),
  newPassword: z.string().min(6).max(100).optional().or(z.literal("")),
});

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const data: {
      fullName: string;
      phone: string | null;
      preferredLang: string;
      passwordHash?: string;
    } = {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone || null,
      preferredLang: parsed.data.preferredLang,
    };

    if (parsed.data.newPassword) {
      data.passwordHash = await hashPassword(parsed.data.newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        preferredLang: true,
        role: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
