import Link from "next/link";

const modules = [
  { title: "Conversas", description: "Acompanhe mensagens e atendimentos em um só lugar." },
  { title: "Assistente IA", description: "Configure personalidade, conhecimento e limites de resposta." },
  { title: "Canais", description: "Conecte sua conta pela WhatsApp Cloud API." },
  { title: "Atendimento humano", description: "Assuma uma conversa e pause a automação quando necessário." },
];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">W</span> WhatsApp AI
        </Link>
        <div className="top-actions"><span className="status"><i /> Ambiente de desenvolvimento</span><Link className="login-link" href="/login">Entrar</Link></div>
      </header>
      <section className="hero">
        <p className="eyebrow">PLATAFORMA DE ATENDIMENTO INTELIGENTE</p>
        <h1>Suas conversas,<br /><span>mais inteligentes.</span></h1>
        <p className="intro">Uma central para entender mensagens, organizar informações importantes e responder clientes — com pessoas no controle quando necessário.</p>
        <div className="hero-actions">
          <Link className="primary" href="#modulos">Explorar plataforma <span>→</span></Link>
          <span className="muted">Primeira versão · Fundação do produto</span>
        </div>
      </section>
      <section id="modulos" className="modules">
        <div className="section-heading">
          <div><p className="eyebrow">VISÃO GERAL</p><h2>Módulos da plataforma</h2></div>
          <span className="counter">04 áreas iniciais</span>
        </div>
        <div className="grid">
          {modules.map((module, index) => (
            <article className="module-card" key={module.title}>
              <span className="module-number">0{index + 1}</span>
              <h3>{module.title}</h3>
              <p>{module.description}</p>
              <span className="card-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>
      <footer>WhatsApp AI <span>Construído para crescer com cada negócio.</span></footer>
    </main>
  );
}
