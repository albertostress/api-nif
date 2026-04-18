# API NIF

API NestJS para consulta de NIF angolano a partir do portal oficial da AGT, com cache em Redis, fila em BullMQ, persistência em PostgreSQL e deploy pronto para Docker ou Render.

## Resumo

- `GET /v1/nif/:nif` para consulta de NIF
- `GET /health` para health check
- `GET /ui` para um front simples de teste
- `GET /docs` com Swagger/OpenAPI
- API key obrigatória para os endpoints protegidos
- rate limit de 60 requests/minuto por IP
- worker separado para scraping assíncrono
- cache em Redis com persistência em PostgreSQL via Prisma

## O que este projeto entrega

- arquitetura separada entre API e worker
- resposta rápida quando o dado já está em cache
- enfileiramento de consultas quando não há cache
- retry, delay e user-agent aleatório no scraper
- logging básico de requests
- resposta JSON consistente para sucesso, pendente e erro
- Docker e `docker-compose` para subir tudo localmente
- blueprint `render.yaml` para publicar no Render

## Fluxo de consulta

1. O cliente chama `GET /v1/nif/:nif` com `x-api-key`.
2. A API valida o NIF e verifica o Redis.
3. Se existir cache, devolve imediatamente `200` com `cached: true`.
4. Se não existir, cria uma sessão de lookup e enfileira o job no BullMQ.
5. O worker consulta o portal oficial da AGT, faz parse do HTML e grava o resultado em Redis e PostgreSQL.
6. A API aguarda um pouco pelo resultado e devolve:
   - `200` quando o resultado fica pronto dentro da janela de espera
   - `202` quando ainda está em processamento e o cliente deve tentar novamente

## Endpoints

| Método | Caminho | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/health` | público | Health check da API |
| `GET` | `/ui` | público | Front simples para testes |
| `GET` | `/docs` | público | Swagger/OpenAPI |
| `GET` | `/v1/nif/:nif` | protegido | Consulta de NIF angolano |

## Exemplos rápidos

### Health check

```bash
curl http://localhost:3000/health
```

### Consulta de NIF

```bash
curl -H "x-api-key: change-me" \
  http://localhost:3000/v1/nif/000181960LA019
