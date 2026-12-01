import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../lib/db/prisma";
import { getRequestSessionUserId } from "../../../../lib/auth/session";
import { encryptWhatsAppToken } from "../../../../lib/whatsapp/crypto";

export const runtime = "nodejs";

const schema = z.object({
  phoneNumberId: z.string().trim().min(3).max(100),
  wabaId: z.string().trim().max(100).optional().or(z.literal("")),
  displayPhone: z.string().trim().max(40).optional().or(z.literal("")),
  accessToken: z.string().trim().min(20).max(5000),
});

export async function POST(request: NextRequest) {
  const userId = await getRequestSessionUserId(request);
  if (!userId) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { businessId: true, role: true, business: { select: { status: true } } },
  });
  if (!user?.businessId || user.role === "platform_admin" || user.business?.status !== "active") {
    return NextResponse.json({ error: "Acesso não autorizado." }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Confira os dados informados." }, { status: 400 });

  const { phoneNumberId, wabaId, displayPhone, accessToken } = parsed.data;
  const existing = await db.whatsAppConnection.findUnique({ where: { businessId: user.businessId } });
  const conflicting = await db.whatsAppConnection.findUnique({ where: { phoneNumberId } });
  if (conflicting && conflicting.businessId !== user.businessId) {
    return NextResponse.json({ error: "Este número já está vinculado a outra empresa." }, { status: 409 });
  }

  const encryptedAccessToken = encryptWhatsAppToken(accessToken);
  const connection = await db.whatsAppConnection.upsert({
    where: { businessId: user.businessId },
    create: { businessId: user.businessId, phoneNumberId, wabaId: wabaId || null, displayPhone: displayPhone || null, encryptedAccessToken, status: "pending" },
    update: { phoneNumberId, wabaId: wabaId || null, displayPhone: displayPhone || null, encryptedAccessToken, status: "pending" },
    select: { id: true, phoneNumberId: true, wabaId: true, displayPhone: true, status: true },
  });
  return NextResponse.json({ connection });
}

export async function DELETE(request: NextRequest) {
  const userId = await getRequestSessionUserId(request);
  if (!userId) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  const user = await db.user.findUnique({ where: { id: userId }, select: { businessId: true, role: true } });
  if (!user?.businessId || user.role === "platform_admin") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 403 });
  await db.whatsAppConnection.deleteMany({ where: { businessId: user.businessId } });
  return NextResponse.json({ success: true });
}
