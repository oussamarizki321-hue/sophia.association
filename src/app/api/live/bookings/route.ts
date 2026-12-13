import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { formatMoroccoDateTime } from "@/lib/timezone";

const bookingSchema = z.object({
  slotId: z.string().min(1),
  languageId: z.string().min(1),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  studentNotes: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to book a live lesson." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking data" },
        { status: 400 }
      );
    }

    const { slotId, languageId, level, studentNotes } = parsed.data;

    // Atomic transaction to prevent double booking
    const result = await prisma.$transaction(async (tx) => {
      const slot = await tx.availabilitySlot.findUnique({
        where: { id: slotId },
        include: { booking: true },
      });

      if (!slot || !slot.isAvailable || slot.booking) {
        throw new Error("SLOT_UNAVAILABLE");
      }

      if (slot.startTime <= new Date()) {
        throw new Error("SLOT_PAST");
      }

      const booking = await tx.liveBooking.create({
        data: {
          studentId: user.id,
          slotId,
          languageId,
          level,
          studentNotes: studentNotes || null,
          status: "PENDING",
          paymentStatus: "PENDING",
        },
        include: {
          slot: true,
          language: true,
        },
      });

      await tx.availabilitySlot.update({
        where: { id: slotId },
        data: { isAvailable: false },
      });

      return booking;
    });

    const whenEn = formatMoroccoDateTime(result.slot.startTime, "en");
    const whenFr = formatMoroccoDateTime(result.slot.startTime, "fr");
    const whenAr = formatMoroccoDateTime(result.slot.startTime, "ar");

    await createNotification({
      userId: user.id,
      type: "BOOKING_CREATED",
      titleEn: "Live Lesson Request Received",
      titleFr: "Demande de cours en direct reçue",
      titleAr: "تم استلام طلب حجز الدرس المباشر",
      messageEn: `Your ${result.language.nameEn} (${level}) request for ${whenEn} is pending Sofia's approval.`,
      messageFr: `Votre demande de ${result.language.nameFr} (${level}) pour le ${whenFr} est en attente de validation.`,
      messageAr: `طلبك لحصة ${result.language.nameAr} بتاريخ ${whenAr} قيد مراجعة الأستاذة صوفيا.`,
      linkUrl: "/dashboard",
      emailTo: user.email,
    });

    return NextResponse.json({ booking: result }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "SLOT_UNAVAILABLE") {
      return NextResponse.json(
        { error: "This time slot has just been booked. Please choose another." },
        { status: 409 }
      );
    }
    if (error instanceof Error && error.message === "SLOT_PAST") {
      return NextResponse.json(
        { error: "This time slot is in the past." },
        { status: 400 }
      );
    }
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "Failed to submit booking." },
      { status: 500 }
    );
  }
}
