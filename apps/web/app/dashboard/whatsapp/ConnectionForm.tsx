"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type Props = {
  initial: { phoneNumberId: string; wabaId: string; displayPhone: string; status: string } | null;
};

export default function ConnectionForm({ initial }: Props) {
  const [phoneNumberId, setPhoneNumberId] = useState(initial?.phoneNumberId || "");
  const [wabaId, setWabaId] = useState(initial?.wabaId || "");
  const [displayPhone, setDisplayPhone] = useState(initial?.displayPhone || "");
  const [accessToken, setAccessToken] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/whatsapp/connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumberId, wabaId, displayPhone, accessToken }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível salvar a conexão.");
      setAccessToken("");
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro ao salvar.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyConnection() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/whatsapp/connection/verify", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível validar a conexão.");
      setMessage(`Conexão validada pela Meta${data.displayPhone ? `: ${data.displayPhone}` : ""}.`);
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro ao validar.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="settings-form" onSubmit={submit}>
    <div>
      <p className="eyebrow">CREDENCIAIS DA CLOUD API</p>
      <h2 style={{ margin: "8px 0 10px", fontSize: 22 }}>Vincular número</h2>
      <p className="auth-description">Quando a conta Meta estiver pronta, insira os identificadores e o token de acesso. O token é criptografado no servidor e nunca é exibido novamente.</p>
    </div>
    <label>ID do número de telefone<input required value={phoneNumberId} onChange={(event) => setPhoneNumberId(event.target.value)} placeholder="Ex.: 123456789012345" /></label>
    <label>ID da conta WhatsApp Business (WABA)<input value={wabaId} onChange={(event) => setWabaId(event.target.value)} placeholder="Ex.: 123456789012345" /></label>
    <label>Número exibido<input value={displayPhone} onChange={(event) => setDisplayPhone(event.target.value)} placeholder="+55 41 99999-9999" /></label>
    <label>Token de acesso<input required minLength={20} type="password" autoComplete="new-password" value={accessToken} onChange={(event) => setAccessToken(event.target.value)} placeholder="Cole o token gerado pela Meta" /></label>
    <button className="save-button" type="submit" disabled={busy || !accessToken}>{busy ? "Salvando..." : "Salvar credenciais com segurança"}</button>
    {initial && initial.status !== "connected" ? <button className="secondary-button" type="button" onClick={verifyConnection} disabled={busy}>Validar credenciais com a Meta</button> : null}
    {initial?.status === "connected" ? <p className="success-message">Número conectado e validado pela Meta.</p> : null}
    {message ? <p className="auth-description" role="status">{message}</p> : null}
    {initial ? <p className="auth-footnote">Status atual: {initial.status === "connected" ? "conectado" : "aguardando validação"}. Se trocar o token, salve novamente e valide a conexão.</p> : null}
  </form>;
}
