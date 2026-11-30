# Deploy na Vercel

## Configuração do projeto

- **Git repository:** `HubertRamos/automacao-whatsapp`
- **Production branch:** `main`
- **Root Directory:** `apps/web`
- **Framework Preset:** Next.js
- **Build Command:** `pnpm build` (ou o padrão detectado pela Vercel)
- **Install Command:** `pnpm install --no-frozen-lockfile`
- **Output Directory:** deixar em branco / padrão do Next.js
- **Node.js:** versão 22 ou a versão LTS compatível selecionada no projeto

O app Next.js fica em `apps/web`. O `tsconfig.json` referencia a configuração compartilhada na raiz do repositório (`../../tsconfig.base.json`), então mantenha o repositório inteiro disponível no checkout do build.

## Variáveis de ambiente

A interface inicial não exige variáveis para renderizar. Para habilitar a verificação GET do webhook da Meta posteriormente, configure `WHATSAPP_VERIFY_TOKEN` em Preview e Production. Não cadastre tokens reais no Git.

## Deploy

Com a integração Git ativa e `main` definida como Production Branch, cada push em `main` inicia um deploy de produção. Para validar antes, use uma branch de preview.

## Estado atual

O scaffold inicial inclui a interface, `GET /api/health` e a verificação GET do webhook. O recebimento POST do webhook permanece desativado até implementar e testar a validação `X-Hub-Signature-256`. Ainda é necessário executar o build e confirmar o deploy na Vercel.
