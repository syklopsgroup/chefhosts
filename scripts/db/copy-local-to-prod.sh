#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${LOCAL_DATABASE_URL:-}" ]]; then
  echo "Error: LOCAL_DATABASE_URL is required." >&2
  exit 1
fi

if [[ -z "${PROD_DATABASE_URL:-}" ]]; then
  echo "Error: PROD_DATABASE_URL is required." >&2
  exit 1
fi

cat <<'TEXT'
WARNING: This will copy the local PostgreSQL database into production.

This is destructive:
- the current production database will be backed up first
- the production public schema will be dropped and recreated
- local data will be imported into production

Use this only for MVP/dev environments where overwriting production data is acceptable.
TEXT

printf '\nType "COPY LOCAL TO PROD" to continue: '
read -r confirmation

if [[ "$confirmation" != "COPY LOCAL TO PROD" ]]; then
  echo "Confirmation did not match. Aborting."
  exit 1
fi

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

"${script_dir}/backup-prod.sh"
"${script_dir}/export-local.sh"
CONFIRM_RESET_PROD=YES "${script_dir}/reset-prod.sh"
"${script_dir}/import-local-to-prod.sh"
"${script_dir}/verify-prod.sh"

echo "Local-to-production database copy complete."
