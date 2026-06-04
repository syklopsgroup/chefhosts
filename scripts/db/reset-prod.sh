#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${PROD_DATABASE_URL:-}" ]]; then
  echo "Error: PROD_DATABASE_URL is required." >&2
  exit 1
fi

if [[ "${CONFIRM_RESET_PROD:-}" != "YES" ]]; then
  echo "Refusing to reset production." >&2
  echo "Set CONFIRM_RESET_PROD=YES to confirm this destructive action." >&2
  exit 1
fi

echo "WARNING: resetting production public schema. Existing production data will be overwritten."
psql "$PROD_DATABASE_URL" <<'SQL'
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO public;
SQL

echo "Production public schema reset complete."
