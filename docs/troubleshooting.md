# Troubleshooting

## `401 Unauthorized`

### Causa

A `API_KEY` não foi enviada ou está errada.

### Como corrigir

Envia o header:

```http
x-api-key: sua-chave
```

## `400 Bad Request`

### Causa

O NIF não segue o formato aceite.

### Como corrigir

- usa apenas caracteres alfanuméricos
- mínimo de 3 caracteres
- máximo de 32 caracteres

Exemplo inválido:

```text
abc-123
```

## `404 Not Found`

### Causa

O portal da AGT não encontrou o NIF consultado.

### Como corrigir

- confirma o número
- tenta novamente com um NIF válido

## `202 Accepted`

### Causa

O worker ainda está a processar a consulta.

### Como corrigir

- aguarda o `retry_after_seconds`
- repete a chamada com a mesma `API_KEY`

## `503 Service Unavailable`

### Causa

Falha no scraping, no parse do HTML, na fila ou no timeout.

### Como corrigir

- confirma que Redis e PostgreSQL estão acessíveis
- confirma que o worker está ativo
- revê os logs de `api` e `worker`
- valida se o portal da AGT mudou o HTML

## A API sobe, mas o lookup falha sempre

### Verificações

- `REDIS_URL` está correta
- `DATABASE_URL` está correta
- `API_KEY` está definida
- `AGT_BASE_URL` aponta para `https://portaldocontribuinte.minfin.gov.ao`
- `SCRAPER_TLS_REJECT_UNAUTHORIZED` está ajustada ao ambiente

## O front `/ui` abre, mas não consulta

### Verificações

- a `API_KEY` está preenchida
- o NIF está num formato válido
- o endpoint `/health` responde `200`
- não há proxy a inserir CSP extra

## O Docker não sobe

### Verificações

- portas `3000`, `5432` e `6379` não estão ocupadas
- o Postgres e o Redis arrancaram
- o comando foi `docker compose up -d --build`

## Deploy no Render fica em loop

### Verificações

- a `API_KEY` foi definida no Blueprint
- `DATABASE_URL` e `REDIS_URL` foram injetadas corretamente
- o worker está configurado como `worker`
- o serviço web está a usar o `Dockerfile` certo

## Logs úteis

```bash
docker compose logs -f api
docker compose logs -f worker
```

## Quando pedir ajuda

Se o problema persistir, junta:

- comando executado
- URL chamada
- status code recebido
- logs de `api` e `worker`
- NIF usado no teste
