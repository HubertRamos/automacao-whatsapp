import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../lib/db/prisma";
import { getRequestSessionUserId } from "../../../../lib/auth/session";
import { decryptWhatsAppToken } from "../../../../lib/whatsapp/crypto";

export const runtime = "nodejs";

const schema = z.object({
  to: z.string().trim().regex(/^\+?[1-9]\d{7,14}$/),
  text: z.string().trim().min(1).max(4096),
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
  if (!parsed.success) return NextResponse.json({ error: "Informe um telefone internacional e uma mensagem válida." }, { status: 400 });

  const connection = await db.whatsAppConnection.findUnique({ where: { businessId: user.businessId } });
  if (!connection?.encryptedAccessToken || !connection.phoneNumberId) {
    return NextResponse.json({ error: "WhatsApp ainda não foi conectado." }, { status: 409 });
  }

  const version = process.env.WHATSAPP_GRAPH_API_VERSION;
  if (!version || !/^v\d+\.\d+$/.test(version)) {
    return NextResponse.json({ error: "WHATSAPP_GRAPH_API_VERSION não configurada no servidor." }, { status: 503 });
  }

  let accessToken: string;
  try {
    accessToken = decryptWhatsAppToken(connection.encryptedAccessToken);
  } catch {
    return NextResponse.json({ error: "Não foi possível ler as credenciais. Salve novamente o token da Meta." }, { status: 503 });
  }

  const recipient = parsed.data.to.replace(/^\+/, "");
  const graphResponse = await fetch(`https://graph.facebook.com/${version}/${connection.phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipient,
      type: "text",
      text: { preview_url: false, body: parsed.data.text },
    }),
    cache: "no-store",
  }).catch(() => null);

  if (!graphResponse) return NextResponse.json({ error: "Falha ao comunicar com a API da Meta." }, { status: 502 });
  const result = await graphResponse.json().catch(() => ({}));
  if (!graphResponse.ok) {
    return NextResponse.json({ error: result.error?.message || "A Meta recusou o envio da mensagem." }, { status: graphResponse.status >= 400 && graphResponse.status < 500 ? 400 : 502 });
  }

  const phoneE164 = recipient.startsWith("+") ? recipient : `+${recipient}`;
  const customer = await db.customer.upsert({
    where: { businessId_phoneE164: { businessId: user.businessId, phoneE164 } },
    create: { businessId: user.businessId, phoneE164 },
    update: {},
  });
  let conversation = await db.conversation.findFirst({
    where: { businessId: user.businessId, customerId: customer.id, status: "open" },
    orderBy: { updatedAt: "desc" },
  });
  if (!conversation) conversation = await db.conversation.create({ data: { businessId: user.businessId, customerId: customer.id } });
  const providerMessageId = result.messages?.[0]?.id || null;
  const message = await db.message.create({
    data: { businessId: user.businessId, conversationId: conversation.id, direction: "outbound", senderType: "user", body: parsed.data.text, providerMessageId },
  });
  await db.conversation.update({ where: { id: conversation.id }, data: { lastMessageAt: message.createdAt } });
  await db.whatsAppConnection.update({ where: { id: connection.id }, data: { status: "connected" } });
  return NextResponse.json({ success: true, messageId: providerMessageId });
}
