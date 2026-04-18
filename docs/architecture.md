# Arquitetura

## Componentes

- **API NestJS**: expõe `/v1/nif/:nif`, `/health`, `/docs` e `/ui`
- **Worker BullMQ**: processa jobs de scraping em background
- **Redis**: cache de respostas e estado de sessão
- **PostgreSQL**: persistência durável dos resultados
- **Prisma**: ORM e migrações
- **Fila `nif-lookup`**: separa o pedido HTTP do scraping assíncrono

## Módulos principais

- `nif`: controller e service da consulta
- `scraper`: leitura e parse do portal da AGT
- `cache`: cliente Redis e gestão de payload/sessão
- `queue`: configuração e enqueue do BullMQ
- `worker`: processor do job `nif-lookup`
- `auth`: middleware da API key
- `health`: health check público
- `ui`: front simples para teste manual

## Fluxo de dados

```mermaid
sequenceDiagram
  participant Cliente
  participant API
  participant Redis
  participant Queue
  participant Worker
  participant AGT
  participant Postgres

  Cliente->>API: GET /v1/nif/{nif} + x-api-key
  API->>Redis: procurar payload em cache
  alt cache hit
    Redis-->>API: payload
    API-->>Cliente: 200 cached=true
  else cache miss
    API->>Redis: criar/reaproveitar sessão
    API->>Queue: enfileirar lookup
    API->>Redis: poll da sessão
    Worker->>AGT: GET portal oficial
    AGT-->>Worker: HTML
    Worker->>Postgres: upsert NifRecord
    Worker->>Redis: gravar payload + sessão
    API-->>Cliente: 200 ou 202
  end
```

## Cache e sessão

O sistema usa dois conceitos diferentes:

- **payload em cache**: resposta final do lookup, guardada em Redis
- **sessão de lookup**: estado transitório para coordenar API e worker

Comportamento:

- se o payload existir, a API responde de imediato
- se não existir, a API cria uma sessão `pending`
- a sessão é usada para evitar enfileirar jobs duplicados para o mesmo NIF
- quando o worker termina, grava o payload e atualiza a sessão

Prefixos usados no Redis:

- `nif:cache`
- `nif:session`

## Worker

O worker:

1. recebe o job `nif-lookup`
2. chama o scraper
3. faz `upsert` em `NifRecord`
4. grava o payload em Redis
5. atualiza o estado da sessão

Se o scraping falhar:

- `not_found` é tratado como `404`
- falhas de parse ou request devolvem `503`

## Banco de dados

O modelo principal é `NifRecord`:

- `id`
- `nif` único
- `nome`
- `tipo`
- `estado`
- `inadimplente`
- `regime_iva`
- `residencia`
- `raw_html`
- `created_at`
- `updated_at`

O `raw_html` é útil para debug quando o portal muda o HTML.

## Segurança

- API key obrigatória em todos os endpoints protegidos
- `GET /health` e `GET /ui` são públicos
- rate limit de 60 requests/minuto por IP
- logs básicos com IP e tempo de resposta
- `helmet` ativo por padrão

## UI de teste

O front em `/ui` existe apenas para validar manualmente:

- health check
- lookup do NIF
- cache
- renderização do JSON

Ele não substitui um frontend real.
