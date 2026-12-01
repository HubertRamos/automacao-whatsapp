import { redirect } from "next/navigation";
import { db } from "../../../lib/db/prisma";
import { getSessionUserId } from "../../../lib/auth/session";
import PlatformBusinesses from "./PlatformBusinesses";

export const dynamic = "force-dynamic";

export default async function PlatformPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (user?.role !== "platform_admin") redirect("/dashboard");

  const businesses = await db.business.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, slug: true, status: true, createdAt: true, users: { select: { fullName: true, email: true }, orderBy: { createdAt: "asc" } } },
  });
  return <PlatformBusinesses initialBusinesses={businesses.map((business) => ({
    ...business,
    createdAt: business.createdAt.toISOString(),
    users: business.users.map((item) => ({ fullName: item.fullName ?? "", email: item.email })),
  }))} />;
}
