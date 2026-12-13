import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";

const accessCodeSchema = z.object({
  code: z.string().min(1, "Access code is required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = accessCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Access code is required." },
        { status: 400 }
      );
    }

    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { adminAccessCodeHash: true },
    });

    if (!settings?.adminAccessCodeHash) {
      return NextResponse.json(
        { error: "Administrator access code is not configured." },
        { status: 500 }
      );
    }

    const valid = await verifyPassword(
      parsed.data.code,
      settings.adminAccessCodeHash
    );
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid administrator access code." },
        { status: 401 }
      );
    }

    const admin = await prisma.user.findFirst({
      where: { role: "ADMIN", isActive: true },
    });

    if (!admin) {
      return NextResponse.json(
        { error: "No active administrator account found." },
        { status: 403 }
      );
    }

    const token = await signSessionToken({
      userId: admin.id,
      role: "ADMIN",
      email: admin.email,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      ok: true,
      admin: {
        id: admin.id,
        username: admin.username,
        fullName: admin.fullName,
      },
    });
  } catch (error) {
    console.error("Access code login error:", error);
    return NextResponse.json(
      { error: "Verification failed." },
      { status: 500 }
    );
  }
}
