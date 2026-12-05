import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

function normalizeDbUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  let value = raw.trim().replace(/^(?:DATABASE_URL|POSTGRES_URL|NEON_DATABASE_URL)\s*=\s*/i, '').trim();
  const m = value.match(/^(?:psql\s+)?['"]?(postgres(?:ql)?:\/\/[^\s'"]+)['"]?$/i);
  if (m) value = m[1];
  else value = value.replace(/^['"]+|['"]+$/g, '').trim();
  try {
    const u = new URL(value);
    if ((u.protocol === 'postgres:' || u.protocol === 'postgresql:') && u.hostname.toLowerCase() !== 'base') {
      return value;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

const databaseUrl = normalizeDbUrl(process.env.DATABASE_URL) || normalizeDbUrl(process.env.POSTGRES_URL);
const sqlHost = process.env.SQL_HOST?.trim();
const sqlDbName = process.env.SQL_DB_NAME?.trim();
const adminUser = (process.env.SQL_ADMIN_USER || process.env.SQL_USER)?.trim();
const adminPassword = (process.env.SQL_ADMIN_PASSWORD || process.env.SQL_PASSWORD)?.trim();

if (!databaseUrl && (!sqlHost || !sqlDbName || !adminUser || !adminPassword)) {
  throw new Error(
    'Set a valid DATABASE_URL (postgres:// or postgresql:// without quotes or "psql" prefix) or SQL_HOST, SQL_DB_NAME, SQL_ADMIN_USER, and SQL_ADMIN_PASSWORD.'
  );
}

const dbCredentials = databaseUrl
  ? {
      url: databaseUrl,
    }
  : {
      host: sqlHost!,
      user: adminUser!,
      password: adminPassword!,
      database: sqlDbName!,
      ssl: process.env.SQL_SSL === 'true',
    };

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials,
  verbose: true,
});
