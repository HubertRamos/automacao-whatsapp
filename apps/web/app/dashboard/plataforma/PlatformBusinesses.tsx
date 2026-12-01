"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type Business = {
  id: string; name: string; slug: string; status: string; createdAt: string;
  users: { fullName: string; email: string }[];
};

export default function PlatformBusinesses({ initialBusinesses }: { initialBusinesses: Business[] }) {
  const [businesses, setBusinesses] = useState(initialBusinesses);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function createBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const formElement = event.currentTarget; setBusy(true); setError(""); setMessage("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/platform/businesses", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessName: form.get("businessName"), adminName: form.get("adminName"), adminEmail: form.get("adminEmail"), adminPassword: form.get("adminPassword") }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Não foi possível cadastrar."); setBusy(false); return; }
    setBusinesses((current) => [{ ...data.business, createdAt: new Date().toISOString(), users: [{ fullName: String(form.get("adminName")), email: String(form.get("adminEmail")).toLowerCase() }] }, ...current]);
    formElement.reset(); setMessage("Empresa cadastrada com sucesso. Guarde a senha informada e compartilhe-a com o administrador da empresa."); setBusy(false);
  }

  async function changeStatus(business: Business) {
    const status = business.status === "active" ? "suspended" : "active";
    setError(""); setMessage("");
    const response = await fetch(`/api/platform/businesses/${business.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Não foi possível alterar o status."); return; }
    setBusinesses((current) => current.map((item) => item.id === business.id ? { ...item, status: data.status } : item));
  }

  return <main className="dashboard-shell platform-shell">
    <header className="dashboard-topbar"><Link className="auth-brand" href="/"><span className="brand-mark">W</span> WhatsApp AI</Link><div className="platform-actions"><Link className="platform-back" href="/dashboard">Meu painel</Link><form action="/auth/signout" method="post"><button className="secondary-button" type="submit">Sair</button></form></div></header>
    <section className="dashboard-welcome"><p className="eyebrow">ADMINISTRAÇÃO DA PLATAFORMA</p><h1>Empresas</h1><p className="auth-description">Cadastre clientes, crie o primeiro acesso administrativo e controle o status de cada empresa.</p></section>
    <section className="platform-create">
      <h2>Cadastrar empresa</h2><p className="platform-hint">A senha inicial será definida aqui e deverá ser compartilhada com o responsável da empresa.</p>
      <form className="settings-form" onSubmit={createBusiness}>
        <label>Nome da empresa<input name="businessName" required minLength={2} maxLength={120} placeholder="Ex.: Loja Central" /></label>
        <div className="settings-row"><label>Nome do administrador<input name="adminName" required minLength={2} maxLength={120} placeholder="Nome completo" /></label><label>E-mail de acesso<input name="adminEmail" type="email" required maxLength={254} placeholder="admin@empresa.com" /></label></div>
        <label>Senha inicial do administrador<input name="adminPassword" type="password" required minLength={12} maxLength={200} autoComplete="new-password" placeholder="Mínimo de 12 caracteres" /></label>
        <button className="save-button" type="submit" disabled={busy}>{busy ? "Cadastrando..." : "Cadastrar empresa"}</button>
        {error && <p className="form-error">{error}</p>}{message && <p className="success-message">{message}</p>}
      </form>
    </section>
    <section className="platform-list"><div className="platform-list-heading"><h2>Empresas cadastradas</h2><span>{businesses.length} no total</span></div>
      {businesses.length === 0 ? <p className="platform-hint">Nenhuma empresa cadastrada ainda.</p> : businesses.map((business) => <article className="platform-business" key={business.id}>
        <div className="platform-business-main"><div><div className="platform-business-title"><h3>{business.name}</h3><span className={business.status === "active" ? "business-status active" : "business-status suspended"}>{business.status === "active" ? "Ativa" : "Suspensa"}</span></div><p>{business.slug}</p>{business.users.map((user) => <small key={user.email}>{user.fullName || "Administrador"} · {user.email}</small>)}</div>
        <button className="secondary-button status-button" type="button" onClick={() => changeStatus(business)}>{business.status === "active" ? "Suspender" : "Reativar"}</button></div>
      </article>)}
    </section>
  </main>;
}
