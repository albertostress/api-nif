# Deploy e operação

## Requisitos

- Node.js 20+
- Docker e Docker Compose
- PostgreSQL
- Redis

## Desenvolvimento local

### Instalar dependências

```bash
npm install
```

### Configurar ambiente

```bash
cp .env.example .env
```

Se quiseres sobrescrever valores locais sem tocar em `.env`, podes usar `.env.local`. A aplicação carrega `.env.local` antes de `.env`.

### Prisma

```bash
npm run prisma:generate
npm run prisma:migrate:dev -- --name init
```

### Subir API e worker

```bash
npm run start:dev
npm run start:dev:worker
```

Em produção local com Docker:

```bash
docker compose up -d --build
```

A imagem da API executa `prisma migrate deploy` no arranque antes de iniciar o servidor.

## Endereços locais

- API: `http://localhost:3000`
- Health: `http://localhost:3000/health`
- Docs: `http://localhost:3000/docs`
- UI: `http://localhost:3000/ui`

## Deploy no Render

O repositório inclui [render.yaml](../render.yaml), que descreve:

- `web service` para a API
- `worker` para o BullMQ
- `database` para PostgreSQL
- `keyvalue` para Redis

Passos práticos:

1. Fazer push do projeto para GitHub.
2. No Render, criar um novo Blueprint usando a raiz do repositório.
3. Definir `API_KEY` com uma chave forte.
4. Confirmar o deploy.

Depois do deploy:

- o Render expõe a API numa URL pública
- o worker roda em background
- os dados ficam persistidos no Postgres gerido pelo Render
- o container da API também aplica as migrações no arranque

## Deploy em VPS

Para um ambiente controlado e estável, o repositório inclui [docker-compose.vps.yml](../docker-compose.vps.yml).

Passos:

1. Copiar [`.env.vps.example`](../.env.vps.example) para `.env`.
2. Preencher `API_KEY` e `POSTGRES_PASSWORD`.
3. Subir o stack:

```bash
docker compose -p api-nif-vps -f docker-compose.vps.yml up -d --build
```

Por padrão:

- a API fica exposta na porta `3010`
- PostgreSQL e Redis ficam só na rede interna do Docker
- o worker roda no mesmo host em background

Se fores expor a API directamente, abre a porta `3010` no firewall da VPS.

## Variáveis importantes para produção

- `API_KEY`: chave exigida pelo middleware
- `DATABASE_URL`: conexão com PostgreSQL
- `REDIS_URL`: conexão com Redis
- `TRUST_PROXY=true`: recomendado atrás de proxy
- `SCRAPER_TLS_REJECT_UNAUTHORIZED=false`: mantido enquanto o portal da AGT exigir tolerância ao certificado no ambiente actual

## Referência de variáveis

| Variável | Propósito | Default |
| --- | --- | --- |
| `PORT` | Porta HTTP da API | `3000` |
| `TRUST_PROXY` | Habilita `trust proxy` no Nest/Express | `true` |
| `API_KEY` | Chave obrigatória para os endpoints protegidos | obrigatório |
| `DATABASE_URL` | Conexão com PostgreSQL | obrigatório |
| `REDIS_URL` | Conexão com Redis | obrigatório |
| `AGT_BASE_URL` | Base do portal oficial da AGT | `https://portaldocontribuinte.minfin.gov.ao` |
| `LOOKUP_WAIT_TIMEOUT_MS` | Tempo máximo de espera da API antes de devolver `202` | `15000` |
| `LOOKUP_POLL_INTERVAL_MS` | Intervalo de polling durante a espera | `500` |
| `LOOKUP_SESSION_TTL_SECONDS` | TTL da sessão de lookup em Redis | `900` |
| `LOOKUP_RESULT_TTL_SECONDS` | Mantida por compatibilidade na configuração | `3600` |
| `SCRAPER_TIMEOUT_MS` | Timeout HTTP do scraper | `20000` |
| `SCRAPER_MAX_RETRIES` | Número de retries do scraper | `3` |
| `SCRAPER_DELAY_MIN_MS` | Delay mínimo entre retries | `1000` |
| `SCRAPER_DELAY_MAX_MS` | Delay máximo entre retries | `2000` |
| `SCRAPER_TLS_REJECT_UNAUTHORIZED` | Verificação de certificado TLS do scraper | `false` |
| `SCRAPER_USER_AGENT_POOL` | Lista de user-agents separada por `|` | 3 user-agents padrão |
| `WORKER_CONCURRENCY` | Concorrência do worker BullMQ | `5` |
| `CACHE_TTL_SECONDS` | TTL do payload final em Redis | `86400` |

## Checklist de publicação

1. Conferir que `/health` responde `200`.
2. Conferir que `/docs` abre a OpenAPI.
3. Conferir que `/v1/nif/:nif` responde com a API key correta.
4. Validar que o worker está a processar jobs.
5. Trocar a `API_KEY` padrão por uma secreta própria.
6. Definir um domínio e HTTPS se a API for consumida por terceiros.

## Operação diária

Comandos úteis:

```bash
docker compose logs -f api worker
docker compose ps
docker compose down
```

Smoke test:

```bash
npm run test:api
```

## Observação sobre cache

- o cache em Redis é o caminho rápido
- o PostgreSQL é o armazenamento durável
- o TTL efectivo do payload é controlado por `CACHE_TTL_SECONDS`

## Exposição para terceiros

Se vais deixar outras pessoas usar a API:

- publica atrás de HTTPS
- distribui a `API_KEY` de forma controlada
- mantém rate limiting ativo
- revê a política de uso da AGT
- considera um domínio próprio em vez de usar a URL padrão do host
