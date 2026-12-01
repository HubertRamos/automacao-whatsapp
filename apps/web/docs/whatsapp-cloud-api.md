# Integração WhatsApp Cloud API

## O que já está preparado

- Endpoint de verificação do webhook: `GET /api/webhooks/whatsapp`.
- Endpoint de eventos: `POST /api/webhooks/whatsapp`.
- Endpoint autenticado de envio de texto: `POST /api/whatsapp/messages`.
- Validação de credenciais e ativação do vínculo: `POST /api/whatsapp/connection/verify`.
- Validação de assinatura `X-Hub-Signature-256` com o App Secret.
- Roteamento multiempresa pelo `phone_number_id`.
- Persistência idempotente de mensagens recebidas, clientes e conversas.
- Credencial de acesso criptografada com AES-256-GCM e chave exclusiva do servidor.
- Tela de conexão em `/dashboard/whatsapp`.

## Variáveis de ambiente

Configure no ambiente local e na Vercel, sem commitar valores reais:

- `WHATSAPP_WEBHOOK_VERIFY_TOKEN`: segredo aleatório definido por nós para a verificação GET.
- `WHATSAPP_GRAPH_API_VERSION`: versão Graph API suportada pelo aplicativo Meta (ex.: versão vigente indicada no painel).
- `WHATSAPP_APP_SECRET`: App Secret do aplicativo Meta, usado para validar a assinatura dos eventos.
- `WHATSAPP_TOKEN_ENCRYPTION_KEY`: chave base64 de 32 bytes usada para criptografar tokens por empresa.
- `NEXT_PUBLIC_APP_URL`: URL pública da aplicação, por exemplo `https://seu-dominio.vercel.app`.

Gere valores localmente:

```bash
openssl rand -hex 32
openssl rand -base64 32
```

Use o valor hex para o verify token e o valor base64 para a chave de criptografia. O App Secret vem do painel Meta.

## Configuração na Meta

1. Criar um aplicativo Meta e adicionar o produto WhatsApp.
2. Configurar o webhook com a URL pública exibida no painel WhatsApp AI.
3. Informar o mesmo `WHATSAPP_WEBHOOK_VERIFY_TOKEN` configurado na Vercel.
4. Assinar o campo `messages` nos webhooks do WhatsApp Business Account.
5. Obter o Phone Number ID, WABA ID e token de acesso e cadastrá-los no painel da empresa.

## Coexistência

Para manter o aplicativo WhatsApp Business no celular e usar Cloud API com o mesmo número, o fluxo de Embedded Signup precisa oferecer a opção de coexistência e a conta precisa ser elegível. A tela de credenciais manuais é uma preparação técnica, não substitui esse fluxo. Não migre nem remova o número do aplicativo atual antes de confirmar a elegibilidade e concluir o onboarding apropriado.

## Limites atuais

O webhook registra mensagens recebidas depois que o token é validado pela Meta. O envio de texto está preparado via endpoint autenticado. Embedded Signup, renovação de tokens, tratamento de mídia e automações de IA serão etapas seguintes. Nenhuma resposta automática é enviada por esta implementação.
