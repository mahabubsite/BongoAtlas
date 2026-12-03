import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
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
    msg.includes('socket hang up') ||
    msg.includes('terminating connection') ||
    msg.includes('client has encountered a connection error')
  );
}

function isReadOnlySql(queryArg: any): boolean {
  const sqlText = typeof queryArg === 'string' ? queryArg : typeof queryArg?.text === 'string' ? queryArg.text : '';
  const trimmed = sqlText.trim().toLowerCase();
  return trimmed.startsWith('select ') || trimmed.startsWith('with ');
}

export const createPool = () => {
  if (!global._postgresPool) {
    const pool = new Pool({
      host: process.env.SQL_HOST,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      max: 8,
      idleTimeoutMillis: 8_000,
      connectionTimeoutMillis: 20_000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 5_000,
    });

    pool.on('error', (err) => {
      if (isTransientConnectionError(err)) {
        // Expected when Cloud SQL Developer Edition or proxy closes an idle socket; pg.Pool automatically replaces it
        return;
      }
      console.error('Unexpected error on idle SQL pool client:', err.message);
    });

    // Transparent retry for idempotent read queries when Cloud SQL / proxy drops an idle socket
    const originalQuery = pool.query.bind(pool) as (...args: any[]) => Promise<any>;
    (pool as any).query = async (...args: any[]) => {
      const canRetry = isReadOnlySql(args[0]) && typeof args[args.length - 1] !== 'function';
      const maxAttempts = canRetry ? 3 : 1;
      let lastErr: any;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          return await originalQuery(...args);
        } catch (err: any) {
          lastErr = err;
          if (attempt < maxAttempts && isTransientConnectionError(err)) {
            await new Promise((resolve) => setTimeout(resolve, attempt * 250));
            continue;
          }
          throw err;
        }
      }
      throw lastErr;
    };

    global._postgresPool = pool;
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
