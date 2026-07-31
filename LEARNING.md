# Build and learn Inkspace

## Architecture

Next.js renders the UI. TanStack Query owns server data (posts, users, comments), while Zustand owns client-only session state. Express validates input, verifies JWTs, checks permissions, and uses Drizzle to query PostgreSQL.

Access tokens live only in memory and expire quickly. The longer refresh token is kept in an `httpOnly` cookie, stored only as a hash in PostgreSQL, and rotated when used.

| Role | Read | Comment | Own drafts | Any post | Publish | Manage roles |
|---|---:|---:|---:|---:|---:|---:|
| Viewer | Yes | With account | No | No | No | No |
| Writer | Yes | Yes | Yes | No | No | No |
| Editor | Yes | Yes | Yes | Yes | Yes | No |
| Admin | Yes | Yes | Yes | Yes | Yes | Editor/Writer/Viewer |
| Super admin | Yes | Yes | Yes | Yes | Yes | Every role |

## Local setup

Create a PostgreSQL database with `CREATE DATABASE blog_platform;`, then:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Replace the example credentials and secrets first. Generate JWT secrets with `openssl rand -base64 48`. Open `http://localhost:3000`; the API runs at `http://localhost:4000`.

## Migration process

`backend/src/db/schema.ts` is the source of truth.

1. Change the TypeScript schema.
2. Run `pnpm db:generate`.
3. Review the generated SQL in `backend/drizzle/`.
4. Run `pnpm db:migrate`.
5. Commit both the schema and generated migration.

Never rewrite a migration already applied elsewhere; add a new one. Back up important data before destructive production migrations.

## Learning path

1. Read `backend/src/db/schema.ts`: tables, foreign keys, enum roles, indexes, and delete behavior.
2. Follow registration in `backend/src/routes/auth.ts`: validation, password hashing, insert, token issuance.
3. Follow a protected request through `middleware/auth.ts` and a route's permission checks.
4. Study `frontend/src/lib/api.ts`: it attaches an access token and refreshes an expired session.
5. Compare Zustand in `store/auth.ts` with TanStack Query in pages.
6. Create a draft through `components/post-editor.tsx`, then trace upload and save calls through the API.

## Before production

Local disk uploads are deliberately simple. Use S3-compatible storage and a CDN in production. Add email verification, password reset, rate limiting, structured logs, automated API tests, sanitized rich text, and managed secrets.
