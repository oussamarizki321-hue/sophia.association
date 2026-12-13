import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";
import { createNotification } from "@/lib/notifications";
import { formatMoroccoDateTime } from "@/lib/timezone";

const updateBookingSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "APPROVED",
      "REJECTED",
      "CANCELLED",
      "RESCHEDULED",
      "COMPLETED",
    ])
    .optional(),
  meetingLink: z.string().trim().optional().nullable(),
  teacherNotes: z.string().trim().optional().nullable(),
  paymentStatus: z.enum(["PENDING", "PAID", "WAIVED"]).optional(),
  rescheduleDateStr: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  rescheduleTimeStr: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid booking update" }, { status: 400 });
    }

    const existing = await prisma.liveBooking.findUnique({
      where: { id },
      include: { student: true, slot: true, language: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (parsed.data.rescheduleDateStr && parsed.data.rescheduleTimeStr) {
      const newStart = new Date(
        `${parsed.data.rescheduleDateStr}T${parsed.data.rescheduleTimeStr}:00+01:00`
      );
      const durationMs =
        existing.slot.endTime.getTime() - existing.slot.startTime.getTime();
      const newEnd = new Date(newStart.getTime() + durationMs);
      await prisma.availabilitySlot.update({
        where: { id: existing.slotId },
        data: { startTime: newStart, endTime: newEnd },
      });
    }

    const updated = await prisma.liveBooking.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.meetingLink !== undefined
          ? { meetingLink: parsed.data.meetingLink || null }
          : {}),
        ...(parsed.data.teacherNotes !== undefined
          ? { teacherNotes: parsed.data.teacherNotes || null }
          : {}),
        ...(parsed.data.paymentStatus
          ? { paymentStatus: parsed.data.paymentStatus }
          : {}),
      },
      include: { student: true, slot: true, language: true },
    });

    if (
      parsed.data.status === "CANCELLED" ||
      parsed.data.status === "REJECTED"
    ) {
      await prisma.availabilitySlot.update({
        where: { id: existing.slotId },
        data: { isAvailable: true },
      });
    }

    const whenEn = formatMoroccoDateTime(updated.slot.startTime, "en");
    const whenFr = formatMoroccoDateTime(updated.slot.startTime, "fr");
    const whenAr = formatMoroccoDateTime(updated.slot.startTime, "ar");

    if (parsed.data.status === "APPROVED") {
      await createNotification({
        userId: updated.studentId,
        type: "BOOKING_APPROVED",
        titleEn: "Live Lesson Approved!",
        titleFr: "Cours en direct approuvé !",
        titleAr: "تمت الموافقة على درسك المباشر!",
        messageEn: `Your ${updated.language.nameEn} session on ${whenEn} is confirmed. Check your dashboard for the meeting link.`,
        messageFr: `Votre séance de ${updated.language.nameFr} du ${whenFr} est confirmée. Le lien est disponible dans votre espace.`,
        messageAr: `تم تأكيد حصتك في ${updated.language.nameAr} بتاريخ ${whenAr}. رابط الاجتماع متاح في لوحتك.`,
        linkUrl: "/dashboard",
        emailTo: updated.student.email,
      });
    } else if (
      parsed.data.status === "REJECTED" ||
      parsed.data.status === "CANCELLED"
    ) {
      await createNotification({
        userId: updated.studentId,
        type: "BOOKING_REJECTED",
        titleEn: "Live Lesson Update",
        titleFr: "Mise à jour de votre réservation",
        titleAr: "تحديث بخصوص حجز الدرس المباشر",
        messageEn: `Your booking for ${whenEn} was ${parsed.data.status.toLowerCase()}. ${updated.teacherNotes || "Please select another time slot."}`,
        messageFr: `Votre réservation du ${whenFr} a été ${parsed.data.status === "REJECTED" ? "refusée" : "annulée"}. ${updated.teacherNotes || ""}`,
        messageAr: `تم ${parsed.data.status === "REJECTED" ? "رفض" : "إلغاء"} حجزك بتاريخ ${whenAr}. ${updated.teacherNotes || ""}`,
        linkUrl: "/live-lessons",
        emailTo: updated.student.email,
      });
    }

    return NextResponse.json({ booking: updated });
  } catch (error) {
    return handleAdminError(error);
  }
}
