"use client";

import Link from "next/link";
import { useState } from "react";

type Props = {
  initial: { name: string; businessDescription: string; assistantName: string; assistantTone: string; timezone: string };
};

export default function CompanySettingsForm({ initial }: Props) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const change = (key: keyof Props["initial"], value: string) => setValues((old) => ({ ...old, [key]: value }));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/business/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível salvar.");
      setMessage("Configurações salvas com sucesso.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="dashboard-shell">
      <header className="dashboard-topbar">
        <Link className="auth-brand" href="/dashboard"><span className="brand-mark">W</span> WhatsApp AI</Link>
        <Link className="secondary-button" href="/dashboard">Voltar ao painel</Link>
      </header>
      <section className="dashboard-welcome">
        <p className="eyebrow">CONFIGURAÇÕES DA CONTA</p>
        <h1>Dados da empresa</h1>
        <p className="auth-description">As informações ficam isoladas no espaço desta empresa.</p>
      </section>
      <form className="settings-form" onSubmit={submit}>
        <label>Nome da empresa<input required minLength={2} maxLength={100} value={values.name} onChange={(e) => change("name", e.target.value)} /></label>
        <label>Descrição do negócio<textarea maxLength={1000} rows={4} value={values.businessDescription} onChange={(e) => change("businessDescription", e.target.value)} placeholder="O que sua empresa oferece?" /></label>
        <div className="settings-row">
          <label>Nome do assistente<input required value={values.assistantName} onChange={(e) => change("assistantName", e.target.value)} /></label>
          <label>Tom de comunicação<select value={values.assistantTone} onChange={(e) => change("assistantTone", e.target.value)}><option value="friendly">Amigável</option><option value="professional">Profissional</option><option value="casual">Descontraído</option></select></label>
        </div>
        <label>Fuso horário<input required value={values.timezone} onChange={(e) => change("timezone", e.target.value)} placeholder="America/Sao_Paulo" /></label>
        {message && <p className={message.includes("sucesso") ? "success-message" : "form-error"} role="status">{message}</p>}
        <button className="save-button" type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar alterações"}</button>
      </form>
    </main>
  );
}
