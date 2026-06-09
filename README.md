# ChefHosts

ChefHosts is a warm, premium marketplace MVP for private dining events. Every
registered account is a Host by default; Chef is optional, Admin is internal,
and guest participation is tracked through event invitations.

Hosts create private dining opportunities, chefs express interest and negotiate
deals, guests anonymously rate dishes, and chefs rate hosts after completed
events.

## Current MVP

- Host dashboard and event creation
- Chef directory by region
- Chef opportunity browser for open host events
- Deal negotiation with mock payment and payout statuses
- Event menu management for booked events
- Anonymous guest dish and chef ratings
- Chef-to-host ratings after completion
- Host profile reputation summaries
- Admin dashboard with PostgreSQL-backed tables
- Auth.js email/password auth with optional Google OAuth
- Provider-based email notifications with console, Mailpit, or Resend
- Prisma/PostgreSQL marketplace persistence

## Persistence Boundaries

The core marketplace experience is backed by PostgreSQL through Prisma:
users, roles, profiles, events, interests, deals, dishes, invites, event
guests, ratings, and reputation summaries.

There are no real payments, payouts, or moderation actions wired yet. Payment
and payout fields remain mock database statuses. Stripe Connect TODOs live in
`prisma/schema.prisma`.

Stripe Connect is intentionally not installed or integrated. Future work should
replace mock payment statuses only after implementing chef onboarding, host
checkout, platform fees, chef payout, refund/cancellation logic, and dispute
handling.

## Stack

- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Prisma 6 with PostgreSQL datasource
- Local shadcn-style UI primitives

ChefHosts currently pins Prisma CLI and Prisma Client to Prisma `6.x` for
simpler Render deployment with `DATABASE_URL` in `prisma/schema.prisma`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If that port is already in
use, run:

```bash
npm run dev -- -p 3001
```

## Database

Local PostgreSQL with Docker:

```bash
docker run --name chefhosts-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=chefhosts \
  -p 5432:5432 \
  -d postgres:16
```

Set `DATABASE_URL`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/chefhosts?schema=public"
```

Run Prisma locally:

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

For local migrations instead of `db push`:

```bash
npx prisma migrate dev
```

Render PostgreSQL setup:

- Create a Render PostgreSQL database.
- Copy the external database URL into `DATABASE_URL`.
- Set `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, and email provider variables.
- Add deployment commands:

```bash
npx prisma generate
npx prisma migrate deploy
npm run build
```

Optional one-time seed command:

```bash
npm run db:seed
```

## Authentication

ChefHosts uses Auth.js v5 through the `next-auth` v5 beta package. Auth.js is
configured with the Prisma adapter and secure cookie-based JWT sessions.
Because `session.strategy` is `jwt`, successful credentials login creates a
JWT session cookie, not a row in the Prisma `Session` table. Email/password
users store only a bcrypt password hash in PostgreSQL. Google OAuth is
available when provider credentials are configured.

Required for auth runtime:

```bash
AUTH_SECRET="replace-with-a-long-random-secret"
AUTH_URL="https://your-chefhosts-domain.example"
AUTH_TRUST_HOST=true
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_APP_URL="https://your-chefhosts-domain.example"
```

`NEXTAUTH_SECRET` and `NEXTAUTH_URL` are supported as backwards-compatible
aliases for `AUTH_SECRET` and `AUTH_URL`, but prefer the Auth.js v5 names above.
On Render, `AUTH_URL` should be the public HTTPS app URL. Set
`AUTH_TRUST_HOST=true` so Auth.js trusts Render forwarded host headers.

For temporary production auth debugging, set one of these and inspect Render
logs:

```bash
AUTH_DEBUG=true
CHEFHOSTS_AUTH_DEBUG=true
```

The debug logs report whether middleware sees the Auth.js JWT cookie, whether
`auth()` returns a session in protected pages, the account status, and assigned
roles. Disable debug logging after diagnosis.

Optional Google OAuth:

```bash
AUTH_GOOGLE_ID="..."
AUTH_GOOGLE_SECRET="..."
```

## Email

