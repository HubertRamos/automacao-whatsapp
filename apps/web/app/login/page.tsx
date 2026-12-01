"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      setError("O acesso ainda não foi configurado. Adicione as variáveis do Supabase na Vercel.");
      setLoading(false);
      return;
    }

    const supabase = createBrowserClient(url, anonKey);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (authError) {
      setError("Não foi possível entrar. Confira seu e-mail e senha ou peça acesso ao administrador.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Link className="auth-brand" href="/"><span className="brand-mark">W</span> WhatsApp AI</Link>
        <p className="eyebrow">ÁREA ADMINISTRATIVA</p>
        <h1>Bem-vindo de volta.</h1>
        <p className="auth-description">Entre para acompanhar os atendimentos e configurar seu assistente.</p>
        {searchParams.get("setup") === "supabase" && <p className="notice">O Supabase ainda precisa ser conectado ao projeto.</p>}
        <form onSubmit={handleLogin} className="auth-form">
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@empresa.com" />
          <label htmlFor="password">Senha</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" disabled={loading}>{loading ? "Entrando..." : "Entrar"}</button>
        </form>
        <p className="auth-footnote">O cadastro é assistido. Solicite seu acesso ao administrador da plataforma.</p>
      </section>
    </main>
  );
}

function LinkHome({ href }: { href: string }) {
  return <a className="auth-brand" href={href}><span className="brand-mark">W</span> WhatsApp AI</a>;
}

function Link({ hrefHome }: { hrefHome: string }) {
  return <LinkHome href={hrefHome} />;
}
