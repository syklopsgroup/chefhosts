#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${PROD_DATABASE_URL:-}" ]]; then
  echo "Error: PROD_DATABASE_URL is required." >&2
  exit 1
fi

tables=(
  User
  Event
  ChefProfile
  HostProfile
  Deal
  Dish
  EventInvite
  EventGuest
)

echo "Verifying production database row counts..."

for table in "${tables[@]}"; do
  exists="$(
    psql "$PROD_DATABASE_URL" -tA -v ON_ERROR_STOP=1 \
      -c "SELECT to_regclass('public.\"${table}\"') IS NOT NULL;"
  )"

  if [[ "$exists" != "t" ]]; then
    printf 'WARNING: table %-18s does not exist\n' "\"${table}\""
    continue
  fi

  count="$(
    psql "$PROD_DATABASE_URL" -tA -v ON_ERROR_STOP=1 \
      -c "SELECT COUNT(*) FROM \"${table}\";"
  )"
  printf '%-20s %s rows\n' "\"${table}\"" "$count"
done
