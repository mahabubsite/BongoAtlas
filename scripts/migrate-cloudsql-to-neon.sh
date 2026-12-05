#!/usr/bin/env bash
# =============================================================================
# BongoAtlas Safe PostgreSQL Migration Script: Google Cloud SQL -> Neon Free
#
# SAFETY GUARANTEES:
# - Never modifies, truncates, or deletes the original Cloud SQL database.
# - Always saves a timestamped local backup file first.
# - Verifies all tables and row counts in Neon after import.
#
# USAGE:
#   export SOURCE_DATABASE_URL="postgresql://user:pass@cloudsql-host:5432/dbname?sslmode=require"
#   export TARGET_NEON_URL="postgresql://neondb_owner:pass@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require"
#   bash scripts/migrate-cloudsql-to-neon.sh
# =============================================================================
set -euo pipefail

if [[ -z "${SOURCE_DATABASE_URL:-}" || -z "${TARGET_NEON_URL:-}" ]]; then
  echo "ERROR: Set both SOURCE_DATABASE_URL and TARGET_NEON_URL environment variables before running."
  echo "Tip: Use Neon's DIRECT (non-pooler) connection string for TARGET_NEON_URL during pg_restore."
  exit 1
fi

command -v pg_dump >/dev/null 2>&1 || { echo "ERROR: pg_dump is required (install postgresql-client)."; exit 1; }
command -v pg_restore >/dev/null 2>&1 || { echo "ERROR: pg_restore is required (install postgresql-client)."; exit 1; }

BACKUP_DIR="backups"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
DUMP_FILE="${BACKUP_DIR}/bongoatlas_cloudsql_${STAMP}.dump"

echo "1/4 Verifying source Cloud SQL database (read-only)..."
DATABASE_URL="$SOURCE_DATABASE_URL" node scripts/verify-database.mjs

echo "2/4 Creating lossless custom-format backup at ${DUMP_FILE}..."
pg_dump \
  --format=custom \
  --no-owner \
  --no-privileges \
  --verbose \
  --file="$DUMP_FILE" \
  "$SOURCE_DATABASE_URL"

echo "3/4 Restoring schema and all records into Neon PostgreSQL (existing source untouched)..."
pg_restore \
  --no-owner \
  --no-privileges \
  --exit-on-error \
  --dbname="$TARGET_NEON_URL" \
  "$DUMP_FILE"

echo "4/4 Verifying all tables, row counts, and media references in Neon..."
DATABASE_URL="$TARGET_NEON_URL" node scripts/verify-database.mjs

echo ""
echo "MIGRATION COMPLETE & VERIFIED!"
echo "Backup preserved at: ${DUMP_FILE}"
echo "Next step: Set Vercel DATABASE_URL to your Neon POOLED connection string (?sslmode=require) and redeploy."
