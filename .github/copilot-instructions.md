# Copilot Instructions

## Repository layout

```
encurtador-ftr/
├── server/   ← Fastify API (TypeScript, Drizzle ORM, PostgreSQL, Cloudflare R2)
└── web/      ← React SPA (Vite, TailwindCSS v4, React Query, React Hook Form)
```

Both use **pnpm** as the package manager.

---

## server/ — Commands

```bash
# Development (loads .env automatically)
pnpm dev

# Build (tsup, ESM output to dist/)
pnpm build

# Production
pnpm start

# Run DB migrations (Drizzle Kit)
pnpm db:migrate

# Start Postgres locally
docker compose up -d
```

### Environment variables (`server/.env`)

Requires all keys in `.env.example`. Validated at startup via **Zod** in `src/env.ts` — the server won't start with missing or invalid env vars.

```
PORT=
DATABASE_URL=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_ACCESS_KEY_ID=
CLOUDFLARE_SECRET_ACCESS_KEY=
CLOUDFLARE_BUCKET=
CLOUDFLARE_PUBLIC_URL=
```

---

## web/ — Commands

```bash
# Development
pnpm dev

# Build (tsc + vite)
pnpm build

# Lint
pnpm lint
```

### Environment variables (`web/.env`)

```
VITE_FRONTEND_URL=http://localhost:5173
VITE_BACKEND_URL=http://localhost:3333
```

---

## High-level architecture

### Backend (`server/src/`)

- **`env.ts`** — Zod schema that parses and exports all env vars. Import `env` from here, never `process.env` directly.
- **`db/schema.ts`** — Drizzle table definitions. Only place where DB columns are declared.
- **`db/index.ts`** — Single `db` instance (postgres.js + drizzle). Import this everywhere.
- **`functions/`** — Pure business logic functions (no HTTP concerns). Each file exports one named function.
- **`routes/`** — Fastify plugin functions (one per file). Each plugin registers exactly one route and calls the corresponding function from `functions/`.
- **`storage/storage.ts`** — `StorageProvider` interface (upload stream → URL).
- **`storage/providers/r2-storage.ts`** — Cloudflare R2 implementation via AWS SDK v3.
- **`server.ts`** — Composes everything: registers CORS, registers all route plugins, starts listening.

### Frontend (`web/src/`)

- **`lib/axios.ts`** — Axios instance pre-configured with `VITE_BACKEND_URL`. All HTTP calls go through `api` from here.
- **`http/`** — One file per API endpoint. Each exports a single async function typed with the response shape.
- **`pages/home.tsx`** — Link creation form (React Hook Form + Zod) + link list with delete and CSV export.
- **`pages/redirect.tsx`** — Dynamic route `/:shortUrl` that calls the API, increments access count, then redirects via `window.location.href`.
- **`pages/not-found.tsx`** — Catch-all `*` route and 404 target.
- **`app.tsx`** — React Router `<Routes>` tree (`/`, `/:shortUrl`, `*`).
- **`main.tsx`** — App root; sets up `QueryClientProvider` and `BrowserRouter`.

---

## Key conventions

### Backend
- **`id` (uuid) is the identifier** for both delete and increment-access operations — not `shortUrl`.
- `shortUrl` must match `/^[a-z0-9-]+$/`; validated in `src/functions/create-link.ts` with Zod. Routes return `409` for uniqueness conflicts, `400` for format errors.
- CSV export generates a random filename via `crypto.randomUUID()`, uploads to the `exports/` prefix in R2, and returns the public CDN URL.
- All routes registered as Fastify plugins: `app.register(myRoute)` in `server.ts`.

### Frontend
- **React Query** manages all server state. Mutation success handlers call `queryClient.invalidateQueries({ queryKey: ['links'] })` to refresh the list.
- **Axios errors** from `409` (duplicate shortUrl) and `400` (validation) are caught in the form submit handler and mapped to `setError('shortUrl', ...)`.
- **TailwindCSS v4** is loaded via `@tailwindcss/vite` plugin — no `tailwind.config.ts` needed unless customising the theme. The global CSS entry is `src/index.css` with `@import "tailwindcss";`.
- Pages use a `bg-gray-950` dark background with `violet` as the accent colour.
