#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${PROD_DATABASE_URL:-}" ]]; then
  echo "Error: PROD_DATABASE_URL is required." >&2
  exit 1
fi

import_file="${1:-backups/local-latest.sql}"

if [[ ! -f "$import_file" ]]; then
  echo "Error: import file not found: $import_file" >&2
  echo "Run npm run db:export:local first, or pass a custom dump path." >&2
  exit 1
fi

echo "Importing $import_file into production database..."
psql "$PROD_DATABASE_URL" < "$import_file"

echo "Production import complete."
