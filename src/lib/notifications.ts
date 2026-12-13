import { prisma } from "./prisma";
import { sendEmailIfConfigured } from "./mailer";

export async function createNotification(params: {
  userId: string;
  type:
    | "REGISTRATION"
    | "BOOKING_CREATED"
    | "BOOKING_APPROVED"
    | "BOOKING_REJECTED"
    | "UPCOMING_LESSON"
    | "NEW_LESSON"
    | "ANNOUNCEMENT";
  titleEn: string;
  titleFr: string;
  titleAr: string;
  messageEn: string;
  messageFr: string;
  messageAr: string;
  linkUrl?: string;
  emailTo?: string;
}) {
  const notification = await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      titleEn: params.titleEn,
      titleFr: params.titleFr,
      titleAr: params.titleAr,
      messageEn: params.messageEn,
      messageFr: params.messageFr,
      messageAr: params.messageAr,
      linkUrl: params.linkUrl,
    },
  });

  if (params.emailTo) {
    await sendEmailIfConfigured({
      to: params.emailTo,
      subject: `SOFIA LANGUAGES — ${params.titleEn}`,
      html: `<div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
        <h2 style="color:#0F172A;">${params.titleEn}</h2>
        <p style="color:#334155;line-height:1.6;">${params.messageEn}</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;" />
        <p style="color:#64748b;font-size:12px;">SOFIA LANGUAGES • Errachidia, Morocco</p>
      </div>`,
    });
  }

  return notification;
}
