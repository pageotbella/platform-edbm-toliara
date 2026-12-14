# AGENTS.md

Guidance for AI coding agents. Read [CLAUDE.md](CLAUDE.md) (detailed guide) and [projet-context.md](projet-context.md) (functional spec, French) before changing code.

## Stack and layout

- Two independent npm packages, no workspace: `client/` (React 19, Vite, TS, Tailwind v4, shadcn) and `server/` (Express 5, Drizzle, PostgreSQL, Better Auth). Root `package.json` only runs both with `concurrently`.
- Client: `src/features/<name>/` holds `api.ts`, `hooks.ts`, `schemas.ts`, `components/`, `pages/`. Server: `src/modules/<name>/` holds `*.routes.ts`, `*.controller.ts`, `*.service.ts`, `*.schemas.ts`; each router must be mounted in `server/src/routes/index.ts`.
- Path alias `@/*` → `client/src/*` and `server/src/*` (separate tsconfigs).
- `docs/`, `uml/` and root `.xlsx` files are internship material, not app code. `design/` is git-ignored and may be missing.

## Commands

- First install: `npm install && npm run install:all`. Dev: `npm run dev` (API `:3000`, client `:5173`, Vite proxies `/api`).
- Server (run from `server/`): `npm run dev`, `npm run typecheck`, `npm run build` → `npm run start`, `npm run db:generate`, `npm run db:migrate`, `npm run db:push`, `npm run db:studio`, `npm run db:seed`, `npm run db:seed -- --no-demo`, `npm run make-admin -- email@x.mg`.
- Client (run from `client/`): `npm run dev`, `npm run build` (this is the type check: `tsc -b && vite build`), `npm run lint`.
- No test framework. Verify with `npm run typecheck` (server) and `npm run build` + `npm run lint` (client). The server has no lint script; the client has no separate typecheck script.
- Run all `db:*` scripts from `server/`. `db:seed` is idempotent and never updates existing rows.

## Non-obvious rules

- UI copy, enum values and code comments are French.
- Authorization is server-side (`requireAuth`, `requireRole`, `requirePermission`); `ProtectedRoute` in the client is UX only. Never rely on hiding a button.
- Zod 4 syntax (`z.uuid()`, `z.email()`, `z.flattenError`). Client and server schemas are duplicated, not shared: keep field names and rules aligned.
- Express 5: async handler errors are caught automatically; `req.query` is read-only, so `validate(schema, "query" | "params")` writes to `res.locals.query` / `res.locals.params`. Throw `HttpError`; `error-handler.ts` returns `{ message }`.
- Every state-changing endpoint calls `logAudit`; add its display label in `client/src/features/audit-logs/audit-labels.ts`. Interest-request history is rebuilt from `interest.status` audit entries.
- Better Auth stays mounted before `express.json()`; `cookieCache` stays disabled; `role` and `status` stay `input: false`. Users inserted directly need `emailVerified: true`.
- Keep Drizzle `casing: "snake_case"` identical in `drizzle.config.ts` and `db/index.ts`. `drizzle/0000_baseline.sql` reproduces the pre-existing DB and is recorded as applied: add new migrations on top, never regenerate it.
- The platform covers only Atsimo-Andrefana. Filters, map and stats work by district (`districtId`); the UI never asks for a region, and forms fill the first region from `filterOptions`. Don't hard-code the region id.
- Status literals live in `const` arrays (`server/src/config/constants.ts` and `client/src/config/constants.ts`) and are reused by Zod. Add new statuses to both, plus the `pgEnum`s.
- Card lists (catalogue, home, favorites, map) must use `selectCards` / `cardColumns` (`server/src/modules/opportunities/opportunity-card.ts`), not ad-hoc selects.
- Uploads live in `server/uploads/` and are never served statically; files go through `GET /api/files/*key` (access-checked) and `POST /api/upload`. Use `fileUrl(key)` on the client, and `deleteUpload` when deleting a row.
- Staff screens take a `base` prop (default `/edbm`) so `/admin` can mount the same components with `base="/admin"`.
- Client data: TanStack Query hooks per feature; mutations use `useApiMutation(fn, keysToInvalidate, options)` (`lib/query.ts`). Zustand is UI state only. Catalogue filters live in the URL (`lib/catalog-params.ts`), not in a store.
- The opportunity workflow exists twice (`server/src/lib/opportunity-workflow.ts`, `client/src/lib/opportunity-workflow.ts`); keep both in sync.
- shadcn style is `base-nova` built on **Base UI** (`@base-ui/react`), not Radix. Add components with `npx shadcn@latest add <name>` from `client/`.
- Use the brand tokens in `client/src/index.css` (purple primary, `.bg-brand-gradient`, `.container-page`…), never raw hex. Green is only a state color (success/active/published). Leaflet `divIcon` HTML and e-mail templates are the exceptions.
- Show only real schema data, even when a design mockup contains decorative figures.

## Environment

- `server/.env` (from `server/.env.example`) is parsed/validated by `server/src/config/env.ts` (`DATABASE_URL`, `BETTER_AUTH_SECRET` ≥ 32 chars, `BETTER_AUTH_URL`, `CLIENT_URL`, `TRUST_PROXY`, optional `RESEND_API_KEY`/`MAIL_FROM`). `SEED_*_PASSWORD` are read directly by `db/seed.ts`, not `env.ts`; an empty one skips that named account. Without `RESEND_API_KEY`, e-mails print to the console.
- Docker Compose reads the **root** `.env` (`.env.example`), not `server/.env`. Dev stack: `docker compose up`; production: `docker-compose.prod.yml` (Caddy → nginx → API). `client/nginx.conf` `client_max_body_size` must stay above the API upload limit.
- The client needs no env var: it calls `/api` on its own origin. Keep that single-origin property in production.
