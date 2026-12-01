import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../lib/db/prisma";
import { getSessionUserId } from "../../../../lib/auth/session";

export const dynamic = "force-dynamic";

async function requirePlatformAdmin() {
  const userId = await getSessionUserId();
  if (!userId) return null;
  const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  return user?.role === "platform_admin" ? userId : null;
}

const schema = z.object({
  businessName: z.string().trim().min(2).max(120),
  adminName: z.string().trim().min(2).max(120),
  adminEmail: z.string().trim().email().max(254),
  adminPassword: z.string().min(12).max(200),
});

function makeSlug(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "empresa";
}

export async function GET() {
  if (!(await requirePlatformAdmin())) return NextResponse.json({ error: "Acesso não autorizado." }, { status: 403 });
  const businesses = await db.business.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, slug: true, status: true, createdAt: true, users: { select: { id: true, fullName: true, email: true, role: true }, orderBy: { createdAt: "asc" } } },
  });
  return NextResponse.json({ businesses });
}

export async function POST(request: Request) {
  if (!(await requirePlatformAdmin())) return NextResponse.json({ error: "Acesso não autorizado." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requisição inválida." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Confira os dados. A senha precisa ter pelo menos 12 caracteres." }, { status: 400 });

  const { businessName, adminName, adminEmail, adminPassword } = parsed.data;
  const email = adminEmail.toLowerCase();
  const existingUser = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existingUser) return NextResponse.json({ error: "Este e-mail já está cadastrado." }, { status: 409 });

  const baseSlug = makeSlug(businessName);
  let slug = baseSlug;
  for (let suffix = 2; await db.business.findUnique({ where: { slug }, select: { id: true } }); suffix++) {
    slug = `${baseSlug}-${suffix}`;
  }

  const passwordHash = await hash(adminPassword, 12);
  const business = await db.business.create({
    data: {
      name: businessName,
      slug,
      status: "active",
      settings: { create: { assistantName: "Assistente", assistantTone: "friendly" } },
      users: { create: { email, fullName: adminName, passwordHash, role: "owner" } },
    },
    select: { id: true, name: true, slug: true, status: true },
  });
  return NextResponse.json({ business }, { status: 201 });
}
