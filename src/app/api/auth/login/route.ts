import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
});

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    let user;
    try {
      user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        // Fallback: check if any existing record has mixed-case email in SQLite
        const allMatches = await prisma.user.findMany({
          where: { email: { equals: email } },
          take: 1,
        });
        user = allMatches[0] ?? null;
      }
    } catch (dbError) {
      console.error("Database connection error during login:", dbError);
      return NextResponse.json(
        { error: "Authentication service unavailable. Please try again shortly." },
        { status: 503 }
      );
    }

    if (!user) {
      return NextResponse.json(
        { error: "Account not found. Please check your email address or register." },
        { status: 404 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Your account is currently deactivated. Please contact Sofia." },
        { status: 403 }
      );
    }

    const passwordValid = await verifyPassword(password, user.passwordHash);
    if (!passwordValid) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    const role = user.role === "ADMIN" ? "ADMIN" : "STUDENT";
    const token = await signSessionToken({
      userId: user.id,
      role,
      email: user.email,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        preferredLang: user.preferredLang,
        role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Authentication service unavailable. Please try again." },
      { status: 500 }
    );
  }
}
