#!/usr/bin/env node
/**
 * BongoAtlas Non-Destructive PostgreSQL Verification Script
 * Verifies connectivity, all 25 required tables, row counts, and media references.
 * Uses DATABASE_URL if set, otherwise falls back to SQL_HOST / SQL_USER / SQL_PASSWORD / SQL_DB_NAME.
 */
import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

const REQUIRED_TABLES = [
  'users',
  'languages',
  'divisions',
  'districts',
  'local_units',
  'historical_periods',
  'historical_places',
  'place_timeline_events',
  'historical_events',
  'personalities',
  'articles',
  'sources',
  'content_sources',
  'translations',
  'media_assets',
  'user_contributions',
  'bookmarks',
  'site_settings',
  'audit_logs',
  'newsletter_subscribers',
  'travel_reviews',
  'travel_itineraries',
  'quiz_categories',
  'quiz_questions',
  'quiz_attempts',
  'user_quiz_stats',
];

function normalizeDbUrl(raw) {
  if (!raw) return null;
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
    return null;
  }
  return null;
}

function createVerificationPool() {
  const url = normalizeDbUrl(process.env.DATABASE_URL) || normalizeDbUrl(process.env.POSTGRES_URL);
  if (url) {
    const lower = url.toLowerCase();
    const useSsl = !lower.includes('sslmode=disable') && !lower.includes('localhost') && !lower.includes('127.0.0.1');
    return new Pool({
      connectionString: url,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: 2,
      connectionTimeoutMillis: 15_000,
    });
  }
  return new Pool({
    host: process.env.SQL_HOST,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    max: 2,
    connectionTimeoutMillis: 15_000,
  });
}

async function main() {
  const pool = createVerificationPool();
  try {
    const ping = await pool.query('SELECT current_database() AS db, version() AS ver');
    console.log(`\nConnected to PostgreSQL database: ${ping.rows[0].db}`);
    console.log(`Server: ${String(ping.rows[0].ver).split(',')[0]}\n`);

    const existingRes = await pool.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
    );
    const existingSet = new Set(existingRes.rows.map((r) => r.tablename));

    let missingCount = 0;
    console.log('Table Verification & Row Counts:');
    console.log('-'.repeat(48));

    for (const table of REQUIRED_TABLES) {
      if (!existingSet.has(table)) {
        missingCount += 1;
        console.log(`MISSING  ${table}`);
        continue;
      }
      const res = await pool.query(`SELECT COUNT(*)::int AS cnt FROM "${table}"`);
      console.log(`OK       ${table.padEnd(26)} ${String(res.rows[0].cnt).padStart(6)} rows`);
    }

    // Check critical media references on historical_places
    if (existingSet.has('historical_places')) {
      const mediaCheck = await pool.query(
        `SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE cover_image IS NOT NULL AND cover_image <> '')::int AS with_cover,
          COUNT(*) FILTER (WHERE cover_image LIKE '/uploads/%')::int AS local_uploads
         FROM historical_places`
      );
      const m = mediaCheck.rows[0];
      console.log('-'.repeat(48));
      console.log(
        `Places Media Audit: ${m.with_cover}/${m.total} have cover_image (${m.local_uploads} reference /uploads/*)`
      );
      if (m.local_uploads > 0) {
        console.log(
          'NOTE: Any /uploads/* images must be uploaded to your Cloudflare R2 bucket under the same path or updated to R2_PUBLIC_URL before retiring local storage.'
        );
      }
    }

    console.log('-'.repeat(48));
    if (missingCount > 0) {
      console.error(`Verification FAILED: ${missingCount} required tables are missing.`);
      process.exit(1);
    }
    console.log(`Verification PASSED: All ${REQUIRED_TABLES.length} tables exist and are readable.\n`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Database verification failed:', err.message);
  process.exit(1);
});
