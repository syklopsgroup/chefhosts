#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${PROD_DATABASE_URL:-}" ]]; then
  echo "Error: PROD_DATABASE_URL is required." >&2
  exit 1
fi

timestamp="$(date +%Y%m%d-%H%M%S)"
backup_dir="backups"
backup_file="${backup_dir}/prod-backup-${timestamp}.sql"

mkdir -p "$backup_dir"

echo "Backing up production database..."
pg_dump "$PROD_DATABASE_URL" > "$backup_file"

echo "Production backup written to: $backup_file"
