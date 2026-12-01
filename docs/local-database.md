# Banco de dados local — WhatsApp AI

O desenvolvimento inicial usa SQLite local com Prisma. O banco é um arquivo no computador de desenvolvimento; não é um banco compartilhado nem persistente quando a aplicação roda na Vercel.

## Requisitos
- Node.js 22+
- npm

## Configuração
1. Entre em `apps/web`.
2. Copie `apps/web/.env.example` para `apps/web/.env` (ou crie o arquivo).
3. Defina:

```env
DATABASE_URL="file:./dev.db"
```

4. Na raiz do repositório, execute:

```bash
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

O arquivo SQLite será criado em `apps/web/prisma/dev.db` e está ignorado pelo Git.

## Estrutura
- `Business`: organização/empresa (tenant).
- `User`: usuário administrador individual, com vínculo opcional a uma empresa durante o cadastro assistido.
- `BusinessSettings`: configurações do assistente por empresa.
- `Customer`: contatos identificados por telefone dentro de cada empresa.
- `Conversation`: atendimentos e estado de pausa/transferência para humano.
- `Message`: histórico de mensagens recebidas e enviadas.

Todas as entidades operacionais carregam `businessId`. Consultas da aplicação devem sempre filtrar pelo tenant autenticado; nunca confiar em um businessId enviado pelo navegador.

## Migração futura para Supabase
O acesso ao banco deve passar pelo Prisma Client exportado em `lib/db/prisma.ts`, sem SQL espalhado nas páginas. Para migrar, criaremos um banco PostgreSQL no Supabase, ajustaremos o provider do Prisma para `postgresql`, configuraremos `DATABASE_URL` e `DIRECT_URL`, geraremos/aplicaremos migrations e validaremos o isolamento entre empresas. O schema foi mantido relacional e sem recursos exclusivos do SQLite para facilitar essa troca.

## Limite da Vercel
SQLite local é adequado para desenvolvimento, testes e protótipo em uma máquina. O filesystem de funções/deploy da Vercel não deve ser usado como armazenamento persistente. Até a migração para PostgreSQL, o banco local só existe no computador onde a aplicação está rodando.
