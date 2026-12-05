import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

const TRANSIENT_PG_CODES = new Set([
  '57P01', // admin_shutdown
  '57P02', // crash_shutdown
  '57P03', // cannot_connect_now
  '08000', // connection_exception
  '08003', // connection_does_not_exist
  '08006', // connection_failure
  'ECONNRESET',
  'ECONNREFUSED',
  'ENOTCONN',
  'ENOENT', // Cloud SQL Unix socket momentarily recreating (.s.PGSQL.5432)
  'EAI_AGAIN',
  'EPIPE',
  'ETIMEDOUT',
]);

function isTransientConnectionError(err: any): boolean {
  if (!err) return false;
  const code = String(err.code || err.cause?.code || '');
  if (TRANSIENT_PG_CODES.has(code)) return true;
  const msg = String(err.message || err.cause?.message || '').toLowerCase();
  return (
    msg.includes('connection terminated unexpectedly') ||
    msg.includes('connection terminated') ||
    msg.includes('econnreset') ||
    msg.includes('econnrefused') ||
    msg.includes('.s.pgsql.') ||
    msg.includes('socket hang up') ||
    msg.includes('terminating connection') ||
    msg.includes('client has encountered a connection error') ||
    msg.includes('connection ended unexpectedly')
  );
}

function isReadOnlySql(queryArg: any): boolean {
  const sqlText =
    typeof queryArg === 'string'
      ? queryArg
      : typeof queryArg?.text === 'string'
        ? queryArg.text
        : '';
  const trimmed = sqlText.trim().toLowerCase();
  return trimmed.startsWith('select ') || trimmed.startsWith('with ');
}

