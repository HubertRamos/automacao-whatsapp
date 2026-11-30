# WhatsApp AI

Plataforma SaaS multiempresa de atendimento inteligente pelo WhatsApp.

## Objetivo

Receber mensagens via WhatsApp Cloud API, interpretar a intenção do cliente, extrair informações relevantes e responder automaticamente quando houver confiança e contexto suficientes. Conversas que exigirem intervenção serão encaminhadas para atendimento humano.

## Arquitetura inicial

- `apps/web`: painel administrativo em Next.js + TypeScript.
- `apps/api`: API HTTP e webhooks em NestJS.
- `packages/ai-engine`: contratos e orquestração de IA.
- `packages/whatsapp`: integração com WhatsApp Cloud API.
- `packages/database`: schema e acesso ao PostgreSQL/Supabase.
- `packages/shared`: tipos e utilitários compartilhados.

## Princípios

- Isolamento multi-tenant desde o início.
- Segredos somente em variáveis de ambiente.
- Webhooks idempotentes e validação de assinatura.
- A IA não inventa informações comerciais.
- Atendimento humano pausa respostas automáticas na conversa assumida.

## Status

Fase inicial: documentação e scaffold do monorepo.