```

### Front de teste

```text
http://localhost:3000/ui
```

## Resposta da API

### `200 OK`

```json
{
  "nif": "000181960LA019",
  "nome": "VICTOR RODRIGO FREIRE DE OLIVEIRA",
  "tipo": "SINGULAR",
  "estado": "Activo",
  "inadimplente": "Não",
  "regime_iva": "Sem actividade em IVA (Não factura IVA)",
  "residencia": "Residente Fiscal",
  "source": "AGT",
  "cached": true,
  "timestamp": "2026-04-17T00:00:00.000Z"
}
```

### `202 Accepted`

```json
{
  "nif": "000181960LA019",
  "status": "processing",
  "job_id": "b9b5f0eb-31d4-4aa2-9d41-0f8802e6c9a5",
  "retry_after_seconds": 15,
  "timestamp": "2026-04-17T00:00:00.000Z"
}
```

### Erros

Todos os erros seguem um envelope JSON consistente:

```json
{
  "success": false,
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Invalid NIF format.",
  "path": "/v1/nif/abc",
  "timestamp": "2026-04-17T00:00:00.000Z"
}
```

## Autenticação

Os endpoints protegidos usam header:

```http
x-api-key: sua-chave
```

No front `/ui`, a chave é guardada apenas no `localStorage` do navegador para facilitar testes locais.

## Regras do NIF

- o valor é normalizado para maiúsculas
- são aceites apenas caracteres alfanuméricos
- o tamanho mínimo é 3 caracteres
- o tamanho máximo é 32 caracteres

## Desenvolvimento local

### Pré-requisitos

- Node.js 20+
- Docker e Docker Compose
- PostgreSQL
- Redis

### Instalação

```bash
npm install
cp .env.example .env
```

### Migrações e geração do Prisma

```bash
npm run prisma:generate
npm run prisma:migrate:dev -- --name init
```

### Subir API e worker em modo dev

```bash
npm run start:dev
npm run start:dev:worker
```

### Smoke test

```bash
npm run test:api
```

## Docker

Subir tudo com um comando:

```bash
docker compose up -d --build
```

O container da API executa as migrações do Prisma no arranque antes de começar a servir requests.

Comandos úteis:

```bash
docker compose logs -f api worker
docker compose down
```

## VPS

Para subir no teu VPS sem expor a base de dados nem o Redis, usa o compose dedicado:

```bash
docker compose -p api-nif-vps -f docker-compose.vps.yml up -d --build
```

Nesse modo:

- a API fica no porto `3010` por defeito
- PostgreSQL e Redis ficam só na rede interna do Docker
- o worker corre em background no mesmo stack

Ficheiro de ambiente para VPS:

- [`.env.vps.example`](.env.vps.example)

Na VPS, copia esse ficheiro para `.env`:

```bash
cp .env.vps.example .env
```

Valores importantes para a VPS:

- `API_KEY`
- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `DATABASE_URL`
- `REDIS_URL`

Exemplo de acesso:

```text
http://IP_DA_TUA_VPS:3010/ui
```

Se depois quiseres pôr um reverse proxy à frente, aponta-o para `127.0.0.1:3010`.

## Deploy no Render

O repositório inclui [render.yaml](render.yaml) para deploy em um Blueprint.

Passos:

1. Fazer push do projeto para GitHub.
2. No Render, criar um novo Blueprint a partir da raiz do repositório.
3. Definir `API_KEY` no formulário do deploy.
4. Concluir o deploy.

O Render vai publicar a API em uma URL pública e manter o worker em background.

## Variáveis de ambiente

Obrigatórias:

- `DATABASE_URL`
- `REDIS_URL`
- `API_KEY`

Operacionais:

- `PORT`
- `TRUST_PROXY`
- `AGT_BASE_URL`
- `LOOKUP_WAIT_TIMEOUT_MS`
- `LOOKUP_POLL_INTERVAL_MS`
- `LOOKUP_SESSION_TTL_SECONDS`
- `LOOKUP_RESULT_TTL_SECONDS`
- `SCRAPER_TIMEOUT_MS`
- `SCRAPER_MAX_RETRIES`
- `SCRAPER_DELAY_MIN_MS`
- `SCRAPER_DELAY_MAX_MS`
- `SCRAPER_TLS_REJECT_UNAUTHORIZED`
- `SCRAPER_USER_AGENT_POOL`
- `WORKER_CONCURRENCY`
- `CACHE_TTL_SECONDS`

Nota:

- `CACHE_TTL_SECONDS` controla o TTL efetivo do payload em cache.
- `LOOKUP_RESULT_TTL_SECONDS` está mantida por compatibilidade na configuração, mas o cache actual usa `CACHE_TTL_SECONDS`.
- ver [docs/deployment.md](docs/deployment.md) para a tabela completa de variáveis e defaults.

## Estrutura do projeto

```text
. 
├── Dockerfile
├── Dockerfile.worker
├── docker-compose.yml
├── docker-compose.vps.yml
├── render.yaml
├── .env.vps.example
├── prisma
│   ├── migrations
│   └── schema.prisma
├── scripts
│   └── test-api.mjs
├── src
│   ├── common
│   ├── modules
│   ├── app.module.ts
│   ├── main.ts
│   └── worker.ts
└── docs
    ├── README.md
    ├── api-reference.md
    ├── architecture.md
    ├── deployment.md
    └── troubleshooting.md
```

## Documentação detalhada

- [Índice da documentação](docs/README.md)
- [Referência da API](docs/api-reference.md)
- [Arquitetura](docs/architecture.md)
- [Deploy e operação](docs/deployment.md)
- [Troubleshooting](docs/troubleshooting.md)

## Postman

Importa estes ficheiros no Postman para testar a API rapidamente:

- [Collection](postman/api-nif.postman_collection.json)
- [Environment local](postman/api-nif-local.postman_environment.json)

Passos:

1. No Postman, clica em `Import`.
2. Importa a collection e o environment.
3. Seleciona o environment `API NIF Local`.
4. Ajusta `baseUrl`, `apiKey` e `nif` se necessário.
5. Corre `Health Check` ou `Lookup NIF`.

## Observações importantes

- O HTML do portal da AGT pode mudar sem aviso.
- O worker persiste `raw_html` no PostgreSQL para auditoria e debug.
- Redis é o caminho rápido; PostgreSQL é o armazenamento durável.
- O front `/ui` é intencionalmente básico e serve só para teste.

## Licença

O repositório ainda não inclui uma licença explícita. Se vais publicar para reutilização por terceiros, escolhe uma licença antes do release final.
