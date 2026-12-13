import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const langSchema = z.object({
  descriptionEn: z.string().trim().min(5).optional(),
  descriptionFr: z.string().trim().min(5).optional(),
  descriptionAr: z.string().trim().min(5).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = langSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid language update" }, { status: 400 });
    }

    const language = await prisma.language.update({
      where: { id },
      data: parsed.data,
    });
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath(`/languages/${language.slug}`);
    return NextResponse.json({ language });
  } catch (error) {
    return handleAdminError(error);
  }
}
