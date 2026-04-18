export function renderTestUi(): string {
  return String.raw`<!doctype html>
<html lang="pt">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>API NIF - Teste</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0b0f14;
      --bg-soft: #111720;
      --panel: rgba(17, 23, 32, 0.84);
      --panel-strong: #161d28;
      --line: rgba(255, 255, 255, 0.08);
      --text: #f3efe6;
      --muted: #98a2b3;
      --accent: #d6a24d;
      --accent-soft: rgba(214, 162, 77, 0.18);
      --success: #4ade80;
      --warning: #f59e0b;
      --danger: #fb7185;
      --radius: 22px;
      --shadow: 0 24px 80px rgba(0, 0, 0, 0.42);
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      min-height: 100%;
      background:
        radial-gradient(circle at top left, rgba(214, 162, 77, 0.16), transparent 30%),
        radial-gradient(circle at 80% 10%, rgba(79, 70, 229, 0.14), transparent 22%),
        linear-gradient(180deg, #0b0f14 0%, #0f141c 100%);
      color: var(--text);
      font-family: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif;
    }

    body::before {
      content: "";
      position: fixed;
      inset: 0;
      pointer-events: none;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
      background-size: 36px 36px;
      mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.85), transparent 88%);
      opacity: 0.45;
    }

    body::after {
      content: "";
      position: fixed;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(circle at center, transparent 68%, rgba(0, 0, 0, 0.36) 100%);
    }

    .shell {
      position: relative;
      z-index: 1;
      width: min(1160px, calc(100vw - 32px));
      margin: 32px auto 40px;
      padding: 8px 0 0;
    }

    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1.6fr) minmax(280px, 0.8fr);
      gap: 20px;
      align-items: stretch;
      margin-bottom: 20px;
      animation: rise 700ms cubic-bezier(.16, 1, .3, 1) both;
    }

    .eyebrow {
      margin: 0 0 10px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      font-size: 0.74rem;
      color: var(--accent);
    }

    h1 {
      margin: 0;
      font-size: clamp(2.3rem, 4vw, 4.5rem);
      line-height: 0.96;
      letter-spacing: -0.04em;
      max-width: 9ch;
    }

    .lede {
      margin: 14px 0 0;
      max-width: 58ch;
      color: var(--muted);
      font-size: 1.02rem;
      line-height: 1.6;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .status-card, .panel {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
    }

    .status-card {
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 100%;
      border-top: 1px solid rgba(214, 162, 77, 0.24);
    }

    .status-label {
      margin: 0 0 10px;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.72rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      width: fit-content;
      padding: 10px 14px;
      border-radius: 999px;
      font-size: 0.92rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      border: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.03);
      margin-bottom: 12px;
    }

    .status-pill::before {
      content: "";
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: var(--muted);
      box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.04);
    }

    .status-pill.ok { color: var(--success); }
    .status-pill.ok::before { background: var(--success); }
    .status-pill.warn { color: var(--warning); }
    .status-pill.warn::before { background: var(--warning); }
    .status-pill.bad { color: var(--danger); }
    .status-pill.bad::before { background: var(--danger); }

    .status-copy {
      margin: 0;
      color: var(--muted);
      line-height: 1.55;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .panel {
      padding: 20px;
      display: grid;
      grid-template-columns: minmax(280px, 360px) minmax(0, 1fr);
      gap: 18px;
      animation: rise 800ms cubic-bezier(.16, 1, .3, 1) 90ms both;
    }

    .section-title {
      margin: 0 0 14px;
      color: var(--text);
      font-size: 0.92rem;
      text-transform: uppercase;
      letter-spacing: 0.18em;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .form-grid {
      display: grid;
      gap: 14px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      color: var(--muted);
      font-size: 0.84rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    input {
      width: 100%;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.03);
      color: var(--text);
      padding: 14px 15px;
      font-size: 1rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      outline: none;
      transition: border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;
    }

    input:focus {
      border-color: rgba(214, 162, 77, 0.6);
      box-shadow: 0 0 0 4px rgba(214, 162, 77, 0.14);
      transform: translateY(-1px);
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 4px;
    }

    button {
      border: 0;
      border-radius: 14px;
      padding: 13px 16px;
      font-size: 0.92rem;
      font-weight: 600;
      cursor: pointer;
      transition: transform 180ms ease, box-shadow 180ms ease, background 180ms ease, opacity 180ms ease;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    button:hover { transform: translateY(-1px); }
    button:disabled { cursor: wait; opacity: 0.65; transform: none; }

    .primary {
      background: linear-gradient(135deg, #d6a24d, #f0cf8a);
      color: #111;
      box-shadow: 0 14px 36px rgba(214, 162, 77, 0.26);
    }

    .ghost {
      background: rgba(255, 255, 255, 0.04);
      color: var(--text);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .meta {
      margin-top: 14px;
      display: grid;
      gap: 10px;
      color: var(--muted);
      font-size: 0.9rem;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .result {
      background: rgba(8, 12, 18, 0.45);
      border: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 18px;
      padding: 16px;
      min-height: 100%;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .result-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
    }

    .result-title {
      margin: 0;
      font-size: 1.15rem;
    }

    .result-subtitle {
      margin: 6px 0 0;
      color: var(--muted);
      font-size: 0.92rem;
      line-height: 1.5;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .result-code {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.03);
      color: var(--text);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8rem;
    }

    .kv-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .kv {
      padding: 12px 14px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.05);
      min-height: 78px;
    }

    .kv dt {
      margin: 0 0 6px;
      color: var(--muted);
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .kv dd {
      margin: 0;
      font-size: 0.98rem;
      line-height: 1.4;
      word-break: break-word;
    }

    pre {
      margin: 0;
      padding: 14px;
      border-radius: 16px;
      overflow: auto;
      background: rgba(0, 0, 0, 0.34);
      border: 1px solid rgba(255, 255, 255, 0.06);
      color: #e5e7eb;
      font-size: 0.82rem;
      line-height: 1.55;
      min-height: 220px;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .empty {
      color: #8b949e;
    }

    .footer {
      margin-top: 14px;
      color: var(--muted);
      font-size: 0.8rem;
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .pulse {
      animation: pulse 1.8s ease-in-out infinite;
    }

    @keyframes rise {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes pulse {
      0%, 100% { box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.04); }
      50% { box-shadow: 0 0 0 10px rgba(255, 255, 255, 0.02); }
    }

    @media (max-width: 960px) {
      .hero, .panel { grid-template-columns: 1fr; }
    }

    @media (max-width: 640px) {
      .shell { width: min(100vw - 20px, 1160px); margin: 20px auto 28px; }
      h1 { font-size: clamp(2rem, 10vw, 3rem); }
      .kv-grid { grid-template-columns: 1fr; }
      .panel, .status-card { padding: 16px; }
    }
  </style>
</head>
<body>
  <main class="shell">
    <section class="hero">
      <div>
        <p class="eyebrow">API NIF / bancada de testes</p>
        <h1>Consulta rápida do NIF angolano</h1>
        <p class="lede">
          Página simples para testar a API local. Faz health check, consulta o NIF e mostra o payload final
          com indicador de cache.
        </p>
      </div>
      <aside class="status-card">
        <div>
          <p class="status-label">Estado da API</p>
          <div id="healthPill" class="status-pill pulse">A verificar</div>
          <p id="healthCopy" class="status-copy">Aguarde o primeiro health check.</p>
        </div>
        <div class="meta">
          <div>URL base: <span id="baseUrlText">/</span></div>
          <div>Docs: <a href="/docs" style="color: var(--accent); text-decoration: none;">/docs</a></div>
        </div>
      </aside>
    </section>

    <section class="panel">
      <div>
        <p class="section-title">Consulta</p>
        <form id="lookupForm" class="form-grid">
          <div>
            <label for="apiKey">API Key</label>
            <input id="apiKey" name="apiKey" type="password" value="change-me" autocomplete="off" spellcheck="false">
          </div>
          <div>
            <label for="nif">NIF</label>
            <input id="nif" name="nif" type="text" value="000181960LA019" autocomplete="off" spellcheck="false">
          </div>
          <div class="actions">
            <button id="healthButton" class="ghost" type="button">Ver health</button>
            <button id="lookupButton" class="primary" type="submit">Consultar NIF</button>
          </div>
        </form>
        <div class="meta">
          <div>Os pedidos usam o mesmo origin, sem CORS extra.</div>
          <div>Se o lookup demorar, a página volta a tentar automaticamente.</div>
        </div>
      </div>

      <div class="result">
        <div class="result-head">
          <div>
            <p class="result-title" id="resultTitle">Pronto para consulta</p>
            <p class="result-subtitle" id="resultSubtitle">O resultado aparece aqui depois do primeiro pedido.</p>
          </div>
          <div id="resultCode" class="result-code">sem resposta</div>
        </div>

        <dl class="kv-grid">
          <div class="kv"><dt>NIF</dt><dd id="fieldNif" class="empty">-</dd></div>
          <div class="kv"><dt>Nome</dt><dd id="fieldNome" class="empty">-</dd></div>
          <div class="kv"><dt>Tipo</dt><dd id="fieldTipo" class="empty">-</dd></div>
          <div class="kv"><dt>Estado</dt><dd id="fieldEstado" class="empty">-</dd></div>
          <div class="kv"><dt>Inadimplente</dt><dd id="fieldInadimplente" class="empty">-</dd></div>
          <div class="kv"><dt>Regime IVA</dt><dd id="fieldRegimeIva" class="empty">-</dd></div>
          <div class="kv"><dt>Residência</dt><dd id="fieldResidencia" class="empty">-</dd></div>
          <div class="kv"><dt>Cache</dt><dd id="fieldCached" class="empty">-</dd></div>
        </dl>

        <pre id="rawJson" class="empty">O JSON cru aparece aqui.</pre>
      </div>
    </section>

    <div class="footer">API NIF local test bench</div>
  </main>

  <script>
    const healthPill = document.getElementById('healthPill');
    const healthCopy = document.getElementById('healthCopy');
    const lookupForm = document.getElementById('lookupForm');
    const healthButton = document.getElementById('healthButton');
    const lookupButton = document.getElementById('lookupButton');
    const apiKeyInput = document.getElementById('apiKey');
    const nifInput = document.getElementById('nif');
    const resultTitle = document.getElementById('resultTitle');
    const resultSubtitle = document.getElementById('resultSubtitle');
    const resultCode = document.getElementById('resultCode');
    const rawJson = document.getElementById('rawJson');
    const baseUrlText = document.getElementById('baseUrlText');

    const fieldIds = {
      nif: document.getElementById('fieldNif'),
      nome: document.getElementById('fieldNome'),
      tipo: document.getElementById('fieldTipo'),
      estado: document.getElementById('fieldEstado'),
      inadimplente: document.getElementById('fieldInadimplente'),
      regime_iva: document.getElementById('fieldRegimeIva'),
      residencia: document.getElementById('fieldResidencia'),
      cached: document.getElementById('fieldCached'),
    };

    let healthTimer = null;
    let lookupAbort = null;

    function sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }

    function setHealthState(kind, title, details) {
      healthPill.className = 'status-pill ' + kind + (kind === 'warn' ? ' pulse' : '');
      healthPill.textContent = title;
      healthCopy.textContent = details;
    }

    function setResultState(code, title, subtitle) {
      resultCode.textContent = code;
      resultTitle.textContent = title;
      resultSubtitle.textContent = subtitle;
    }

    function clearFields() {
      for (const node of Object.values(fieldIds)) {
        node.textContent = '-';
        node.classList.add('empty');
      }
      rawJson.textContent = 'O JSON cru aparece aqui.';
      rawJson.classList.add('empty');
    }

    function fillFields(payload) {
      const values = {
        nif: payload.nif,
        nome: payload.nome,
        tipo: payload.tipo,
        estado: payload.estado,
        inadimplente: payload.inadimplente,
        regime_iva: payload.regime_iva,
        residencia: payload.residencia,
        cached: String(payload.cached),
      };

      for (const [key, value] of Object.entries(values)) {
        const node = fieldIds[key];
        node.textContent = value;
        node.classList.remove('empty');
      }

      rawJson.textContent = JSON.stringify(payload, null, 2);
      rawJson.classList.remove('empty');
    }

    async function fetchJson(path, options) {
      const response = await fetch(path, options);
      const text = await response.text();
      let body = null;

      if (text) {
        try {
          body = JSON.parse(text);
        } catch {
          body = text;
        }
      }

      return { response, body };
    }

    async function checkHealth() {
      const startedAt = performance.now();
      setHealthState('warn', 'A verificar', 'A consultar /health...');

      try {
        const { response, body } = await fetchJson('/health');
        const elapsed = Math.round(performance.now() - startedAt);

        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }

        setHealthState('ok', 'Online', 'Health ok em ' + elapsed + ' ms · ' + body.timestamp);
        baseUrlText.textContent = window.location.origin;
      } catch (error) {
        setHealthState('bad', 'Offline', error instanceof Error ? error.message : String(error));
      }
    }

    async function lookupNif() {
      const apiKey = apiKeyInput.value.trim();
      const nif = nifInput.value.trim();
      const startedAt = performance.now();

      if (!apiKey) {
        setResultState('erro', 'API key em falta', 'Preencha a chave antes de consultar.');
        return;
      }

      if (!nif) {
        setResultState('erro', 'NIF em falta', 'Preencha o número antes de consultar.');
        return;
      }

      if (lookupAbort) {
        lookupAbort.abort();
      }

      lookupAbort = new AbortController();
      lookupButton.disabled = true;
      healthButton.disabled = true;
      setResultState('aguardar', 'A consultar...', 'A enviar pedido para /v1/nif/' + nif);
      clearFields();

      let attempt = 0;
      const maxAttempts = 18;

      try {
        while (attempt < maxAttempts) {
          attempt += 1;
          const { response, body } = await fetchJson('/v1/nif/' + encodeURIComponent(nif), {
            signal: lookupAbort.signal,
            headers: {
              'x-api-key': apiKey,
            },
          });

          const elapsed = Math.round(performance.now() - startedAt);

          if (response.status === 200) {
            fillFields(body);
            setResultState('200 OK', body.cached ? 'Resultado servido do cache' : 'Resultado fresco da AGT', 'Concluído em ' + elapsed + ' ms');
            return;
          }

          if (response.status === 202) {
            const retryAfter = Math.max(1, Number(body?.retry_after_seconds || 2));
            setResultState('202 Processing', 'Lookup em processamento', 'A aguardar o worker · tentativa ' + attempt + ' de ' + maxAttempts);
            fillFields({
              nif: body.nif || nif,
              nome: 'A processar',
              tipo: '-',
              estado: '-',
              inadimplente: '-',
              regime_iva: '-',
              residencia: '-',
              cached: false,
              source: 'AGT',
              timestamp: body.timestamp || new Date().toISOString(),
            });
            await sleep(Math.min(5000, retryAfter * 1000));
            continue;
          }

          const message = body && typeof body === 'object'
            ? (body.message || body.error || ('HTTP ' + response.status))
            : ('HTTP ' + response.status);

          throw new Error(message);
        }

        throw new Error('Lookup ainda em processamento após várias tentativas.');
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setResultState('erro', 'Falha na consulta', message);
        rawJson.textContent = message;
        rawJson.classList.remove('empty');
      } finally {
        lookupButton.disabled = false;
        healthButton.disabled = false;
      }
    }

    lookupForm.addEventListener('submit', (event) => {
      event.preventDefault();
      lookupNif();
    });

    healthButton.addEventListener('click', () => {
      checkHealth();
    });

    apiKeyInput.addEventListener('change', () => {
      localStorage.setItem('api-key', apiKeyInput.value.trim());
    });

    nifInput.addEventListener('change', () => {
      localStorage.setItem('test-nif', nifInput.value.trim());
    });

    const savedApiKey = localStorage.getItem('api-key');
    const savedNif = localStorage.getItem('test-nif');
    if (savedApiKey) apiKeyInput.value = savedApiKey;
    if (savedNif) nifInput.value = savedNif;

    checkHealth();
    setInterval(checkHealth, 30000);
    baseUrlText.textContent = window.location.origin;
  </script>
</body>
</html>`;
}
