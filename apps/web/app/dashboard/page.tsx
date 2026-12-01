import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "../../lib/db/prisma";
import { getSessionUserId } from "../../lib/auth/session";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { email: true, fullName: true, role: true, business: { select: { name: true, status: true } } },
  });
  if (!user) redirect("/login");

  if (user.role === "platform_admin") {
    return <main className="dashboard-shell"><header className="dashboard-topbar"><Link className="auth-brand" href="/"><span className="brand-mark">W</span> WhatsApp AI</Link><form action="/auth/signout" method="post"><button className="secondary-button" type="submit">Sair</button></form></header><section className="dashboard-welcome"><p className="eyebrow">ADMINISTRAÇÃO DA PLATAFORMA</p><h1>Olá, {user.fullName || user.email}.</h1><p className="auth-description">Gerencie empresas e acessos da plataforma.</p></section><section className="dashboard-grid"><Link className="module-card module-link" href="/dashboard/plataforma"><span className="module-number">01</span><h3>Empresas</h3><p>Cadastrar empresas, criar administradores e controlar acessos.</p><span className="module-link-arrow">→</span></Link></section></main>;
  }

  if (!user.business) {
    return <main className="auth-shell"><section className="auth-card"><p className="eyebrow">CONTA AUTENTICADA</p><h1>Acesso em preparação.</h1><p className="auth-description">Seu usuário foi autenticado, mas ainda não foi associado a uma empresa. Como o cadastro é assistido, o administrador precisa concluir essa vinculação.</p><form action="/auth/signout" method="post"><button type="submit" className="secondary-button">Sair</button></form></section></main>;
  }
  if (user.business.status !== "active") {
    return <main className="auth-shell"><section className="auth-card"><p className="eyebrow">ACESSO SUSPENSO</p><h1>Entre em contato com o administrador.</h1><p className="auth-description">O acesso desta empresa está temporariamente suspenso.</p><form action="/auth/signout" method="post"><button type="submit" className="secondary-button">Sair</button></form></section></main>;
  }

  return <main className="dashboard-shell">
    <header className="dashboard-topbar"><Link className="auth-brand" href="/"><span className="brand-mark">W</span> WhatsApp AI</Link><form action="/auth/signout" method="post"><button className="secondary-button" type="submit">Sair</button></form></header>
    <section className="dashboard-welcome"><p className="eyebrow">PAINEL ADMINISTRATIVO</p><h1>Olá, {user.fullName || user.email}.</h1><p className="auth-description">Este é o espaço de gestão de {user.business.name}.</p></section>
    <section className="dashboard-grid">
      <Link className="module-card module-link" href="/dashboard/empresa"><span className="module-number">01</span><h3>Empresa</h3><p>Editar dados, descrição e configurações do assistente.</p><span className="module-link-arrow">→</span></Link>
      <article className="module-card"><span className="module-number">02</span><h3>Assistente IA</h3><p>Personalidade, conhecimento e regras.</p></article>
      <Link className="module-card module-link" href="/dashboard/whatsapp"><span className="module-number">03</span><h3>WhatsApp</h3><p>Conectar número, acompanhar status e configurar o webhook.</p><span className="module-link-arrow">→</span></Link>
      <article className="module-card"><span className="module-number">04</span><h3>Atendimentos</h3><p>Conversas e encaminhamentos humanos.</p></article>
    </section>
  </main>;
}
