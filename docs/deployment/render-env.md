# Render Environment Checklist

ChefHosts uses Auth.js v5, Prisma/PostgreSQL, and server-side email providers.
Do not expose server secrets with `NEXT_PUBLIC_` names.

## Required

```env
DATABASE_URL=
AUTH_SECRET=
AUTH_URL=https://chefhosts.onrender.com
AUTH_TRUST_HOST=true
NEXT_PUBLIC_APP_URL=https://chefhosts.onrender.com
EMAIL_PROVIDER=resend
RESEND_API_KEY=
EMAIL_FROM=
```

## Supported Aliases

```env
NEXTAUTH_SECRET=
NEXTAUTH_URL=https://chefhosts.onrender.com
RESEND_FROM=
```

Prefer `AUTH_SECRET` and `AUTH_URL` for Auth.js v5. Keep the `NEXTAUTH_*`
aliases only when legacy deployment settings still reference them.

## Optional

```env
AUTH_DEBUG=false
CHEFHOSTS_AUTH_DEBUG=false
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
CHEFHOSTS_ADMIN_EMAIL=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```

Turnstile keys are placeholders for future bot protection and are not currently
wired into the MVP forms.

## Build And Start

Render should run:

```bash
npm ci && npx prisma generate && npx prisma migrate deploy && npm run build
npm start
```

Health check path:

```text
/api/health
```

The health response reports app status, database connectivity, timestamp, and
latency only. It must not include environment values or secrets.
