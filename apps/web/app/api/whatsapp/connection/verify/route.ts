import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../../lib/db/prisma";
import { getRequestSessionUserId } from "../../../../../lib/auth/session";
import { decryptWhatsAppToken } from "../../../../../lib/whatsapp/crypto";

export const runtime = "nodejs";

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

  const connection = await db.whatsAppConnection.findUnique({ where: { businessId: user.businessId } });
  if (!connection?.encryptedAccessToken) return NextResponse.json({ error: "Salve as credenciais antes de validar." }, { status: 409 });
  const version = process.env.WHATSAPP_GRAPH_API_VERSION;
  if (!version || !/^v\d+\.\d+$/.test(version)) {
    return NextResponse.json({ error: "Configure WHATSAPP_GRAPH_API_VERSION no servidor." }, { status: 503 });
  }

  let token: string;
  try {
    token = decryptWhatsAppToken(connection.encryptedAccessToken);
  } catch {
    return NextResponse.json({ error: "Token armazenado inválido. Salve novamente as credenciais." }, { status: 503 });
  }

  const response = await fetch(`https://graph.facebook.com/${version}/${connection.phoneNumberId}?fields=id,display_phone_number,verified_name`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);
  if (!response) return NextResponse.json({ error: "Não foi possível alcançar a API da Meta." }, { status: 502 });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.id !== connection.phoneNumberId) {
    return NextResponse.json({ error: result.error?.message || "A Meta não confirmou este número. Confira o Phone Number ID e as permissões do token." }, { status: 400 });
  }

  await db.whatsAppConnection.update({
    where: { id: connection.id },
    data: { status: "connected", displayPhone: result.display_phone_number || connection.displayPhone },
  });
  return NextResponse.json({ success: true, displayPhone: result.display_phone_number || connection.displayPhone, verifiedName: result.verified_name || null });
}
