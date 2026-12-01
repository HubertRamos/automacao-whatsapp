import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../../lib/db/prisma";
import { getSessionUserId } from "../../../../../lib/auth/session";

const schema = z.object({ status: z.enum(["active", "suspended"]) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Acesso não autorizado." }, { status: 403 });
  const actor = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (actor?.role !== "platform_admin") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requisição inválida." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Status inválido." }, { status: 400 });
  const { id } = await context.params;
  const result = await db.business.updateMany({ where: { id }, data: { status: parsed.data.status } });
  if (!result.count) return NextResponse.json({ error: "Empresa não encontrada." }, { status: 404 });
  return NextResponse.json({ ok: true, status: parsed.data.status });
}
