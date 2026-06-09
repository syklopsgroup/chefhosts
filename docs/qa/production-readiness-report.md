# ChefHosts Production Readiness Report

Date: 2026-06-04

Status: UAT candidate, not public-launch ready.

This audit focused on production safety, route stability, deployment readiness,
and privacy regressions. It did not complete a full human end-to-end UAT cycle
with real email inboxes, multiple browser sessions, and Render production data.

## Changes Made

- Added `/api/health` with database connectivity status and no secret output.
- Added global `error.tsx` and `not-found.tsx` pages with user-safe messaging.
- Added `robots.ts` and `sitemap.ts`; the sitemap includes only public events.
- Updated production metadata and Open Graph defaults.
- Updated `render.yaml` to run Prisma generate, migrations, build, start, and
  health checks.
- Updated `.env.example` and added `docs/deployment/render-env.md`.

## Commands Run

```bash
npx prisma generate
npx prisma migrate status
npm run lint
npm run build
node route-smoke-check-against-localhost
```

Results:

- Prisma client generation passed.
- Prisma migration status reported database schema up to date.
- Lint passed.
- Build passed.
- Local route smoke checks passed expected 200/307 responses.

## Routes For Smoke Testing

Static/public:

- `/`
- `/login`
- `/signup`
- `/verify-email`
- `/verify-email/resend`
- `/chefs`
- `/events`
- `/api/health`
- `/robots.txt`
- `/sitemap.xml`

Authenticated/protected:

- `/dashboard`
- `/profile`
- `/settings`
- `/events/new`
- `/admin`

Database-backed sample routes from local seed/current data:

- `/chefs/cmpxhffy2000jjpooniha0zei`
- `/events/cmq0a9u9t0005jp0ej45q09gd`
- `/events/cmpxhfg5q000vjpoo7suvx5rn/invites`
- `/invite/invite_echo_guest`
- `/deals/cmpxhfg640015jpoodsba4xlk`
- `/rate/cmpxhfg5q000vjpoo7suvx5rn?invite=invite_echo_guest`

Observed unauthenticated local responses:

| Route | Expected | Observed |
| --- | --- | --- |
| `/` | 200 | 200 |
| `/login` | 200 | 200 |
| `/signup` | 200 | 200 |
| `/verify-email` | 200 | 200 |
| `/verify-email/resend` | 200 | 200 |
| `/chefs` | 200 | 200 |
| `/chefs/cmpxhffy2000jjpooniha0zei` | 200 | 200 |
| `/events` | 200 | 200 |
| `/events/cmq0a9u9t0005jp0ej45q09gd` | 200 | 200 |
| `/events/new` | redirect to login | 307 `/login?callbackUrl=%2Fevents%2Fnew` |
| `/events/cmpxhfg5q000vjpoo7suvx5rn/invites` | redirect to login | 307 `/login` |
| `/invite/invite_echo_guest` | 200 | 200 |
| `/deals/cmpxhfg640015jpoodsba4xlk` | redirect to login | 307 `/login?callbackUrl=%2Fdeals%2Fcmpxhfg640015jpoodsba4xlk` |
| `/rate/cmpxhfg5q000vjpoo7suvx5rn?invite=invite_echo_guest` | 200 | 200 |
| `/dashboard` | redirect to login | 307 `/login?callbackUrl=%2Fdashboard` |
| `/profile` | redirect to login | 307 `/login?callbackUrl=%2Fprofile` |
| `/settings` | redirect to login | 307 `/login` |
| `/admin` | redirect to login | 307 `/login?callbackUrl=%2Fadmin` |
| `/api/health` | 200 | 200 |
| `/robots.txt` | 200 | 200 |
| `/sitemap.xml` | 200 | 200 |

## Permission And Privacy Checks

Verified in code during this audit:

- `requireUser()` blocks missing sessions, suspended users, and deleted users.
- `requireAdmin()` gates `/admin`.
- Event creation now requires login but not email verification.
- Private event discovery is excluded from marketplace and public sitemap.
- Members-only events redirect anonymous visitors to login.
- Private invite-only events return 404 unless owner/admin/assigned chef or a
  valid private share token is present.
- Server-side chef interest permissions reject private invite-only events.
- Invite links remain independent of event marketplace visibility.

## Database Coverage

Core MVP data is PostgreSQL-backed via Prisma:

- users, roles, profiles
- events and event visibility
- interests, deals, dishes
- invites, event guests
- ratings and reputation summaries
- account status
- email verification tokens
- rate limit events

No production-critical app feature was found relying on `localStorage`.

## Email Readiness

Email delivery is best-effort through `src/lib/email`:

- account verification
- resend verification
- chef interest notifications
- interest accepted/rejected notifications
- invite received/accepted notifications
- rating and deal notifications

Failure handling:

- Provider failures are logged and do not block main server actions.
- Resend throws a clear provider error when production lacks `RESEND_API_KEY`.
- Console provider refuses production use.

Remaining UAT requirement:

- Validate all email events against a real Resend domain and recipient inbox.

## Render Checklist

Required:

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_URL=https://chefhosts.onrender.com`
- `AUTH_TRUST_HOST=true`
- `NEXT_PUBLIC_APP_URL=https://chefhosts.onrender.com`
- `EMAIL_PROVIDER=resend`
- `RESEND_API_KEY`
- `EMAIL_FROM`

Supported aliases:

- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `RESEND_FROM`

Build/start:

- Build: `npm ci && npx prisma generate && npx prisma migrate deploy && npm run build`
- Start: `npm start`
- Health check: `/api/health`

## QA Test Accounts

Seed-local accounts exist for development QA only:

- admin user
- regular host
- chef user
- guest-style account

Do not reuse seed passwords in production. Production QA users should be created
manually with unique test passwords and disposable inboxes. Add one suspended
user and one unverified user during Render UAT.

## Known Issues And Risks

- No automated browser test suite exists yet. Route smoke tests are manual or
  ad hoc.
- Full multi-user flow still needs human UAT across separate accounts:
  signup, verify email, create event, chef apply, host accept, deal, dishes,
  invite, RSVP, anonymous rating, chef-host rating, reputation update.
- Turnstile env variables are documented but bot protection is not wired in.
  Current anti-abuse uses rate limiting and math puzzle only on public forms.
- Admin can view all events and visibility, but admin edit/regenerate controls
  are currently available from event detail pages rather than inline in the
  admin table.
- Production email deliverability depends on Resend domain verification.
- Payment, payout, and moderation remain MVP mock flows by design.

## Launch Blockers

Before public launch:

- Complete full end-to-end UAT on Render with real PostgreSQL and Resend.
- Verify suspended/deleted account behavior in production.
- Verify private event access with anonymous, member, owner, assigned chef, and
  admin sessions.
- Add automated smoke tests for required routes and critical server actions.
- Confirm production database backups and rollback process.

## Post-Launch Monitoring Notes

- Monitor `/api/health` status and Render boot logs.
- Watch Auth.js debug logs only temporarily; keep disabled by default.
- Track email provider failures by subject/provider without logging secrets.
- Monitor rate-limit blocks and signup failures.
- Review admin audit logs after user suspension/deletion actions.
