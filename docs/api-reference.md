# Referência da API

## Autenticação

Os endpoints protegidos exigem o header:

```http
x-api-key: sua-chave
```

Sem esse header, a API devolve `401 Unauthorized`.

## Endpoints

| Método | Caminho | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/health` | público | Health check |
| `GET` | `/ui` | público | Front simples para testes |
| `GET` | `/docs` | público | Swagger/OpenAPI |
| `GET` | `/v1/nif/:nif` | protegido | Consulta de NIF angolano |

## `GET /health`

Resposta:

```json
{
  "status": "ok",
  "timestamp": "2026-04-17T00:00:00.000Z"
}
```

## `GET /v1/nif/:nif`

### Parâmetro de rota

- `nif`: string alfanumérica
- a API normaliza para maiúsculas
- aceites entre 3 e 32 caracteres

### Regras de execução

1. A API verifica o cache em Redis.
2. Se existir payload, responde com `200` e `cached: true`.
3. Se não existir, cria ou reaproveita uma sessão de lookup.
4. O job é enfileirado em `nif-lookup`.
5. O worker consulta o portal da AGT, faz parse do HTML e persiste os dados.
6. A API aguarda um período curto e responde:
   - `200` se o resultado ficou pronto dentro do timeout
   - `202` se o lookup ainda está em processamento

### Resposta `200 OK`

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

Campos:

- `nif`: NIF normalizado
- `nome`: nome do contribuinte
- `tipo`: tipo de contribuinte
- `estado`: estado do registo
- `inadimplente`: situação de incumprimento
- `regime_iva`: regime de IVA
- `residencia`: residência fiscal
- `source`: sempre `AGT`
- `cached`: `true` quando veio diretamente do Redis
- `timestamp`: ISO 8601 do payload

### Resposta `202 Accepted`

```json
{
  "nif": "000181960LA019",
  "status": "processing",
  "job_id": "b9b5f0eb-31d4-4aa2-9d41-0f8802e6c9a5",
  "retry_after_seconds": 15,
  "timestamp": "2026-04-17T00:00:00.000Z"
}
```

Esse retorno indica que o lookup continua a correr em background. O cliente pode repetir a chamada após `retry_after_seconds`.

### Envelope de erro

Todos os erros seguem este formato:

```json
{
  "success": false,
  "statusCode": 503,
  "error": "Service Unavailable",
  "message": "Failed to process NIF lookup",
  "path": "/v1/nif/000181960LA019",
  "timestamp": "2026-04-17T00:00:00.000Z"
}
```

### Códigos documentados

| Status | Quando acontece |
| --- | --- |
| `400` | NIF inválido |
| `401` | API key ausente ou inválida |
| `404` | NIF não encontrado na AGT |
| `429` | Rate limit excedido |
| `503` | Erro no scraping, queue ou timeout |

## Exemplos

### Consulta válida

```bash
curl -H "x-api-key: change-me" \
  http://localhost:3000/v1/nif/000181960LA019
```

### Consulta com erro de formato

```bash
curl -H "x-api-key: change-me" \
  http://localhost:3000/v1/nif/abc
```

### Consulta com NIF não encontrado

```bash
curl -H "x-api-key: change-me" \
  http://localhost:3000/v1/nif/999999999999999
```

## Swagger

A documentação interativa em tempo de execução está em:

```text
/docs
```

O Swagger inclui:

- segurança por `x-api-key`
- respostas `200`, `202`, `400`, `401`, `404`, `429` e `503`
- exemplos dos payloads principais
