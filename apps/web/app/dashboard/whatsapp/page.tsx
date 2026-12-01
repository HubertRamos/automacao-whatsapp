import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "../../../lib/db/prisma";
import { getSessionUserId } from "../../../lib/auth/session";
import ConnectionForm from "./ConnectionForm";

export const dynamic = "force-dynamic";

export default async function WhatsAppSettingsPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      businessId: true,
      role: true,
      business: {
        select: {
          name: true,
          whatsappConnection: { select: { displayPhone: true, status: true, phoneNumberId: true, wabaId: true } },
        },
      },
    },
  });
  if (!user) redirect("/login");
  if (user.role === "platform_admin" || !user.businessId || !user.business) redirect("/dashboard");

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")).replace(/\/$/, "");
  const webhookUrl = `${appUrl}/api/webhooks/whatsapp`;
  const connection = user.business.whatsappConnection;

  return <main className="dashboard-shell">
    <header className="dashboard-topbar">
      <Link className="auth-brand" href="/dashboard"><span className="brand-mark">W</span> WhatsApp AI</Link>
      <Link className="platform-back" href="/dashboard">← Voltar ao painel</Link>
    </header>
    <section className="dashboard-welcome">
      <p className="eyebrow">CANAIS DE ATENDIMENTO</p>
      <h1>Conexão WhatsApp</h1>
      <p className="auth-description">Conecte o WhatsApp Business de {user.business.name} à plataforma. A conexão com a Meta será finalizada quando sua conta estiver pronta.</p>
    </section>
    <section style={{ marginBottom: 22, padding: 24, background: "linear-gradient(145deg,#141f2b,#0e151e)", border: "1px solid var(--line)", borderRadius: 14 }}>
      <p className="eyebrow">WEBHOOK DA META</p>
      <label style={{ display: "grid", gap: 8, color: "#cbd5df", fontSize: 12 }}>URL para cadastrar no painel Meta<input readOnly value={webhookUrl} /></label>
      <p className="auth-footnote">O token de verificação e o App Secret ficam somente nas variáveis de ambiente do servidor. Assine o campo messages no webhook do produto WhatsApp.</p>
    </section>
    <ConnectionForm initial={connection ? { phoneNumberId: connection.phoneNumberId, wabaId: connection.wabaId || "", displayPhone: connection.displayPhone || "", status: connection.status } : null} />
    <section style={{ marginTop: 22, padding: 24, background: "linear-gradient(145deg,#141f2b,#0e151e)", border: "1px solid var(--line)", borderRadius: 14 }}>
      <p className="eyebrow">ANTES DE CONECTAR</p>
      <ol className="auth-description" style={{ lineHeight: 1.9, paddingLeft: 20 }}>
        <li>Concluir a criação da conta Meta Business.</li>
        <li>Criar o aplicativo em Meta for Developers e adicionar WhatsApp.</li>
        <li>Verificar se o número atual é elegível para coexistência com o aplicativo.</li>
        <li>Concluir o vínculo seguro do número com esta empresa.</li>
      </ol>
      <a className="platform-back" href="https://developers.facebook.com/" target="_blank" rel="noreferrer">Abrir Meta for Developers ↗</a>
      <p className="auth-footnote">Por enquanto, o webhook registra mensagens recebidas. O envio e as respostas automáticas serão ativados somente depois dos testes com a Meta.</p>
    </section>
  </main>;
}
