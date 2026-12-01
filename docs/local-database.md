# Banco de dados e autenticação local — WhatsApp AI

O desenvolvimento inicial usa SQLite local com Prisma e autenticação própria. O banco é um arquivo no computador de desenvolvimento; não é compartilhado nem persistente quando a aplicação roda na Vercel.

## Requisitos
- Node.js 22+
- npm

## Configuração
1. Entre em `apps/web`.
2. Copie `.env.example` para `.env`.
3. Configure:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="gere-um-segredo-aleatorio-com-pelo-menos-32-caracteres"
BOOTSTRAP_ADMIN_EMAIL="seu-email"
BOOTSTRAP_ADMIN_PASSWORD="uma-senha-forte-com-12-caracteres-ou-mais"
BOOTSTRAP_BUSINESS_NAME="Nome da sua empresa"
PLATFORM_ADMIN_EMAIL="seu-email" # opcional: habilita o painel de administração geral
```

Gere um segredo seguro com `openssl rand -base64 32`. Não use os valores de exemplo em ambientes reais e nunca envie o arquivo `.env` ao Git.

## Criar banco e administrador

Na raiz do repositório:

```bash
npm install --prefix apps/web
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Abra `http://localhost:3000/login` e entre com o e-mail e senha definidos em `.env`. O seed cria ou atualiza a empresa inicial e o usuário administrador. Se `PLATFORM_ADMIN_EMAIL` for igual a `BOOTSTRAP_ADMIN_EMAIL`, esse usuário também recebe o papel `platform_admin` e acesso ao painel geral. Após configurar essa variável pela primeira vez, execute `npm run db:seed` novamente. A senha é armazenada com hash bcrypt, nunca em texto puro.

## Administração de empresas

Entre com o usuário autorizado por `PLATFORM_ADMIN_EMAIL` e acesse `/dashboard/plataforma`. Nesse painel é possível cadastrar empresas com seu primeiro administrador e senha inicial, além de suspender ou reativar o acesso. O servidor verifica o papel `platform_admin` em todas as operações; usuários administradores comuns não podem acessar essas rotas. A senha inicial deve ser compartilhada de forma segura com o responsável da empresa.

## Sessão
- Login validado no servidor com bcrypt.
- Cookie de sessão JWT assinado, HttpOnly, SameSite=Lax e Secure em produção.
- Sessões expiram em sete dias.
- Middleware protege o painel e o dashboard consulta o usuário novamente no banco.
- Cadastro assistido: não existe formulário público de registro.

## Estrutura multiempresa
- `Business`: empresa (tenant).
- `User`: administrador individual, vinculado a uma empresa.
- `BusinessSettings`: configurações do assistente.
- `Customer`: contatos por empresa.
- `Conversation`: atendimentos e estado de pausa/transferência humana.
- `Message`: histórico de mensagens.

Todas as entidades operacionais carregam `businessId`. Consultas devem sempre filtrar pelo tenant autenticado, nunca confiar em um businessId enviado pelo navegador.

## Migração futura para Supabase
A autenticação e as consultas ficam isoladas em módulos de servidor. Na migração, trocaremos a persistência para PostgreSQL/Supabase e adaptaremos a autenticação ao provedor escolhido, preservando o modelo e os limites entre empresas. O schema evita recursos exclusivos do SQLite.

## Limite da Vercel
SQLite local serve para desenvolvimento e testes em uma máquina. O filesystem das funções/deploy da Vercel não é persistente. A Vercel pode publicar a interface, mas login e dados precisam de banco persistente configurado antes de serem usados lá.
