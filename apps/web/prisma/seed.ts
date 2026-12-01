import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const businessName = process.env.BOOTSTRAP_BUSINESS_NAME?.trim() || "Minha empresa";

  if (!email || !password || password.length < 12) {
    throw new Error("Defina BOOTSTRAP_ADMIN_EMAIL e BOOTSTRAP_ADMIN_PASSWORD (mínimo de 12 caracteres) no apps/web/.env antes de executar db:seed.");
  }

  const business = await prisma.business.upsert({
    where: { slug: "minha-empresa" },
    update: { name: businessName },
    create: {
      name: businessName,
      slug: "minha-empresa",
      settings: { create: { assistantName: "Assistente", assistantTone: "friendly" } },
    },
  });

  const passwordHash = await hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, fullName: "Administrador", businessId: business.id },
    create: { email, passwordHash, fullName: "Administrador", role: "owner", businessId: business.id },
  });

  console.log(`Administrador local preparado: ${user.email}`);
  console.log(`Empresa vinculada: ${business.name}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
