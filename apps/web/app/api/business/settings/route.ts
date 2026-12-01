import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../lib/db/prisma";
import { getSessionUserId } from "../../../../lib/auth/session";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  businessDescription: z.string().trim().max(1000).optional().default(""),
  assistantName: z.string().trim().min(2).max(60),
  assistantTone: z.enum(["friendly", "professional", "casual"]),
  timezone: z.string().trim().min(3).max(80),
});

export async function PATCH(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Confira os campos informados." }, { status: 400 });

  const user = await db.user.findUnique({ where: { id: userId }, select: { businessId: true } });
  if (!user?.businessId) return NextResponse.json({ error: "Usuário sem empresa vinculada." }, { status: 403 });

  const { name, businessDescription, assistantName, assistantTone, timezone } = parsed.data;
  await db.$transaction([
    db.business.update({ where: { id: user.businessId }, data: { name } }),
    db.businessSettings.upsert({
      where: { businessId: user.businessId },
      update: { businessDescription, assistantName, assistantTone, timezone },
      create: { businessId: user.businessId, businessDescription, assistantName, assistantTone, timezone },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
