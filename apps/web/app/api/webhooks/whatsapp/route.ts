import { NextRequest, NextResponse } from "next/server";
// Meta calls GET to verify the webhook URL during setup.
export function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("hub.mode");
  const token = request.nextUrl.searchParams.get("hub.verify_token");
  const challenge = request.nextUrl.searchParams.get("hub.challenge");
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && verifyToken && token === verifyToken && challenge) return new Response(challenge, { status: 200 });
  return NextResponse.json({ error: "Webhook verification failed" }, { status: 403 });
}
// Do not process POST events until X-Hub-Signature-256 validation is implemented.
export async function POST() {
  return NextResponse.json({ error: "Webhook receiver is disabled until signature validation is configured." }, { status: 501 });
}
