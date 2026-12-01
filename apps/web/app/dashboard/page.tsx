import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";

export default async function DashboardPage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) redirect("/login?setup=supabase");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, business_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.business_id) {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <p className="eyebrow">CONTA AUTENTICADA</p>
          <h1>Acesso em preparação.</h1>
          <p className="auth-description">Seu usuário foi autenticado, mas ainda não foi associado a uma empresa. Como o cadastro é assistido, o administrador precisa concluir essa vinculação.</p>
          <form action="/auth/signout" method="post"><button type="submit" className="secondary-button">Sair</button></form>
        </section>
      </main>
    );
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("name")
    .eq("id", profile.business_id)
    .maybeSingle();

  return (
    <main className="dashboard-shell">
      <header className="dashboard-topbar">
        <Link className="auth-brand" href="/"><span className="brand-mark">W</span> WhatsApp AI</Link>
        <form action="/auth/signout" method="post"><button className="secondary-button" type="submit">Sair</button></form>
      </header>
      <section className="dashboard-welcome">
        <p className="eyebrow">PAINEL ADMINISTRATIVO</p>
        <h1>Olá, {profile.full_name || user.email}.</h1>
        <p className="auth-description">Este é o espaço de gestão de {business?.name || "sua empresa"}.</p>
      </section>
      <section className="dashboard-grid">
        <article className="module-card"><span className="module-number">01</span><h3>Empresa</h3><p>Dados e informações do negócio.</p></article>
        <article className="module-card"><span className="module-number">02</span><h3>Assistente IA</h3><p>Personalidade, conhecimento e regras.</p></article>
        <article className="module-card"><span className="module-number">03</span><h3>WhatsApp</h3><p>Conexão do canal de atendimento.</p></article>
        <article className="module-card"><span className="module-number">04</span><h3>Atendimentos</h3><p>Conversas e encaminhamentos humanos.</p></article>
      </section>
    </main>
  );
}
