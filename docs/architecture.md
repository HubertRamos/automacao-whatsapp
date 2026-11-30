# Arquitetura — WhatsApp AI

## Decisão inicial
Começaremos como um monólito modular em Next.js (App Router), implantado na Vercel. Isso reduz a operação inicial e mantém interface e endpoints HTTP no mesmo projeto. Os domínios de negócio ficam isolados em módulos para permitir extração futura.

## Componentes
- Web/API: Next.js + TypeScript na Vercel.
- Dados e autenticação: PostgreSQL/Supabase; políticas RLS obrigatórias para dados multi-tenant.
- IA: OpenAI API, chamada exclusivamente no servidor.
- Mensageria: WhatsApp Cloud API da Meta.
- Processamento assíncrono: adicionar fila/worker gerenciado quando o processamento de mensagens for implementado. Não depender de processos persistentes dentro de funções serverless.

## Fluxo de mensagem
1. Receber webhook e validar X-Hub-Signature-256 usando o app secret da Meta.
2. Resolver o número conectado e o tenant.
3. Persistir evento com chave idempotente antes de processar.
4. Verificar se a conversa está em modo humano.
5. Classificar intenção e extrair dados com saída estruturada.
6. Consultar somente a base de conhecimento do tenant.
7. Responder apenas quando houver informação suficiente e dentro das políticas da Meta.
8. Registrar envio e resultado; encaminhar incertezas para humano.

## Segurança
- Nunca expor service-role keys, tokens Meta ou chave OpenAI no browser.
- Validar assinatura dos webhooks antes de aceitar eventos.
- Aplicar RLS e tenant_id em todas as entidades de negócio.
- Registrar auditoria de ações administrativas e transferências humano/IA.
- Minimizar dados pessoais armazenados e definir retenção conforme LGPD.

## Próxima etapa
Implementar schema inicial, autenticação Supabase e fluxo de configuração de tenant. Depois, concluir validação do webhook e integração Meta em ambiente de teste.
