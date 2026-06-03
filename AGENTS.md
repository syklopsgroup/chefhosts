<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## ChefHosts Project Notes

- Keep the MVP mock-first until database integration is explicitly requested.
- Do not add real payment, payout, or moderation flows yet.
- Use the local stores in `src/lib` for browser-backed mock state.
- Auth uses Auth.js, Prisma Adapter, and secure cookie-based sessions. Never store auth tokens in localStorage.
- Protected route checks should remain server-side via `auth()`/middleware helpers.
- Keep Prisma schema changes compatible with PostgreSQL.
- Run `npm run lint` and `npm run build` after code changes.
- Design direction: warm, premium, modern, food-focused, and community-driven.
- Prefer compact, responsive cards and tables. Add empty states for mock data that may be absent.
