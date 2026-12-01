import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const business = await prisma.business.upsert({
    where: { slug: "empresa-demo" },
    update: {},
    create: {
      name: "Empresa de demonstração",
      slug: "empresa-demo",
      settings: { create: { assistantName: "Assistente", assistantTone: "friendly" } },
    },
  });

  console.log(`Banco local preparado. Empresa de demonstração: ${business.name} (${business.id})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
