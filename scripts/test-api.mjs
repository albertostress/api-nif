import assert from 'node:assert/strict';

const baseUrl = (process.env.API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const apiKey = process.env.API_KEY || 'change-me';
const nif = process.env.TEST_NIF || '000181960LA019';
const timeoutMs = Number.parseInt(process.env.TEST_API_TIMEOUT_MS || '60000', 10);
const pollIntervalMs = Number.parseInt(process.env.TEST_API_POLL_INTERVAL_MS || '2000', 10);

async function requestJson(path, init = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.headers || {}),
    },
  });

  const text = await response.text();
  let body;

  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  return { response, body };
}

function expectObject(value, name) {
  assert.equal(typeof value, 'object', `${name} must be an object`);
  assert.notEqual(value, null, `${name} must not be null`);
}

function expectNifPayload(payload) {
  expectObject(payload, 'NIF payload');
  for (const field of ['nif', 'nome', 'tipo', 'estado', 'inadimplente', 'regime_iva', 'residencia', 'source', 'timestamp']) {
    assert.equal(typeof payload[field], 'string', `Expected ${field} to be a string`);
    assert.ok(payload[field].length > 0, `Expected ${field} to be non-empty`);
  }
  assert.equal(payload.source, 'AGT', 'Expected source to be AGT');
}

function expectPendingPayload(payload) {
  expectObject(payload, 'pending payload');
  assert.equal(payload.status, 'processing', 'Expected status to be processing');
  assert.equal(typeof payload.nif, 'string', 'Expected nif to be a string');
  assert.equal(typeof payload.job_id, 'string', 'Expected job_id to be a string');
  assert.equal(typeof payload.retry_after_seconds, 'number', 'Expected retry_after_seconds to be a number');
  assert.equal(typeof payload.timestamp, 'string', 'Expected timestamp to be a string');
}

async function waitForLookup() {
  const deadline = Date.now() + timeoutMs;
  let lastResponse;
  let lastBody;

  while (Date.now() < deadline) {
    const result = await requestJson(`/v1/nif/${encodeURIComponent(nif)}`, {
      headers: {
        'x-api-key': apiKey,
      },
    });

    lastResponse = result.response;
    lastBody = result.body;

    if (result.response.status === 200) {
      expectNifPayload(result.body);
      return { response: result.response, body: result.body };
    }

    if (result.response.status !== 202) {
      throw new Error(`Unexpected lookup status ${result.response.status}: ${JSON.stringify(result.body)}`);
    }

    expectPendingPayload(result.body);
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }

  throw new Error(
    `Timed out waiting for NIF lookup. Last response: ${lastResponse?.status ?? 'none'} ${JSON.stringify(lastBody)}`,
  );
}

async function main() {
  const health = await requestJson('/health');
  assert.equal(health.response.status, 200, `/health should return 200, got ${health.response.status}`);
  expectObject(health.body, 'health response');
  assert.equal(health.body.status, 'ok', 'Health status should be ok');
  assert.equal(typeof health.body.timestamp, 'string', 'Health timestamp should be a string');

  const docs = await requestJson('/docs-json');
  assert.equal(docs.response.status, 200, `/docs-json should return 200, got ${docs.response.status}`);
  expectObject(docs.body, 'docs JSON');
  assert.equal(typeof docs.body.openapi, 'string', 'Expected OpenAPI version string');
  assert.ok(docs.body.paths?.['/v1/nif/{nif}'], 'Expected /v1/nif/{nif} to be documented');

  const lookup = await waitForLookup();
  expectNifPayload(lookup.body);
  assert.equal(lookup.response.status, 200, 'Expected lookup to resolve with 200');

  const secondLookup = await requestJson(`/v1/nif/${encodeURIComponent(nif)}`, {
    headers: {
      'x-api-key': apiKey,
    },
  });

  assert.equal(secondLookup.response.status, 200, 'Second lookup should return 200');
  expectNifPayload(secondLookup.body);
  assert.equal(secondLookup.body.cached, true, 'Second lookup should be cached');

  console.log(
    JSON.stringify(
      {
        health: health.body,
        docs: { openapi: docs.body.openapi, paths: Object.keys(docs.body.paths || {}).length },
        lookup: lookup.body,
        cachedLookup: secondLookup.body,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exit(1);
});
