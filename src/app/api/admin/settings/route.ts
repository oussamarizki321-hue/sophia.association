import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();

    const allowedKeys = [
      "brandName",
      "sloganEn",
      "sloganFr",
      "sloganAr",
      "heroTitleEn",
      "heroTitleFr",
      "heroTitleAr",
      "heroSubtitleEn",
      "heroSubtitleFr",
      "heroSubtitleAr",
      "sofiaBioEn",
      "sofiaBioFr",
      "sofiaBioAr",
      "methodologyEn",
      "methodologyFr",
      "methodologyAr",
      "contactEmail",
      "contactPhone",
      "whatsappNumber",
      "locationText",
      "instagramHandle",
      "facebookName",
      "defaultLivePriceMad",
      "paymentInstructionsEn",
      "paymentInstructionsFr",
      "paymentInstructionsAr",
      "paymentGatewayEnabled",
    ] as const;

    const data: Record<string, unknown> = {};
    for (const key of allowedKeys) {
      if (body[key] !== undefined) {
        data[key] = body[key];
      }
    }

    const settings = await prisma.siteSettings.update({
      where: { id: "default" },
      data,
    });

    return NextResponse.json({ settings });
  } catch (error) {
    return handleAdminError(error);
  }
}
