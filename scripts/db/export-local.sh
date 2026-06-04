#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${LOCAL_DATABASE_URL:-}" ]]; then
  echo "Error: LOCAL_DATABASE_URL is required." >&2
  exit 1
fi

timestamp="$(date +%Y%m%d-%H%M%S)"
backup_dir="backups"
export_file="${backup_dir}/local-export-${timestamp}.sql"
latest_file="${backup_dir}/local-latest.sql"

mkdir -p "$backup_dir"

echo "Exporting local database..."
pg_dump --clean --if-exists --no-owner --no-privileges "$LOCAL_DATABASE_URL" > "$export_file"
cp "$export_file" "$latest_file"

echo "Local export written to: $export_file"
echo "Latest local export updated at: $latest_file"
