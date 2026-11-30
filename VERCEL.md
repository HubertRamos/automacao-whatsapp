# Deploy na Vercel

- Repository: `HubertRamos/automacao-whatsapp`
- Production branch: `main`
- Root Directory: `apps/web`
- Framework: Next.js
- Node.js: 22.x
- Install Command: `npm install --prefix apps/web`
- Build Command: `npm run build --prefix apps/web`
- Output Directory: padrão do Next.js

O scaffold é intencionalmente independente de workspace nesta fase. O app fica em `apps/web`; seus arquivos de configuração podem referenciar arquivos versionados na raiz do repositório.

A interface inicial não exige variáveis de ambiente. Configure `WHATSAPP_VERIFY_TOKEN` somente quando for testar a verificação do webhook da Meta. Nunca versione segredos.

O recebimento POST do webhook permanece desativado até implementar e testar a validação `X-Hub-Signature-256`.
