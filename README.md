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
- Admin dashboard with mock tables
- Auth.js email/password auth with optional Google OAuth
- Provider-based email notifications with console, Mailpit, or Resend
- Prisma schema ready for PostgreSQL

## Mock-Only Boundaries

The UI currently uses browser local storage plus seed data from `src/lib`.

There are no real payments, payouts, or moderation actions wired into the UI
yet. Stripe Connect TODOs live in `prisma/schema.prisma`.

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

Set `DATABASE_URL` before running Prisma commands:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

The app can be explored without a database because the MVP screens are mock
backed.

## Authentication

Auth.js is configured with the Prisma adapter and secure cookie-based JWT
sessions. Email/password users store only a bcrypt password hash in PostgreSQL.
Google OAuth is available when provider credentials are configured.

Required for auth runtime:

```bash
AUTH_SECRET="replace-with-a-long-random-secret"
DATABASE_URL="postgresql://..."
```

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
src/lib/                Mock stores, seed data, utilities
```
