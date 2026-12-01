import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../lib/db/prisma";
import { createSession } from "../../../../lib/auth/session";

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = credentialsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Informe um e-mail e uma senha válidos." }, { status: 400 });
  }

  try {
    const email = parsed.data.email.toLowerCase();
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true, business: { select: { status: true } } },
    });

    if (!user || !(await compare(parsed.data.password, user.passwordHash))) {
      return NextResponse.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
    }

    if (user.business && user.business.status !== "active") {
      return NextResponse.json({ error: "O acesso desta empresa está suspenso." }, { status: 403 });
    }

    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Falha no login local:", error);
    return NextResponse.json(
      { error: "A autenticação ainda não está configurada. Confira o banco local e AUTH_SECRET." },
      { status: 503 },
    );
  }
}