ChefHosts sends MVP notifications through `src/lib/email`. Email delivery is
best-effort: failed sends are logged safely and do not block account, event,
invite, deal, or rating actions.

Local console fallback:

```env
EMAIL_PROVIDER=console
EMAIL_FROM="ChefHosts <no-reply@chefhosts.local>"
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Local Mailpit testing:

```bash
brew install mailpit
mailpit
```

Then set:

```env
EMAIL_PROVIDER=mailpit
EMAIL_FROM="ChefHosts <no-reply@chefhosts.local>"
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_SECURE=false
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Run the app:

```bash
npm run dev
```

Send a test email:

```text
http://localhost:3000/api/dev/test-email?to=test@example.com
```

Open Mailpit:

```text
http://localhost:8025
```

Resend production variables for Render or another host:

```env
EMAIL_PROVIDER=resend
EMAIL_FROM="ChefHosts <notifications@chefhosts.com>"
RESEND_FROM="ChefHosts <notifications@chefhosts.com>"
RESEND_API_KEY="re_..."
NEXT_PUBLIC_APP_URL=https://your-chefhosts-domain.example
```

Do not create or expose `NEXT_PUBLIC_RESEND_API_KEY`. Resend runs only on the
server through the email provider abstraction.

Seed accounts use `password123`:

- `admin@chefhosts.test`
- `host@chefhosts.test`
- `chef@chefhosts.test`
- `guest@chefhosts.test`

## Useful Routes

- `/` landing page
- `/dashboard` host dashboard
- `/events` chef opportunity browser
- `/events/new` host event creation
- `/events/[id]` event detail
- `/deals/[id]` deal negotiation and menu management
- `/rate/[eventId]` anonymous guest rating flow
- `/login` login
- `/signup` signup
- `/forgot-password` password reset placeholder
- `/dev/email-test` development-only email test page
- `/profile` authenticated user profile
- `/settings` authenticated account settings
- `/chefs` chef directory
- `/chefs/[id]` chef profile
- `/hosts/[id]` host profile
- `/admin` admin dashboard

## Verification

```bash
npm run lint
npm run build
```

Production UAT notes:

- Render environment checklist: `docs/deployment/render-env.md`
- Production readiness report: `docs/qa/production-readiness-report.md`
- Health check route: `/api/health`

## Copy Local DB to Render Production DB

These scripts are for MVP/dev use only. They are intentionally destructive:
copying local data to production resets the production `public` schema and
overwrites production data. Never commit database URLs, passwords, SQL dumps, or
other secrets.

Set database URLs in your shell or a local-only env file:

```bash
export LOCAL_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/chefhosts"
export PROD_DATABASE_URL="postgresql://..."
```

Use the Render External Database URL for `PROD_DATABASE_URL` when running these
from your local machine. Do not use the Render internal database URL locally.

Available commands:

```bash
npm run db:backup:prod
npm run db:export:local
CONFIRM_RESET_PROD=YES npm run db:reset:prod
npm run db:import:prod
npm run db:verify:prod
npm run db:copy:local-to-prod
```

The guided copy command runs the full flow:

1. Back up production to `backups/prod-backup-YYYYMMDD-HHMMSS.sql`.
2. Export local data to `backups/local-export-YYYYMMDD-HHMMSS.sql`.
3. Update `backups/local-latest.sql`.
4. Reset production `public` schema after confirmation.
5. Import the local dump into production.
6. Print row counts for important production tables.

`npm run db:copy:local-to-prod` requires typing `COPY LOCAL TO PROD` before it
does anything destructive. The reset script separately requires
`CONFIRM_RESET_PROD=YES`.

## Project Structure

```text
prisma/                 Prisma schema
src/app/                App Router routes
src/components/admin/   Admin dashboard tables
src/components/chef/    Chef directory and opportunity flow
src/components/deal/    Deal negotiation
src/components/host/    Host dashboard, events, details
src/components/menu/    Event dishes and menu management
src/components/rating/  Guest rating and summaries
src/components/ui/      Shared UI primitives
src/lib/                Prisma helpers, actions, email, utilities
```
