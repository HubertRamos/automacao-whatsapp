import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "../../../lib/db/prisma";
import { getSessionUserId } from "../../../lib/auth/session";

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
          whatsappConnection: { select: { displayPhone: true, status: true, phoneNumberId: true } },
        },
      },
    },
  });
  if (!user) redirect("/login");
  if (user.role === "platform_admin" || !user.businessId || !user.business) redirect("/dashboard");

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")).replace(/\\/$/, "");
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
      <p className="auth-description">Conecte o WhatsApp Business de {user.business.name} à plataforma. A configuração final será concluída quando a conta Meta estiver pronta.</p>
    </section>
    <section className="settings-form">
      <div>
        <p className="eyebrow">STATUS DA CONEXÃO</p>
        <h2 style={{ margin: "8px 0 10px", fontSize: 22 }}>{connection?.status === "connected" ? "Número conectado" : "Aguardando configuração da Meta"}</h2>
        <p className="auth-description">{connection?.displayPhone ? `Número: ${connection.displayPhone}` : "Nenhum número foi vinculado a esta empresa ainda."}</p>
        {connection?.phoneNumberId ? <p className="auth-footnote">ID do número: {connection.phoneNumberId}</p> : null}
      </div>
      <div>
        <label>URL do webhook para cadastrar na Meta</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input readOnly value={webhookUrl} aria-label="URL do webhook" />
        </div>
        <p className="auth-footnote">Use esta URL nas configurações de Webhooks do produto WhatsApp no painel Meta for Developers. O token de verificação será configurado como variável de ambiente no servidor, nunca nesta tela.</p>
      </div>
      <div>
        <p className="eyebrow">PRÓXIMOS PASSOS</p>
        <ol className="auth-description" style={{ lineHeight: 1.9, paddingLeft: 20 }}>
          <li>Concluir a criação da conta Meta Business.</li>
          <li>Criar o aplicativo em Meta for Developers e adicionar WhatsApp.</li>
          <li>Verificar se o número atual é elegível para coexistência com o aplicativo.</li>
          <li>Concluir o vínculo seguro do número com esta empresa.</li>
        </ol>
        <a className="platform-back" href="https://developers.facebook.com/" target="_blank" rel="noreferrer">Abrir Meta for Developers ↗</a>
      </div>
      <p className="auth-footnote">Ainda não enviamos nem respondemos mensagens automaticamente. Isso só será ativado após a conexão e os testes com a Meta.</p>
    </section>
  </main>;
}
