import { redirect } from "next/navigation";
import { db } from "../../../lib/db/prisma";
import { getSessionUserId } from "../../../lib/auth/session";
import CompanySettingsForm from "./CompanySettingsForm";

export const dynamic = "force-dynamic";

export default async function CompanyPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { business: { select: { id: true, name: true, settings: true, status: true } } },
  });
  if (!user?.business) redirect("/dashboard");
  if (user.business.status !== "active") redirect("/login");
  const settings = user.business.settings;
  return <CompanySettingsForm initial={{
    name: user.business.name,
    businessDescription: settings?.businessDescription ?? "",
    assistantName: settings?.assistantName ?? "Assistente",
    assistantTone: settings?.assistantTone ?? "friendly",
    timezone: settings?.timezone ?? "America/Sao_Paulo",
  }} />;
}
