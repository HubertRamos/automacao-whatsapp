import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../../lib/db/prisma";

export const runtime = "nodejs";

 type MetaMessage = {
  id?: string;
  from?: string;
  timestamp?: string;
  type?: string;
  text?: { body?: string };
  button?: { text?: string };
  interactive?: { button_reply?: { title?: string }; list_reply?: { title?: string } };
};

type MetaChange = {
  field?: string;
  value?: {
    metadata?: { phone_number_id?: string; display_phone_number?: string };
    contacts?: Array<{ wa_id?: string; profile?: { name?: string } }>;
    messages?: MetaMessage[];
  };
};

function messageText(message: MetaMessage) {
  return message.text?.body
    ?? message.button?.text
    ?? message.interactive?.button_reply?.title
    ?? message.interactive?.list_reply?.title
    ?? (message.type ? `[Mensagem do tipo ${message.type}]` : "[Mensagem recebida]");
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

  if (mode === "subscribe" && expected && token === expected && challenge) {
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return NextResponse.json({ error: "Verificação do webhook inválida." }, { status: 403 });
}

export async function POST(request: Request) {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) return NextResponse.json({ error: "Webhook não configurado." }, { status: 503 });

  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  if (!signature?.startsWith("sha256=")) {
    return NextResponse.json({ error: "Assinatura ausente." }, { status: 401 });
  }

  const expected = `sha256=${createHmac("sha256", appSecret).update(rawBody).digest("hex")}`;
  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (receivedBuffer.length !== expectedBuffer.length || !timingSafeEqual(receivedBuffer, expectedBuffer)) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  let payload: { entry?: Array<{ changes?: MetaChange[] }> };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.field && change.field !== "messages") continue;
      const value = change.value;
      const phoneNumberId = value?.metadata?.phone_number_id;
      if (!phoneNumberId) continue;

      const connection = await db.whatsAppConnection.findUnique({
        where: { phoneNumberId },
        select: { businessId: true, status: true },
      });
      if (!connection || connection.status !== "connected") continue;

      for (const message of value?.messages ?? []) {
        if (!message.id || !message.from) continue;
        const phoneE164 = message.from.startsWith("+") ? message.from : `+${message.from}`;
        const contact = value?.contacts?.find((item) => item.wa_id === message.from);
        const customer = await db.customer.upsert({
          where: { businessId_phoneE164: { businessId: connection.businessId, phoneE164 } },
          update: contact?.profile?.name ? { displayName: contact.profile.name } : {},
          create: {
            businessId: connection.businessId,
            phoneE164,
            displayName: contact?.profile?.name ?? null,
          },
        });

        let conversation = await db.conversation.findFirst({
          where: { businessId: connection.businessId, customerId: customer.id, status: "open" },
          orderBy: { updatedAt: "desc" },
        });
        if (!conversation) {
          conversation = await db.conversation.create({
            data: { businessId: connection.businessId, customerId: customer.id },
          });
        }

        try {
          await db.message.create({
            data: {
              businessId: connection.businessId,
              conversationId: conversation.id,
              direction: "inbound",
              senderType: "customer",
              body: messageText(message),
              providerMessageId: message.id,
              ...(message.timestamp ? { createdAt: new Date(Number(message.timestamp) * 1000) } : {}),
            },
          });
          await db.conversation.update({
            where: { id: conversation.id },
            data: { lastMessageAt: new Date() },
          });
        } catch (error) {
          // Meta retries webhook deliveries; the unique provider ID makes processing idempotent.
          if (!(typeof error === "object" && error !== null && "code" in error && error.code === "P2002")) throw error;
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