function normalizeDatabaseUrl(raw?: string | null): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (!value) return null;

  // Strip accidental env var assignment prefix (e.g. "DATABASE_URL=postgresql://...")
  value = value.replace(/^(?:DATABASE_URL|POSTGRES_URL|NEON_DATABASE_URL)\s*=\s*/i, '').trim();

  // Extract URI if user pasted Neon's CLI command (`psql 'postgresql://...'`) or wrapped it in quotes
  const extracted = value.match(/^(?:psql\s+)?['"]?(postgres(?:ql)?:\/\/[^\s'"]+)['"]?$/i);
  if (extracted) {
    value = extracted[1];
  } else {
    value = value.replace(/^['"]+|['"]+$/g, '').trim();
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
      return null;
    }
    const hasUnixSocket = Boolean(parsed.searchParams.get('host')?.trim());
    // Reject pg-connection-string's fallback dummy hostname "base" or empty host without socket
    if ((!parsed.hostname && !hasUnixSocket) || parsed.hostname.toLowerCase() === 'base') {
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

let warnedMalformedUrl = false;

function resolveValidDatabaseUrl(): { url: string | null; rawInvalid: boolean } {
  const rawPrimary = process.env.DATABASE_URL?.trim();
  const rawSecondary = process.env.POSTGRES_URL?.trim();
  const validPrimary = normalizeDatabaseUrl(rawPrimary);
  if (validPrimary) return { url: validPrimary, rawInvalid: false };
  const validSecondary = normalizeDatabaseUrl(rawSecondary);
  if (validSecondary) return { url: validSecondary, rawInvalid: false };
  const rawInvalid = Boolean(rawPrimary || rawSecondary);
  if (rawInvalid && !warnedMalformedUrl) {
    warnedMalformedUrl = true;
    console.warn(
      '[db] Ignoring invalid DATABASE_URL/POSTGRES_URL (expected postgres:// or postgresql:// URI without quotes or "psql" prefix).'
    );
  }
  return { url: null, rawInvalid };
}

function hasLegacySqlConfig(): boolean {
  return Boolean(
    process.env.SQL_HOST?.trim() &&
      process.env.SQL_USER?.trim() &&
      process.env.SQL_DB_NAME?.trim()
  );
}

export function isServerlessRuntime(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

export function isDatabaseConfigured(): boolean {
  const { url } = resolveValidDatabaseUrl();
  return Boolean(url) || hasLegacySqlConfig();
}

export function getDatabaseMode(): 'database_url' | 'legacy_sql_env' | 'invalid_url' | 'unconfigured' {
  const { url, rawInvalid } = resolveValidDatabaseUrl();
  if (url) return 'database_url';
  if (hasLegacySqlConfig()) return 'legacy_sql_env';
  if (rawInvalid) return 'invalid_url';
  return 'unconfigured';
}

function shouldUseSslForUrl(connectionString: string): boolean {
  const lower = connectionString.toLowerCase();
  if (lower.includes('sslmode=disable')) return false;
  if (lower.includes('localhost') || lower.includes('127.0.0.1')) {
    return lower.includes('sslmode=require') || lower.includes('sslmode=verify');
  }
  // Hosted PostgreSQL providers (Neon, Supabase, Railway, Cloud SQL public IP) require SSL
  return true;
}

function buildPoolConfig(): PoolConfig {
  const serverless = isServerlessRuntime();
  const baseConfig: PoolConfig = {
    // Keep serverless connection pool tiny so Neon Free / PgBouncer pooler limits are never exhausted
    max: serverless ? 3 : 8,
    idleTimeoutMillis: serverless ? 5_000 : 8_000,
    connectionTimeoutMillis: 15_000,
    allowExitOnIdle: serverless,
    keepAlive: !serverless,
    keepAliveInitialDelayMillis: serverless ? undefined : 5_000,
  };

  const { url: databaseUrl } = resolveValidDatabaseUrl();
  if (databaseUrl) {
    return {
      ...baseConfig,
      connectionString: databaseUrl,
      ssl: shouldUseSslForUrl(databaseUrl) ? { rejectUnauthorized: false } : false,
    };
  }

  if (hasLegacySqlConfig()) {
    // Backward-compatible Google AI Studio / Cloud SQL configuration
    const sqlHost = process.env.SQL_HOST!.trim();
    const useLegacySsl =
      process.env.SQL_SSL === 'true' ||
      (!sqlHost.startsWith('/') &&
        sqlHost !== 'localhost' &&
        sqlHost !== '127.0.0.1' &&
        process.env.SQL_SSL !== 'false' &&
        serverless);

    return {
      ...baseConfig,
      host: sqlHost,
      port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : 5432,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      ...(useLegacySsl ? { ssl: { rejectUnauthorized: false } } : {}),
    };
  }

  return baseConfig;
}

function scrubDatabaseErrorMessage(raw: any): string {
  return String(raw || 'Unknown database error').replace(
    /postgres(?:ql)?:\/\/[^\s'"]+/gi,
    '[redacted-db-uri]'
  );
}

function summarizeQueryKind(queryArg: any): string {
  const sqlText =
    typeof queryArg === 'string'
      ? queryArg
      : typeof queryArg?.text === 'string'
        ? queryArg.text
        : '';
  const firstWord = sqlText.trim().split(/\s+/)[0]?.toUpperCase() || 'SQL';
  return firstWord.slice(0, 16);
}

export const createPool = () => {
  if (!global._postgresPool) {
    const mode = getDatabaseMode();
    const configured = isDatabaseConfigured();
    const serverless = isServerlessRuntime();
    console.info('[db] Initializing PostgreSQL pool', {
      mode,
      configured,
      serverless,
    });

    const pool = new Pool(buildPoolConfig());

    pool.on('error', (err) => {
      if (isTransientConnectionError(err)) {
        // Expected when Neon scale-to-zero or Cloud SQL closes an idle socket; pg.Pool automatically replaces it
        return;
      }
      console.error('[db] Unexpected error on idle SQL pool client:', {
        code: (err as any)?.code,
        message: scrubDatabaseErrorMessage(err?.message),
      });
    });

    // Transparent retry for idempotent read queries when Cloud SQL socket or Neon scale-to-zero briefly reconnects
    const originalQuery = pool.query.bind(pool) as (...args: any[]) => Promise<any>;
    const retryDelaysMs = [250, 500, 900, 1400];
    (pool as any).query = async (...args: any[]) => {
      const canRetry = isReadOnlySql(args[0]) && typeof args[args.length - 1] !== 'function';
      const maxAttempts = canRetry ? retryDelaysMs.length + 1 : 1;
      const queryKind = summarizeQueryKind(args[0]);
      let lastErr: any;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          return await originalQuery(...args);
        } catch (err: any) {
          lastErr = err;
          const code = err?.code || err?.cause?.code;
          if (attempt < maxAttempts && isTransientConnectionError(err)) {
            console.warn('[db-query] Transient connection error, retrying', {
              queryKind,
              attempt,
              code,
            });
            await new Promise((resolve) => setTimeout(resolve, retryDelaysMs[attempt - 1] ?? 500));
            continue;
          }
          console.error('[db-query] Query execution failed', {
            queryKind,
            attempt,
            code,
            message: scrubDatabaseErrorMessage(err?.message),
          });
          throw err;
        }
      }
      throw lastErr;
    };

    global._postgresPool = pool;
  }
  return global._postgresPool;
};

export const pool = createPool();
export const db = drizzle(pool, { schema });

const CORE_REQUIRED_TABLES = [
  'users',
  'languages',
  'divisions',
  'districts',
  'historical_periods',
  'historical_places',
  'personalities',
  'articles',
  'site_settings',
  'quiz_categories',
  'quiz_questions',
];

export async function checkDatabaseHealth(): Promise<{
  ok: boolean;
  configured: boolean;
  connected: boolean;
  schemaAvailable: boolean;
  tableCount: number;
  missingCoreTables: string[];
  mode: string;
  latencyMs: number;
  error?: string;
  errorCode?: string;
}> {
  const mode = getDatabaseMode();
  const configured = isDatabaseConfigured();
  if (!configured || mode === 'unconfigured' || mode === 'invalid_url') {
    return {
      ok: false,
      configured: false,
      connected: false,
      schemaAvailable: false,
      tableCount: 0,
      missingCoreTables: CORE_REQUIRED_TABLES,
      mode,
      latencyMs: 0,
      error:
        mode === 'invalid_url'
          ? 'DATABASE_URL is malformed (expected postgres:// or postgresql:// URI without quotes or "psql" prefix).'
          : 'Database environment variables are not configured (set DATABASE_URL).',
    };
  }
  const start = performance.now();
  try {
    await pool.query('SELECT 1 AS ok');
    const tablesRes = await pool.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`
    );
    const existing = new Set<string>(tablesRes.rows.map((r: any) => String(r.tablename)));
    const missingCoreTables = CORE_REQUIRED_TABLES.filter((t) => !existing.has(t));
    const schemaAvailable = missingCoreTables.length === 0;
    const latencyMs = Math.round(performance.now() - start);
    console.info('[db-health] Probe complete', {
      mode,
      connected: true,
      schemaAvailable,
      tableCount: existing.size,
      latencyMs,
    });
    return {
      ok: schemaAvailable,
      configured: true,
      connected: true,
      schemaAvailable,
      tableCount: existing.size,
      missingCoreTables,
      mode,
      latencyMs,
      ...(!schemaAvailable
        ? { error: `Missing core tables: ${missingCoreTables.join(', ')}` }
        : {}),
    };
  } catch (err: any) {
    const code = err?.code || err?.cause?.code || undefined;
    const safeMsg = scrubDatabaseErrorMessage(err?.message || 'Database connection failed');
    console.error('[db-health] Health check failed:', {
      mode,
      code,
      message: safeMsg,
    });
    return {
      ok: false,
      configured: true,
      connected: false,
      schemaAvailable: false,
      tableCount: 0,
      missingCoreTables: CORE_REQUIRED_TABLES,
      mode,
      latencyMs: Math.round(performance.now() - start),
      error: 'Unable to reach PostgreSQL database.',
      ...(code ? { errorCode: String(code) } : {}),
    };
  }
}
