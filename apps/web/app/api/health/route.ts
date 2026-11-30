import { NextResponse } from "next/server";
export function GET() {
  return NextResponse.json({ status: "ok", service: "whatsapp-ai-web", timestamp: new Date().toISOString() });
}
