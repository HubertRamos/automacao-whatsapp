# Integração WhatsApp Cloud API

A primeira etapa da integração adiciona o endpoint de webhook da Meta e o vínculo multiempresa do número de telefone.

## Endpoint

- URL: `/api/webhooks/whatsapp`
- Método GET: valida o webhook usando `WHATSAPP_VERIFY_TOKEN`.
- Método POST: valida `X-Hub-Signature-256` com `WHATSAPP_APP_SECRET`, identifica a empresa pelo `phone_number_id` e grava mensagens recebidas.

## Variáveis de ambiente

Configure no ambiente local e na Vercel:

- `WHATSAPP_VERIFY_TOKEN`: segredo aleatório escolhido por nós para a verificação do webhook.
- `WHATSAPP_APP_SECRET`: App Secret do aplicativo Meta (não é o token de acesso).

Nunca coloque valores reais no Git. Não compartilhe esses segredos no chat.

## Vincular um número

O model `WhatsAppConnection` relaciona um `phoneNumberId` único a uma empresa. Para processar mensagens, o registro precisa estar com `status = "connected"`. O fluxo de Embedded Signup/Coexistence e a gravação segura das credenciais ainda serão implementados depois que a conta Meta estiver criada e a elegibilidade do número for confirmada.

## Desenvolvimento local

Depois de atualizar o schema, execute:

```bash
cd apps/web
npx prisma migrate dev
npx prisma generate
```

O SQLite é adequado para desenvolvimento local. Antes de habilitar webhooks em produção, migre o banco para PostgreSQL/Supabase, pois o filesystem da Vercel não oferece persistência para SQLite local.

## Escopo atual

O webhook armazena mensagens recebidas de texto, botões e respostas interativas. Outros tipos de mídia são registrados como uma indicação do tipo recebido. Envio de mensagens, Embedded Signup/Coexistence, status de entrega e processamento com IA ainda não estão habilitados.
