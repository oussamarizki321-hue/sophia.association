import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie, signSessionToken } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  preferredLang: z.enum(["en", "fr", "ar"]).default("fr"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { fullName, email, password, phone, preferredLang } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        phone: phone || null,
        preferredLang,
        role: "STUDENT",
        isActive: true,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        preferredLang: true,
        role: true,
      },
    });

    await createNotification({
      userId: user.id,
      type: "REGISTRATION",
      titleEn: "Welcome to SOFIA LANGUAGES!",
      titleFr: "Bienvenue chez SOFIA LANGUAGES !",
      titleAr: "مرحباً بك في أكاديمية صوفيا للغات!",
      messageEn:
        "Your student account has been created. Explore our four language programs or book a live lesson with Sofia.",
      messageFr:
        "Votre compte étudiant a été créé. Explorez nos quatre programmes ou réservez un cours en direct avec Sofia.",
      messageAr:
        "تم إنشاء حسابك بنجاح. استكشف برامجنا اللغوية الأربعة أو احجز حصة مباشرة مع صوفيا.",
      linkUrl: "/courses",
      emailTo: user.email,
    });

    const token = await signSessionToken({
      userId: user.id,
      role: "STUDENT",
      email: user.email,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
