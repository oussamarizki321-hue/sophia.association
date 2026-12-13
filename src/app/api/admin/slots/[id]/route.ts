import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-error";

const patchSlotSchema = z.object({
  priceMad: z.number().min(0).optional(),
  isFree: z.boolean().optional(),
  isTrial: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  notes: z.string().trim().max(200).nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchSlotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid slot update" }, { status: 400 });
    }

    const slot = await prisma.availabilitySlot.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ slot });
  } catch (error) {
    return handleAdminError(error);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await prisma.availabilitySlot.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminError(error);
  }
}
