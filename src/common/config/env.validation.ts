type EnvInput = Record<string, unknown>;

function requireValue(env: EnvInput, key: string): string {
  const value = env[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value.trim();
}

function toInt(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

function toBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'y', 'on'].includes(normalized)) {
      return true;
    }
    if (['false', '0', 'no', 'n', 'off'].includes(normalized)) {
      return false;
    }
  }

  return fallback;
}

export function validateEnv(env: EnvInput): EnvInput {
  const databaseUrl = requireValue(env, 'DATABASE_URL');
  const redisUrl = requireValue(env, 'REDIS_URL');
  const apiKey = requireValue(env, 'API_KEY');

  return {
    ...env,
    NODE_ENV: typeof env.NODE_ENV === 'string' && env.NODE_ENV.trim() ? env.NODE_ENV.trim() : 'development',
    PORT: toInt(env.PORT, 3000),
    TRUST_PROXY: toBoolean(env.TRUST_PROXY, true),
    API_KEY: apiKey,
    DATABASE_URL: databaseUrl,
    REDIS_URL: redisUrl,
    AGT_BASE_URL:
      typeof env.AGT_BASE_URL === 'string' && env.AGT_BASE_URL.trim()
        ? env.AGT_BASE_URL.trim()
        : 'https://portaldocontribuinte.minfin.gov.ao',
    LOOKUP_WAIT_TIMEOUT_MS: toInt(env.LOOKUP_WAIT_TIMEOUT_MS, 15_000),
    LOOKUP_POLL_INTERVAL_MS: toInt(env.LOOKUP_POLL_INTERVAL_MS, 500),
    LOOKUP_SESSION_TTL_SECONDS: toInt(env.LOOKUP_SESSION_TTL_SECONDS, 900),
    LOOKUP_RESULT_TTL_SECONDS: toInt(env.LOOKUP_RESULT_TTL_SECONDS, 3600),
    SCRAPER_TIMEOUT_MS: toInt(env.SCRAPER_TIMEOUT_MS, 20_000),
    SCRAPER_MAX_RETRIES: toInt(env.SCRAPER_MAX_RETRIES, 3),
    SCRAPER_DELAY_MIN_MS: toInt(env.SCRAPER_DELAY_MIN_MS, 1000),
    SCRAPER_DELAY_MAX_MS: toInt(env.SCRAPER_DELAY_MAX_MS, 2000),
    SCRAPER_TLS_REJECT_UNAUTHORIZED: toBoolean(env.SCRAPER_TLS_REJECT_UNAUTHORIZED, false),
    SCRAPER_USER_AGENT_POOL:
      typeof env.SCRAPER_USER_AGENT_POOL === 'string' && env.SCRAPER_USER_AGENT_POOL.trim()
        ? env.SCRAPER_USER_AGENT_POOL.trim()
        : [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          ].join('|'),
    WORKER_CONCURRENCY: toInt(env.WORKER_CONCURRENCY, 5),
    CACHE_TTL_SECONDS: toInt(env.CACHE_TTL_SECONDS, 86_400),
  };
}
